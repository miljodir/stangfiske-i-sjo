'use strict';

const { h } = require('../h');
const { useMemo, useState } = require('react');
const { MdButton, MdAlertMessage, MdFilterChip, MdTag, MdDescriptionList, MdDescriptionListItem, MdIconLocation } = require('@miljodirektoratet/md-react');
const { speciesById, isAlwaysKept, fishingSentence, SPECIES_LIST_IS_PROVISIONAL } = require('../data/species');
const { filterReports, summarize } = require('../data/stats');
const { SYNTHETIC_PROFILE } = require('../data/synthetic');
const { Section } = require('../components/Layout');
const { SpeciesTiles, SpeciesBreakdown, Segmented } = require('../components/Figures');
const { formatNumber, formatKg, formatCm, formatShortDate } = require('../format');

// Fangstlinje som definisjonsliste: art og status til venstre («Laks (avlivet)»), lengde og vekt til høyre («74 cm, 4,2 kg»).
// Samlet pukkellaks: «3 pukkellaks» og «samlet 5,4 kg». Lengde finnes bare for enkeltfisk. Arter som alltid avlives, vises uten status.
function catchTerm(c) {
  const species = speciesById(c.species);
  const name = species ? species.name : c.species;
  const base = c.count > 1 ? `${c.count} ${name.toLowerCase()}` : name;
  const farmed = c.farmed ? ', oppdrett' : '';
  const status = isAlwaysKept(c.species) ? '' : ` (${c.kept ? 'avlivet' : 'gjenutsatt'})`;
  return `${base}${farmed}${status}`;
}

function catchValue(c) {
  if (c.count > 1) return `samlet ${formatKg(c.weightKg)}`;
  return [c.lengthCm > 0 ? formatCm(c.lengthCm) : null, formatKg(c.weightKg)].filter(Boolean).join(', ');
}

function catchLabel(c) {
  return `${catchTerm(c)}: ${catchValue(c)}`;
}

// Bilde av én fisk. Ved samlet registrering nummereres fisken i gruppen ("Pukkellaks 2 av 3").
// Eksempelbildet er en syntetisk tegning; opplastede bilder finnes bare i nettleseren.
function CatchPhoto({ catchItem, photo, index }) {
  const species = speciesById(catchItem.species);
  const name = species ? species.name : catchItem.species;
  const fish = catchItem.count > 1 ? `${name} ${index + 1} av ${catchItem.count}` : name;
  return h(
    'figure',
    { className: 'catch-photo' },
    h('img', { src: photo.url, alt: photo.example ? `Syntetisk eksempelbilde: tegning av ${fish.toLowerCase()}` : `Bilde av ${fish.toLowerCase()} lagt ved rapporten` }),
    h(
      'figcaption',
      null,
      photo.example
        ? `${fish}. Syntetisk eksempelbilde (tegning), ikke et ekte fangstbilde.`
        : `${fish}. Bildet finnes bare i denne nettleserfanen og er ikke lastet opp.`,
    ),
  );
}

// «Endre» står øverst til høyre i kortet og åpner rapporten i redigeringsmodus. Sletting skjer der, med bekreftelse.
function EditAction({ report, onEdit }) {
  const when = `${formatShortDate(report.date)} i ${report.municipality}`;
  return h(MdButton, { theme: 'tertiary', mode: 'small', 'aria-label': `Endre rapport fra ${when}`, onClick: () => onEdit(report) }, 'Endre');
}

function ReportCard({ report, onEdit }) {
  const photos = report.catches.flatMap((c) => (c.photos || []).map((photo, index) => ({ catchItem: c, photo, index })));
  return h(
    'li',
    { className: 'report-card' },
    h(
      'div',
      { className: 'report-card__header' },
      h(
        'span',
        { className: 'report-card__date' },
        formatShortDate(report.date),
        report.example && h(MdTag, { className: 'report-card__tag', theme: 'info', type: 'light', label: 'Eksempel' }),
      ),
      onEdit && h(EditAction, { report, onEdit }),
    ),
    h(
      MdDescriptionList,
      { className: 'catch-list' },
      report.catches.map((c) => h(MdDescriptionListItem, { key: c.id, label: catchTerm(c) }, catchValue(c))),
    ),
    h(
      'p',
      { className: 'report-card__meta' },
      h(MdIconLocation, { 'aria-hidden': true }),
      `${report.municipality}. ${fishingSentence(report.platform, report.gear)}`,
    ),
    report.comment && h('p', { className: 'report-card__comment' }, report.comment),
    photos.length > 0 && h('div', { className: 'report-card__photos' }, photos.map((p) => h(CatchPhoto, { key: `${p.catchItem.id}-${p.index}`, ...p }))),
  );
}

