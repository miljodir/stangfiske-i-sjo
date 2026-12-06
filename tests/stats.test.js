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
