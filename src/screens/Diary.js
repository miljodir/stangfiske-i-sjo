'use strict';

const { h } = require('../h');
const { useMemo, useState } = require('react');
const { MdButton, MdAlertMessage, MdFilterChip, MdIconAdd, MdIconLocation } = require('@miljodirektoratet/md-react');
const { speciesById, platformText, gearText, SPECIES } = require('../data/species');
const { filterReports, summarize, summarizeByMunicipality } = require('../data/stats');
const { SYNTHETIC_PROFILE } = require('../data/synthetic');
const { Section } = require('../components/Layout');
const { KeyFigures } = require('../components/Figures');
const { formatNumber, formatKg, formatShortDate } = require('../format');

function catchLabel(c) {
  const species = speciesById(c.species);
  const name = species ? species.name : c.species;
  const count = c.count > 1 ? `${c.count} ` : '';
  return `${count}${c.count > 1 ? name.toLowerCase() : name} · ${formatKg(c.weightKg)}${c.count > 1 ? ' samlet' : ''}`;
}

function ReportCard({ report }) {
  return h(
    'li',
    { className: 'report-card' },
    h(
      'div',
      { className: 'report-card__header' },
      h('span', { className: 'report-card__date' }, formatShortDate(report.date)),
      h('span', { className: 'report-card__place' }, h(MdIconLocation, { 'aria-hidden': true }), report.municipality),
    ),
    h(
      'ul',
      { className: 'report-card__catches' },
      report.catches.map((c) =>
        h(
          'li',
          { key: c.id, className: 'catch-line' },
          h('span', null, catchLabel(c)),
          h('span', { className: `catch-pill catch-pill--${c.kept ? 'kept' : 'released'}` }, c.kept ? 'Avlivet' : 'Gjenutsatt'),
        ),
      ),
    ),
    h('p', { className: 'report-card__meta' }, `${platformText(report.platform)} · ${gearText(report.gear)}`),
  );
}

function DiaryScreen({ reports, today, flash, onDismissFlash, onReport }) {
  const thisYear = today.getFullYear();
  const [year, setYear] = useState(thisYear);
  const [showAll, setShowAll] = useState(false);
  const yearReports = useMemo(() => filterReports(reports, { year }), [reports, year]);
  const summary = useMemo(() => summarize(yearReports), [yearReports]);
  const kept = SPECIES.reduce((n, s) => n + summary.bySpecies[s.id].keptCount, 0);
  const released = SPECIES.reduce((n, s) => n + summary.bySpecies[s.id].releasedCount, 0);
  const places = summarizeByMunicipality(yearReports);
  const visible = showAll ? yearReports : yearReports.slice(0, 4);

  return h(
    'div',
    { className: 'screen screen--diary' },
    flash && h(MdAlertMessage, { theme: 'success', label: flash, closable: true, onClose: onDismissFlash }),
    h(
      'div',
      { className: 'diary-hero' },
      h('p', { className: 'hero__eyebrow' }, `Hei, ${SYNTHETIC_PROFILE.name}`),
      h('h1', { className: 'hero__title' }, 'Fangstdagbok'),
      h(MdButton, { mode: 'large', leftIcon: h(MdIconAdd, { 'aria-hidden': true }), onClick: onReport, className: 'diary-hero__cta' }, 'Rapporter fangst'),
    ),
    h(
      Section,
      {
        title: `Sesongen ${year}`,
        action: h(
          'div',
          { className: 'chip-group__chips' },
          [thisYear, thisYear - 1].map((y) => h(MdFilterChip, { key: y, label: String(y), active: y === year, onClick: () => setYear(y) })),
        ),
      },
      h(KeyFigures, {
        items: [
          { label: 'Fisk', value: formatNumber(summary.fishCount), accent: true },
          { label: 'Samlet vekt', value: formatKg(summary.weightKg) },
          { label: 'Avlivet', value: formatNumber(kept) },
          { label: 'Gjenutsatt', value: formatNumber(released) },
        ],
      }),
      h(
        'ul',
        { className: 'species-totals' },
        SPECIES.filter((s) => summary.bySpecies[s.id].count > 0).map((s) =>
          h(
            'li',
            { key: s.id },
            h('span', null, s.name),
            h('span', null, `${formatNumber(summary.bySpecies[s.id].count)} fisk · ${formatKg(summary.bySpecies[s.id].weightKg)}`),
          ),
        ),
      ),
      places.length > 0 &&
        h('p', { className: 'caveat' }, `Fisket i ${places.map((p) => `${p.name} (${p.fishCount})`).join(', ')}.`),
    ),
    h(
      Section,
      { title: 'Siste fangster' },
      yearReports.length === 0
        ? h('p', { className: 'empty' }, `Ingen rapporter i ${year}.`)
        : h('ul', { className: 'report-list' }, visible.map((r) => h(ReportCard, { key: r.id, report: r }))),
      yearReports.length > 4 &&
        h(MdButton, { theme: 'tertiary', mode: 'small', onClick: () => setShowAll(!showAll) }, showAll ? 'Vis færre' : `Vis alle ${yearReports.length} rapporter`),
    ),
    h('p', { className: 'caveat' }, 'Fangstdagboken viser syntetiske data for en testprofil.'),
  );
}

module.exports = { DiaryScreen, ReportCard, catchLabel };
