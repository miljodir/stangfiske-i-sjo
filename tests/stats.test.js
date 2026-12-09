'use strict';

// Kjør med: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const { summarizeColumns } = require('../src/data/stats');
const { SPECIES } = require('../src/data/species');
const { createPublicReports, createProfileReports } = require('../src/data/synthetic');

const fish = (species, weightKg, extra = {}) => ({ species, weightKg, count: 1, kept: true, ...extra });
const report = (...catches) => ({ catches });

test('laks deles i vektklasser per fisk uten hull eller overlapp', () => {
  const totals = summarizeColumns([
    report(fish('laks', 2.9), fish('laks', 3), fish('laks', 6.9), fish('laks', 6.99), fish('laks', 7), fish('laks', 12.4)),
  ]);
  assert.deepEqual(
    [totals['laks-small'].count, totals['laks-medium'].count, totals['laks-large'].count],
    [1, 3, 2],
  );
  assert.equal(Math.round(totals['laks-large'].weightKg * 10) / 10, 19.4);
});

test('samlet laksefangst over klassegrenser klassifiseres ikke etter snittvekt', () => {
  // To fisk på til sammen 10 kg kan være 2 kg + 8 kg; snittet (5 kg) ville gitt feil klasse.
  assert.throws(() => summarizeColumns([report(fish('laks', 10, { count: 2 }))]), /én fisk per fangst/);
});

test('samlet pukkellaks telles fullt, og filtre gjelder per fangst', () => {
  const reports = [report(fish('pukkellaks', 9.5, { count: 5 }), fish('laks', 4, { kept: false }), fish('sjoaure', 1.2))];
  const all = summarizeColumns(reports);
  assert.equal(all.pukkellaks.count, 5);
  assert.equal(all['laks-medium'].count, 1);
  assert.equal(all.regnbueorret.count, 0);
  const kept = summarizeColumns(reports, { outcome: 'avlivet' });
  assert.equal(kept['laks-medium'].count, 0);
  assert.equal(kept.sjoaure.count, 1);
});

test('laks kan ikke registreres samlet, og syntetiske data har vekt per laks', () => {
  assert.ok(!SPECIES.find((s) => s.id === 'laks').allowGroupedCount);
  const today = new Date(2026, 11, 6);
  const reports = [...createPublicReports(today), ...createProfileReports(today)];
  assert.ok(reports.flatMap((r) => r.catches).filter((c) => c.species === 'laks').every((c) => c.count === 1));
  assert.doesNotThrow(() => summarizeColumns(reports));
});

test('kommuner uten rapporter i fylket tas med uten tall', () => {
  const { summarizeCountyMunicipalities } = require('../src/data/stats');
  const rows = summarizeCountyMunicipalities([{ municipality: 'Bodø', catches: [fish('sjoaure', 1.5)] }], 'nordland');
  assert.equal(rows.length, 39);
  assert.equal(rows.find((r) => r.name === 'Bodø').columns.sjoaure.count, 1);
  assert.ok(rows.filter((r) => r.name !== 'Bodø').every((r) => r.reportCount === 0 && r.columns === null));
});

test('fylkessummen for Nordland er summen av kommunene', () => {
  const { summarizeCountyMunicipalities, summarizeColumns } = require('../src/data/stats');
  const reports = createPublicReports(new Date(2026, 11, 6));
  const rows = summarizeCountyMunicipalities(reports, 'nordland').filter((r) => r.columns);
  const county = summarizeColumns(reports.filter((r) => r.countyId === 'nordland'));
  for (const key of Object.keys(county)) {
    assert.equal(rows.reduce((sum, r) => sum + r.columns[key].count, 0), county[key].count);
  }
});

test('regnbueørret er rapporterbar og telles i egen kolonne og artsoversikt', () => {
  const { summarize } = require('../src/data/stats');
  assert.ok(SPECIES.some((s) => s.id === 'regnbueorret'));
  const reports = [report(fish('regnbueorret', 1.8), fish('regnbueorret', 2.1, { kept: false }))];
  assert.equal(summarizeColumns(reports).regnbueorret.count, 2);
  assert.equal(summarizeColumns(reports, { species: 'regnbueorret', outcome: 'gjenutsatt' }).regnbueorret.count, 1);
  const bySpecies = summarize(reports).bySpecies.regnbueorret;
  assert.deepEqual([bySpecies.keptCount, bySpecies.releasedCount], [1, 1]);
});

test('lengde sendes bare for enkeltfisk, ikke som gruppelengde', () => {
  const { catchLengthCm } = require('../src/data/catchRecord');
  assert.equal(catchLengthCm({ grouped: false, length: '72,5' }), 72.5);
  assert.equal(catchLengthCm({ grouped: false, length: '' }), undefined);
  assert.equal(catchLengthCm({ grouped: true, length: '72' }), undefined);
});

test('pukkellaks og regnbueørret er alltid avlivet, også i syntetiske data', () => {
  const ids = SPECIES.filter((s) => s.alwaysKept).map((s) => s.id).sort();
  assert.deepEqual(ids, ['pukkellaks', 'regnbueorret']);
  const today = new Date(2026, 11, 6);
  const { createExampleReport } = require('../src/data/synthetic');
  const reports = [...createPublicReports(today), ...createProfileReports(today)];
  if (createExampleReport) reports.push(createExampleReport(today));
  const catches = reports.flatMap((r) => r.catches).filter((c) => ids.includes(c.species));
  assert.ok(catches.some((c) => c.species === 'regnbueorret'));
  assert.ok(catches.every((c) => c.kept));
});