function DiaryScreen({ reports, today, flash, onDismissFlash, onEditReport }) {
  const thisYear = today.getFullYear();
  const [year, setYear] = useState(thisYear);
  const [measure, setMeasure] = useState('count');
  const [showAll, setShowAll] = useState(false);
  const yearReports = useMemo(() => filterReports(reports, { year }), [reports, year]);
  const summary = useMemo(() => summarize(yearReports), [yearReports]);
  const visible = showAll ? yearReports : yearReports.slice(0, 4);
  const measureText = measure === 'weight' ? 'vekt i kg' : 'antall fisk';

  return h(
    'div',
    { className: 'screen screen--diary' },
    flash && h(MdAlertMessage, { theme: 'success', label: flash, closable: true, onClose: onDismissFlash }),
    h('div', { className: 'diary-hero' }, h('h1', { className: 'hero__title' }, `Fangstdagbok, ${SYNTHETIC_PROFILE.name}`)),
    h(
      Section,
      {
        title: `Sesongen ${year}`,
        // Inneværende sesong står til høyre og er valgt som standard.
        action: h(
          'div',
          { className: 'chip-group__chips', role: 'group', 'aria-label': 'Velg sesong' },
          [thisYear - 1, thisYear].map((y) => h(MdFilterChip, { key: y, label: String(y), active: y === year, onClick: () => setYear(y) })),
        ),
      },
      h(SpeciesTiles, {
        bySpecies: summary.bySpecies,
        measure,
        status: {
          label: `Rapporter ${year}`,
          value: formatNumber(summary.reportCount),
          sub: summary.latestDate ? `Siste rapport ${formatShortDate(summary.latestDate)}` : 'Ingen rapporter ennå',
        },
      }),
      h(
        'section',
        { className: 'chart-card', 'aria-labelledby': 'diary-chart-title' },
        h(
          'div',
          { className: 'chart-card__controls' },
          h(Segmented, {
            label: 'Mål',
            value: measure,
            onChange: setMeasure,
            options: [
              { value: 'count', text: 'Antall' },
              { value: 'weight', text: 'Vekt' },
            ],
          }),
        ),
        h('h2', { id: 'diary-chart-title', className: 'chart-card__title' }, `Din fangst ${year} (${measureText})`),
        h(SpeciesBreakdown, { bySpecies: summary.bySpecies, measure }),
        SPECIES_LIST_IS_PROVISIONAL && h('p', { className: 'caveat' }, 'Artslisten er foreløpig og ikke faglig bekreftet.'),
      ),
    ),
    h(
      Section,
      { title: 'Siste fangster' },
      yearReports.length === 0
        ? h('p', { className: 'empty' }, `Ingen rapporter i ${year}.`)
        : h('ul', { className: 'report-list' }, visible.map((r) => h(ReportCard, { key: r.id, report: r, onEdit: onEditReport }))),
      yearReports.length > 4 &&
        h(MdButton, { theme: 'tertiary', mode: 'small', onClick: () => setShowAll(!showAll) }, showAll ? 'Vis færre' : `Vis alle ${yearReports.length} rapporter`),
    ),
    h('p', { className: 'caveat' }, 'Fangstdagboken viser syntetiske data for en testprofil. Endringer, slettinger og bilder gjelder bare denne nettleserfanen og forsvinner når siden lastes på nytt.'),
  );
}

module.exports = { DiaryScreen, ReportCard, catchLabel, catchTerm, catchValue };
