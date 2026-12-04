'use strict';

const { h } = require('../h');
const { useMemo, useState } = require('react');
const {
  MdSelect,
  MdAlertMessage,
  MdToggle,
  MdButton,
  MdLink,
  MdIconPerson,
  MdIconAdd,
  MdIconDownload,
} = require('@miljodirektoratet/md-react');
const { COUNTIES, countyById } = require('../data/geography');
const { SPECIES, SPECIES_LIST_IS_PROVISIONAL, speciesById } = require('../data/species');
const { filterReports, summarize, summarizeByCounty } = require('../data/stats');
const { PROPOSED_MIN_REPORTS_PREVIEW } = require('../data/privacy');
const { Section, Breadcrumbs } = require('../components/Layout');
const { SpeciesTiles, SpeciesBreakdown, Segmented } = require('../components/Figures');
const { formatNumber, formatShortDate } = require('../format');

const ALL = 'alle';

function downloadCsv(rows, filename) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')).join('\n');
  const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}

function OverviewScreen({ reports, today, signedIn, onSignInAndReport, onReportWithoutSignIn, onReport }) {
  const thisYear = today.getFullYear();
  const [year, setYear] = useState(String(thisYear));
  const [countyId, setCountyId] = useState(ALL);
  const [municipality, setMunicipality] = useState(ALL);
  const [species, setSpecies] = useState(ALL);
  const [outcome, setOutcome] = useState(ALL);
  const [measure, setMeasure] = useState('count');
  const [viewChoice, setView] = useState('total');
  const [previewPrivacyRule, setPreviewPrivacyRule] = useState(false);

  const county = countyId === ALL ? null : countyById(countyId);
  const areaFilter = {
    year: Number(year),
    countyId: county ? county.id : undefined,
    municipality: municipality === ALL ? undefined : municipality,
  };
  const catchFilter = { species, outcome };

  const selected = useMemo(() => filterReports(reports, areaFilter), [reports, year, countyId, municipality]);
  const summary = useMemo(() => summarize(selected, catchFilter), [selected, species, outcome]);
  // «Per fylke» viser alltid alle fylker; områdefilteret markerer valgt fylke.
  const counties = useMemo(
    () => summarizeByCounty(filterReports(reports, { year: areaFilter.year }), catchFilter),
    [reports, year, species, outcome],
  );

  const areaName = areaFilter.municipality || (county ? county.name : 'Hele Norge');
  const selectedHidden = previewPrivacyRule && areaFilter.municipality && selected.length < PROPOSED_MIN_REPORTS_PREVIEW;

  function exportSelection() {
    const header = ['Område', 'År', 'Art', 'Avlivet/gjenutsatt', 'Rapporter', 'Antall fisk', 'Vekt (kg)'];
    const rows = (view === 'area' ? counties : [{ name: areaName, summary }]).map((a) => {
      const masked = view !== 'area' && selectedHidden;
      return [
        a.name,
        year,
        species === ALL ? 'Alle' : speciesById(species).name,
        outcome === ALL ? 'Alle' : outcome,
        masked ? 'skjult' : a.summary.reportCount,
        masked ? 'skjult' : a.summary.fishCount,
        masked ? 'skjult' : a.summary.weightKg.toFixed(1),
      ];
    });
    downloadCsv([['SYNTETISKE PROTOTYPEDATA - ikke reelle fangsttall'], header, ...rows], `syntetisk-fangst-${year}.csv`);
  }

  const view = viewChoice;
  const fmtCell = (v) => (measure === 'weight' ? formatNumber(Math.round(v * 10) / 10) : formatNumber(v));
  const measureText = measure === 'weight' ? 'vekt i kg' : 'antall fisk';
  const chartTitle = {
    total: `Sjøfangst i ${areaName === 'Hele Norge' ? 'Norge' : areaName} ${year} (${measureText})`,
    area: `Per fylke ${year} (${measureText})`,
  }[view];

  return h(
    'div',
    { className: 'screen screen--overview' },
    h(
      'div',
      { className: 'hero' },
      h('h1', { className: 'hero__title' }, areaName === 'Hele Norge' ? 'Norge' : areaName),
      signedIn && h(MdButton, { className: 'hero__cta', leftIcon: h(MdIconAdd, { 'aria-hidden': true }), onClick: onReport }, 'Rapporter fangst'),
      h(
        'div',
        { className: 'hero__info' },
        h('h2', null, 'Om fangstrapportering i sjø'),
        h(
          'p',
          null,
          'Rapporter laks, sjøaure, sjørøye og pukkellaks du har fått på stang i sjøen. Tallene viser bare det som er rapportert. I prototypen er alle tall syntetiske.',
        ),
        h(MdLink, { onClick: () => document.getElementById('personvern')?.scrollIntoView({ behavior: 'smooth' }) }, 'Les mer om små tall og personvern'),
      ),
    ),

    !signedIn &&
      h(
        'div',
        { className: 'routes' },
        h('h2', null, 'Fikk du fisk i sjøen?'),
        h('p', null, 'Logg inn for å lagre fangsten i fangstdagboken (simulert innlogging), eller rapporter uten å logge inn. Du kan lagre rapporten i en fangstdagbok etterpå.'),
        h(
          'div',
          { className: 'routes__actions' },
          h(MdButton, { leftIcon: h(MdIconPerson, { 'aria-hidden': true }), onClick: onSignInAndReport }, 'Logg inn og rapporter'),
          h(MdButton, { theme: 'secondary', onClick: onReportWithoutSignIn }, 'Rapporter uten å logge inn'),
        ),
      ),

    h(Breadcrumbs, {
      items: [
        { label: 'Norge', onClick: county ? () => { setCountyId(ALL); setMunicipality(ALL); } : undefined },
        ...(county ? [{ label: county.name, onClick: areaFilter.municipality ? () => setMunicipality(ALL) : undefined }] : []),
        ...(areaFilter.municipality ? [{ label: areaFilter.municipality }] : []),
      ],
    }),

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
          status: {
            label: `Rapporter ${year}`,
            value: formatNumber(summary.reportCount),
            sub: summary.latestDate ? `Siste rapport ${formatShortDate(summary.latestDate)}` : 'Ingen rapporter ennå',
          },
        }),
    h('p', { className: 'caveat' }, 'Tallene viser bare det som er rapportert. Lav rapportering kan se ut som lav fangst. Alle tall i prototypen er syntetiske.'),

    h(
      'div',
      { className: 'filters', role: 'group', 'aria-label': 'Filtrer fangsttall' },
      h(MdSelect, {
        label: 'Område',
        value: countyId,
        options: [{ value: ALL, text: 'Hele Norge' }, ...COUNTIES.map((c) => ({ value: c.id, text: c.name }))],
        onSelectOption: (v) => {
          setCountyId(v);
          setMunicipality(ALL);
        },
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
      county &&
        h(
          'div',
          { className: 'filters__wide' },
          h(MdSelect, {
            label: 'Kystkommune',
            value: municipality,
            options: [{ value: ALL, text: `Alle i ${county.name}` }, ...county.municipalities.map((m) => ({ value: m, text: m }))],
            onSelectOption: setMunicipality,
          }),
        ),
    ),

    !selectedHidden &&
      h(
        'section',
        { className: 'chart-card', 'aria-labelledby': 'chart-title' },
        h(
          'div',
          { className: 'chart-card__controls' },
          h(Segmented, {
            label: 'Visning',
            value: view,
            onChange: setView,
            options: [
              { value: 'total', text: 'Totalt' },
              { value: 'area', text: 'Per fylke' },
            ],
          }),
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

        view === 'area' &&
          h(
            'div',
            { className: 'data-table__wrap' },
            h(
              'table',
              { className: 'data-table' },
              h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Fylke'), h('th', { scope: 'col' }, 'Rapporter'), h('th', { scope: 'col', className: 'data-table__group' }, measure === 'weight' ? 'Vekt (kg)' : 'Fisk'))),
              h(
                'tbody',
                null,
                counties.map((a) => {
                  const current = county && county.id === a.key;
                  const select = () => {
                    setCountyId(a.key);
                    setMunicipality(ALL);
                  };
                  return h(
                    'tr',
                    { key: a.key, className: current ? 'data-table__row--current' : undefined, 'aria-current': current ? 'location' : undefined },
                    h('th', { scope: 'row' }, current ? a.name : h('button', { type: 'button', className: 'link-button', onClick: select }, a.name)),
                    h('td', null, formatNumber(a.summary.reportCount)),
                    h('td', { className: 'data-table__group' }, measure === 'weight' ? fmtCell(a.summary.weightKg) : formatNumber(a.summary.fishCount)),
                  );
                }),
              ),
            ),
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