test('lagret rapport kan åpnes for endring med alle felt utfylt', () => {
  const { formFromReport, validateCatch, validateTrip } = require('../src/screens/Report');
  const example = createProfileReports(new Date()).find((r) => r.example);
  const { trip, catches } = formFromReport(example);
  assert.equal(trip.municipality, example.municipality);
  assert.equal(catches.length, example.catches.length);
  assert.deepEqual(validateTrip(trip, new Date()), {});
  catches.forEach((c, i) => {
    const original = example.catches[i];
    assert.deepEqual(validateCatch(c), {});
    assert.equal(c.grouped, original.count > 1);
    if (original.count > 1) assert.equal(c.length, '');
    if (SPECIES.find((s) => s.id === original.species).alwaysKept) assert.equal(c.outcome, '');
    assert.notEqual(c.photos, original.photos);
    assert.deepEqual(c.photos, original.photos || []);
  });
});

test('oppdrettsfeltet vises bare for laks og nullstilles ved artsbytte', () => {
  const { CatchCard, formFromReport } = require('../src/screens/Report');
  let value = { key: 1, species: '', grouped: false, farmed: false, photos: [] };
  const elements = () => {
    const card = CatchCard({ index: 0, value, errors: {}, onChange: (next) => { value = next; } });
    return card.props.children.flat(Infinity).filter(Boolean);
  };
  const field = (label) => elements().find((element) => element.props.label === label);
  assert.equal(field('Oppdrettsfisk (valgfritt)'), undefined);
  field('Art').props.onChange({ target: { value: 'laks' } });
  assert.equal(field('Oppdrettsfisk (valgfritt)').props.checked, false);
  field('Oppdrettsfisk (valgfritt)').props.onChange({ target: { checked: true } });
  for (const species of SPECIES.filter((s) => s.id !== 'laks')) {
    field('Art').props.onChange({ target: { value: species.id } });
    assert.equal(value.farmed, false);
    assert.equal(field('Oppdrettsfisk (valgfritt)'), undefined);
    field('Art').props.onChange({ target: { value: 'laks' } });
    assert.equal(field('Oppdrettsfisk (valgfritt)').props.checked, false);
    field('Oppdrettsfisk (valgfritt)').props.onChange({ target: { checked: true } });
  }
  const report = { catches: [{ species: 'sjoaure', farmed: true, count: 1 }] };
  assert.equal(formFromReport(report).catches[0].farmed, false);
});

test('fangstlinjen viser art og status til venstre og lengde, vekt til høyre', () => {
  const { catchTerm, catchValue } = require('../src/screens/Diary');
  assert.equal(catchTerm({ species: 'laks', count: 1, kept: true }), 'Laks (avlivet)');
  assert.equal(catchValue({ species: 'laks', count: 1, weightKg: 4.2, lengthCm: 74 }), '74 cm, 4,2 kg');
  assert.equal(catchValue({ species: 'laks', count: 1, weightKg: 4.2 }), '4,2 kg');
  assert.equal(catchTerm({ species: 'pukkellaks', count: 3, kept: true }), '3 pukkellaks');
  assert.equal(catchValue({ species: 'pukkellaks', count: 3, weightKg: 5.4 }), 'samlet 5,4 kg');
  assert.equal(catchTerm({ species: 'regnbueorret', count: 1, kept: true }), 'Regnbueørret');
});

test('fangsttall: art og fangsttype endrer ikke nøkkeltall, men filtrerer detaljene; område og år endrer nøkkeltall', () => {
  const { overviewFigures } = require('../src/data/stats');
  const reports = createPublicReports(new Date('2026-12-08'));
  const area = { year: 2026, countyId: 'vestfold' };
  const all = overviewFigures(reports, area);
  const filtered = overviewFigures(reports, { ...area, species: 'sjoaure', outcome: 'gjenutsatt' });

  assert.deepEqual(filtered.keyFigures, all.keyFigures);
  assert.ok(all.keyFigures.bySpecies.laks.count > 0);
  assert.equal(filtered.details.bySpecies.laks.count, 0);
  assert.equal(filtered.details.bySpecies.sjoaure.keptCount, 0);
  assert.ok(filtered.details.fishCount < all.details.fishCount);
  assert.deepEqual(all.details, all.keyFigures);

  assert.notDeepEqual(overviewFigures(reports, { ...area, countyId: 'nordland' }).keyFigures, all.keyFigures);
  assert.notDeepEqual(overviewFigures(reports, { ...area, year: 2025 }).keyFigures, all.keyFigures);
});

test('nøkkeltallsflisene viser alle arter uansett art-filter, med antall som hovedtall uavhengig av antall/vekt', () => {
  const { renderToStaticMarkup } = require('react-dom/server');
  const { h } = require('../src/h');
  const { SpeciesTiles } = require('../src/components/Figures');
  const { overviewFigures } = require('../src/data/stats');
  const { formatNumber, formatKg } = require('../src/format');
  const { keyFigures } = overviewFigures(createPublicReports(new Date('2026-12-08')), { year: 2026, species: 'laks', outcome: 'gjenutsatt' });
  const laks = keyFigures.bySpecies.laks;
  const render = (props) => renderToStaticMarkup(h(SpeciesTiles, { bySpecies: keyFigures.bySpecies, ...props }));
  const tiles = render({});
  for (const s of SPECIES) assert.ok(tiles.includes(s.name), s.name);
  assert.ok(tiles.indexOf(`${formatNumber(laks.count)} stk`) < tiles.indexOf(formatKg(laks.weightKg)));
  // En utdatert measure-prop fra kallestedene skal ikke kunne bytte om tallene.
  assert.equal(render({ measure: 'weight' }), tiles);
});
