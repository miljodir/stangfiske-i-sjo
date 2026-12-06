'use strict';

const { h } = require('../h');
const { MdButton, MdAlertMessage, MdIconCheckCircle, MdIconPerson } = require('@miljodirektoratet/md-react');
const { SPECIES } = require('../data/species');
const { filterReports, summarize } = require('../data/stats');
const { Section } = require('../components/Layout');
const { KeyFigures } = require('../components/Figures');
const { ReportCard } = require('./Diary');
const { formatNumber } = require('../format');

function ReceiptScreen({ receipt, signedIn, publicReports, today, onAttach, onDone, onReportAnother, onEdit }) {
  if (receipt.deleted) {
    return h(
      'div',
      { className: 'screen screen--receipt' },
      h('div', { className: 'receipt-hero' }, h('h1', { className: 'md-typography-heading-l' }, 'Rapporten er slettet')),
      h(MdAlertMessage, {
        theme: 'info',
        label: 'Prototype: slettingen gjelder bare denne nettleserfanen',
        description: 'Rapporten var ikke sendt til Miljødirektoratet, og ingenting er slettet andre steder.',
      }),
      h(
        'div',
        { className: 'stack-actions' },
        h(MdButton, { onClick: onDone }, signedIn ? 'Til fangstdagboken' : 'Til forsiden'),
        h(MdButton, { theme: 'tertiary', onClick: onReportAnother }, 'Rapporter en ny tur'),
      ),
    );
  }
  const { report, attached } = receipt;
  const year = today.getFullYear();
  const municipalitySummary = summarize(filterReports(publicReports, { year, municipality: report.municipality }));

  return h(
    'div',
    { className: 'screen screen--receipt' },
    h(
      'div',
      { className: 'receipt-hero' },
      h(MdIconCheckCircle, { className: 'receipt-hero__icon', 'aria-hidden': true }),
      h('h1', { className: 'md-typography-heading-l' }, 'Takk for rapporten!'),
    ),
    h(MdAlertMessage, {
      theme: 'warning',
      label: 'Prototype: rapporten er ikke sendt til Miljødirektoratet',
      description: 'Dette er en prototype med syntetiske data. Ingenting er sendt inn eller lagret utenfor denne nettleserfanen.',
    }),
    receipt.edited && h(MdAlertMessage, { theme: 'success', label: 'Endringene er lagret i denne nettleserfanen (simulert).' }),
    h(Section, { title: 'Din rapport' }, h('ul', { className: 'report-list' }, h(ReportCard, { report, onEdit }))),

    !attached &&
      h(
        'div',
        { className: 'attach-card' },
        h(MdIconPerson, { className: 'attach-card__icon', 'aria-hidden': true }),
        h('h2', { className: 'md-typography-heading-s' }, 'Lagre i fangstdagboken'),
        h('p', null, 'Logg inn for å lagre denne rapporten i fangstdagboken og se fangsten din samlet. Bare denne rapporten blir koblet til profilen.'),
        h(MdButton, { onClick: onAttach }, 'Logg inn og lagre'),
      ),
    attached && signedIn && h('p', { className: 'caveat' }, 'Rapporten ligger i fangstdagboken til testprofilen (simulert).'),

    h(
      Section,
      { title: `Rapportert i ${report.municipality} i ${year}` },
      h(KeyFigures, {
        items: [
          { label: 'Rapporter', value: formatNumber(municipalitySummary.reportCount) },
          { label: 'Fisk', value: formatNumber(municipalitySummary.fishCount), accent: true },
          ...SPECIES.filter((s) => municipalitySummary.bySpecies[s.id].count > 0).map((s) => ({
            label: s.name,
            value: formatNumber(municipalitySummary.bySpecies[s.id].count),
          })),
        ],
      }),
      h('p', { className: 'caveat' }, 'Syntetiske tall. Rapporten din er ikke med, fordi den ikke er sendt inn. Visning av små kommunetall er ikke avklart.'),
    ),

    h(
      'div',
      { className: 'stack-actions' },
      h(MdButton, { theme: attached ? 'primary' : 'secondary', onClick: onDone }, signedIn ? 'Til fangstdagboken' : 'Ferdig'),
      h(MdButton, { theme: 'tertiary', onClick: onReportAnother }, 'Rapporter en ny tur'),
    ),
  );
}

module.exports = { ReceiptScreen };
