'use strict';

const { h } = require('../h');
const { useMemo, useState } = require('react');
const {
  MdSelect,
  MdAlertMessage,
  MdToggle,
  MdButton,
  MdLink,
  MdIconDownload,
  MdPagination,
} = require('@miljodirektoratet/md-react');
const { COUNTIES, countyById } = require('../data/geography');
const { SPECIES, SPECIES_LIST_IS_PROVISIONAL, speciesById } = require('../data/species');
const { filterReports, summarize, summarizeByCounty, summarizeCountyMunicipalities, COUNTY_COLUMNS } = require('../data/stats');
const { PROPOSED_MIN_REPORTS_PREVIEW } = require('../data/privacy');
const { Section, Breadcrumbs } = require('../components/Layout');
const { SpeciesTiles, SpeciesBreakdown, Segmented } = require('../components/Figures');
const { formatNumber, formatKg, formatShortDate } = require('../format');

const ALL = 'alle';

function downloadCsv(rows, filename) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')).join('\n');
  const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}

const PAGE_SIZE = 25;
const EMPTY = '';

// Én skjerm for tre nivåer: Norge (#/oversikt), fylke (#/fylke/<id>) og kystkommune (#/kommune/<id>).
// Kystkommune i sjø tilsvarer elv/vassdrag i elvedesignet.
function OverviewScreen({ reports, today, countyId, municipality, onNavigate }) {
  const thisYear = today.getFullYear();
  const [year, setYear] = useState(String(thisYear));
  const [species, setSpecies] = useState(ALL);
  const [outcome, setOutcome] = useState(ALL);
  const [measure, setMeasure] = useState('count');
  const [previewPrivacyRule, setPreviewPrivacyRule] = useState(false);

  const county = countyId ? countyById(countyId) : null;
  const level = municipality ? 'municipality' : county ? 'county' : 'country';
  const areaKey = `${countyId || ''}/${municipality || ''}`;

  // «Totalt» er valgt og første side vises hver gang et område åpnes, også ved retur; øvrige filtre beholdes.
  const [viewState, setViewState] = useState({ key: areaKey, view: 'total' });
  const [pageState, setPageState] = useState({ key: areaKey, page: 1 });
  if (viewState.key !== areaKey) setViewState({ key: areaKey, view: 'total' });
  if (pageState.key !== areaKey) setPageState({ key: areaKey, page: 1 });
  const view = viewState.key === areaKey ? viewState.view : 'total';
  const page = pageState.key === areaKey ? pageState.page : 1;
  const setView = (v) => setViewState({ key: areaKey, view: v });
  const setPage = (p) => setPageState({ key: areaKey, page: p });

  const areaFilter = { year: Number(year), countyId: county ? county.id : undefined, municipality };
  const catchFilter = { species, outcome };
  const yearReports = useMemo(() => filterReports(reports, { year: areaFilter.year }), [reports, year]);
  const selected = useMemo(() => filterReports(reports, areaFilter), [reports, year, countyId, municipality]);
  const summary = useMemo(() => summarize(selected, catchFilter), [selected, species, outcome]);
  const counties = useMemo(() => summarizeByCounty(yearReports, catchFilter), [yearReports, species, outcome]);
  const municipalities = useMemo(
    () => (county ? summarizeCountyMunicipalities(yearReports, county.id, catchFilter) : []),
    [yearReports, countyId, species, outcome],
  );

  const areaName = municipality || (county ? county.name : 'Norge');
  const isMasked = (reportCount) => previewPrivacyRule && reportCount > 0 && reportCount < PROPOSED_MIN_REPORTS_PREVIEW;
  const selectedHidden = previewPrivacyRule && level === 'municipality' && selected.length < PROPOSED_MIN_REPORTS_PREVIEW;

  const viewOptions = {
    country: [
      { value: 'total', text: 'Totalt' },
      { value: 'area', text: 'Per fylke' },
    ],
    county: [
      { value: 'total', text: 'Totalt' },
      { value: 'municipalities', text: 'Kommune' },
    ],
    municipality: null,
  }[level];

  const totalPages = Math.max(1, Math.ceil(municipalities.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = municipalities.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const columnValue = (v) => (measure === 'weight' ? formatKg(v.weightKg).replace(/\s*kg$/, '') : formatNumber(v.count));
  const csvValue = (v) => (measure === 'weight' ? v.weightKg.toFixed(1) : v.count);
  const measureText = measure === 'weight' ? 'vekt i kg' : 'antall fisk';
  const chartTitle = {
    total: `Sjøfangst i ${areaName} ${year} (${measureText})`,
    area: `Per fylke ${year} (${measureText})`,
    municipalities: `Sjøfangst per kommune i ${areaName} ${year} (${measureText})`,
  }[view];

  function exportSelection() {
    const filterCells = [year, species === ALL ? 'Alle' : speciesById(species).name, outcome === ALL ? 'Alle' : outcome];
    const unit = measure === 'weight' ? 'Vekt (kg)' : 'Antall fisk';
    const note = ['SYNTETISKE PROTOTYPEDATA - ikke reelle fangsttall'];
    if (view === 'area' || view === 'municipalities') {
      const first = view === 'area' ? 'Fylke' : 'Kommune';
      const header = [first, 'År', 'Art', 'Avlivet/gjenutsatt', 'Mål', ...COUNTY_COLUMNS.map((col) => col.label)];
      const source = view === 'area' ? counties : municipalities;
      const rows = source.map((a) => {
        let cells;
        if (view === 'municipalities' && isMasked(a.reportCount)) cells = COUNTY_COLUMNS.map(() => 'skjult');
        else if (!a.columns) cells = COUNTY_COLUMNS.map(() => EMPTY);
        else cells = COUNTY_COLUMNS.map((col) => csvValue(a.columns[col.id]));
        return [a.name, ...filterCells, unit, ...cells];
      });
      const suffix = view === 'area' ? 'per-fylke' : `per-kommune-${county.id}`;
      downloadCsv([note, header, ...rows], `syntetisk-fangst-${suffix}-${year}.csv`);
      return;
    }
    const header = ['Område', 'År', 'Art', 'Avlivet/gjenutsatt', 'Rapporter', 'Antall fisk', 'Vekt (kg)'];
    const masked = selectedHidden;
    const row = [
      areaName,
      ...filterCells,
      masked ? 'skjult' : summary.reportCount,
      masked ? 'skjult' : summary.fishCount,
      masked ? 'skjult' : summary.weightKg.toFixed(1),
    ];
    downloadCsv([note, header, row], `syntetisk-fangst-${year}.csv`);
  }

  // Bred tabell med fast første kolonne og vannrett rulling inne i tabellområdet.
  function areaTable({ firstLabel, rows, hrefFor }) {
    return h(
      'div',
      { className: 'data-table__wrap data-table__wrap--scroll', role: 'region', 'aria-labelledby': 'chart-title', tabIndex: 0 },
      h(
        'table',
        { className: 'data-table data-table--sticky-first' },
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, firstLabel), COUNTY_COLUMNS.map((col) => h('th', { key: col.id, scope: 'col' }, col.label)))),
        h(
          'tbody',
          null,
          rows.map((a) => {
            const masked = a.reportCount !== undefined && isMasked(a.reportCount);
            let cells;
            if (masked) cells = [h('td', { key: 'masked', colSpan: COUNTY_COLUMNS.length, className: 'data-table__masked' }, 'Skjult i forhåndsvisningen (for få rapporter)')];
            else if (!a.columns) cells = COUNTY_COLUMNS.map((col) => h('td', { key: col.id }, EMPTY));
            else cells = COUNTY_COLUMNS.map((col) => h('td', { key: col.id }, columnValue(a.columns[col.id])));
            return h(
              'tr',
              { key: a.key, className: a.columns ? undefined : 'data-table__row--empty' },
              h('th', { scope: 'row' }, h(MdLink, { href: hrefFor(a.key) }, a.name), !a.columns && h('span', { className: 'visually-hidden' }, ' (ingen rapporter)')),
              cells,
            );
          }),
        ),
      ),
    );
  }

  const breadcrumbs = [
    { label: 'Norge', onClick: level !== 'country' ? () => onNavigate('oversikt') : undefined },
    ...(county ? [{ label: county.name, onClick: level === 'municipality' ? () => onNavigate(`fylke/${county.id}`) : undefined }] : []),
    ...(municipality ? [{ label: municipality }] : []),
  ];

  // Kartbakgrunn: Norgekart, Nordlandskart og Bodøkart (levert av brukeren 06.12.2026). Andre fylker og
  // kommuner får Nordland- eller Bodøkartet som tydelig merket eksempel, ikke som riktig kart.
  const map =
    level === 'country'
      ? { id: 'norge' }
      : level === 'county'
        ? { id: 'nordland', example: county.id !== 'nordland' && 'Eksempelkart: viser Nordland, ikke valgt fylke.' }
        : { id: 'bodo', example: municipality !== 'Bodø' && 'Eksempelkart: viser Bodø-området, ikke valgt kommune.' };
  const mapCredit = 'Kart: Kartverket, Geovekst og Kommuner - Geodata AS';

  return h(
    'div',
    { className: 'screen screen--overview' },
    h(
      'div',
      { className: `hero hero--map hero--map-${map.id}` },
      h('h1', { className: 'hero__title' }, areaName),
      h(
        'div',
        { className: 'hero__info' },
        h('h2', null, 'Om fangstrapportering i sjø'),
        h(
          'p',
          null,
          'Rapporter laks, sjøaure, sjørøye, regnbueørret og pukkellaks du har fått på stang i sjøen. Tallene viser bare det som er rapportert. I prototypen er alle tall syntetiske.',
        ),
        h(MdLink, { onClick: () => document.getElementById('personvern')?.scrollIntoView({ behavior: 'smooth' }) }, 'Les mer om små tall og personvern'),
      ),
      (map.example || mapCredit) &&
        h(
          'div',
          { className: 'hero__map-notes' },
          map.example && h('p', { className: 'hero__map-example' }, map.example),
          mapCredit && h('p', { className: 'hero__map-credit' }, mapCredit),
        ),
    ),

    h(Breadcrumbs, { items: breadcrumbs }),

    selectedHidden
      ? h(MdAlertMessage, {
          theme: 'warning',
          label: 'Skjult i forhåndsvisningen',
          description: 'Kommunen har for få rapporter etter den foreslåtte regelen. Regelen er ikke avklart.',
        })
      : h(SpeciesTiles, {
          bySpecies: summary.bySpecies,
          measure,
          speciesFilter: species,
          // Statuskortet vises bare for hele landet; fylkessiden har ikke «Sesongrapportering» (avklart 06.12.2026).
          status:
            level === 'country'
              ? {
                  label: `Rapporter ${year}`,
                  value: formatNumber(summary.reportCount),
                  sub: summary.latestDate ? `Siste rapport ${formatShortDate(summary.latestDate)}` : 'Ingen rapporter ennå',
                }
              : undefined,
        }),
    h('p', { className: 'caveat' }, 'Tallene viser bare det som er rapportert. Lav rapportering kan se ut som lav fangst. Alle tall i prototypen er syntetiske.'),

    h(
      'div',
      { className: 'filters', role: 'group', 'aria-label': 'Filtrer fangsttall' },
      h(MdSelect, {
        label: 'Fylke',
        value: county ? county.id : ALL,
        options: [{ value: ALL, text: 'Hele Norge' }, ...COUNTIES.map((c) => ({ value: c.id, text: c.name }))],
        onSelectOption: (v) => onNavigate(v === ALL ? 'oversikt' : `fylke/${v}`),
      }),
      h(MdSelect, {
        label: 'År',
        value: year,
        options: [thisYear, thisYear - 1].map((y) => ({ value: String(y), text: String(y) })),
        onSelectOption: setYear,
      }),
      h(MdSelect, {
        label: 'Art',
        value: species,
        options: [{ value: ALL, text: 'Alle arter' }, ...SPECIES.map((s) => ({ value: s.id, text: s.name }))],
        onSelectOption: setSpecies,
      }),
      h(MdSelect, {
        label: 'Fangst',
        value: outcome,
        options: [
          { value: ALL, text: 'All fangst' },
          { value: 'avlivet', text: 'Avlivet' },
          { value: 'gjenutsatt', text: 'Gjenutsatt' },
        ],
        onSelectOption: setOutcome,
      }),
    ),

    !selectedHidden &&
      h(
        'section',
        { className: 'chart-card', 'aria-labelledby': 'chart-title' },
        h(
          'div',
          { className: 'chart-card__controls' },
          viewOptions && h(Segmented, { label: 'Visning', value: view, onChange: setView, options: viewOptions }),
          h(Segmented, {
            label: 'Mål',
            value: measure,
            onChange: setMeasure,
            options: [
              { value: 'count', text: 'Antall' },
              { value: 'weight', text: 'Vekt' },
            ],
          }),
          h(MdButton, { theme: 'secondary', mode: 'small', className: 'chart-card__csv', rightIcon: h(MdIconDownload, { 'aria-hidden': true }), onClick: exportSelection }, 'Last ned CSV'),
        ),
        h('h2', { id: 'chart-title', className: 'chart-card__title' }, chartTitle),

        view === 'total' && h(SpeciesBreakdown, { bySpecies: summary.bySpecies, measure, speciesFilter: species }),
        view === 'area' && areaTable({ firstLabel: 'Fylke', rows: counties, hrefFor: (id) => `#/fylke/${id}` }),
        view === 'municipalities' &&
          h(
            'div',
            null,
            areaTable({ firstLabel: 'Kommune', rows: pageRows, hrefFor: (id) => `#/kommune/${id}` }),
            h(MdPagination, { className: 'chart-card__pagination', totalPages, currentPage, onPageChange: setPage }),
            municipalities.some((m) => !m.columns) && h('p', { className: 'caveat' }, 'Tomme rader betyr at kommunen ikke har rapporter i valgt år.'),
          ),
        SPECIES_LIST_IS_PROVISIONAL && h('p', { className: 'caveat' }, 'Artslisten er foreløpig og ikke faglig bekreftet.'),
      ),

    h(
      Section,
      { title: 'Personvern ved små tall', id: 'personvern' },
      h(MdAlertMessage, {
        theme: 'warning',
        label: 'Ikke avklart',
        description:
          'Små tall per kommune kan gjøre enkeltfiskere gjenkjennelige. Hvordan små tall skal vises offentlig, er ikke avklart. ' +
          'Fag har foreslått å skjule kommuner med 4 eller færre rapporter, men forslaget er ikke bekreftet av personvernombudet. ' +
          'Prototypen viser derfor alle syntetiske tall.',
      }),
      h(MdToggle, {
        label: 'Forhåndsvis forslaget fra fag på kommunenivå',
        checked: previewPrivacyRule,
        onChange: (e) => setPreviewPrivacyRule(e.target.checked),
        wrapperClass: 'privacy-toggle',
      }),
    ),
  );
}

module.exports = { OverviewScreen };
