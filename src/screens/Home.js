'use strict';

const { h } = require('../h');
const { MdTile, MdLink, MdIconPerson, MdIconEdit, MdIconAdd } = require('@miljodirektoratet/md-react');

// Valgene for å rapportere. Brukes på forsiden og når «Rapporter fangst» velges uten innlogging.
function ReportChoices({ signedIn, onSignInAndReport, onReportWithoutSignIn, onReport }) {
  if (signedIn) {
    return h(
      'div',
      { className: 'report-choices' },
      h(MdTile, { className: 'report-choice report-choice--primary', fullWidth: true, heading: 'Rapporter fangst', description: 'Fangsten legges til i fangstdagboken din (simulert).', icon: h(MdIconAdd, { 'aria-hidden': true }), onClick: onReport }),
    );
  }
  return h(
    'div',
    { className: 'report-choices' },
    h(MdTile, {
      className: 'report-choice report-choice--primary',
      fullWidth: true,
      heading: 'Logg inn og rapporter',
      description: 'Fangsten lagres i fangstdagboken din (simulert innlogging).',
      icon: h(MdIconPerson, { 'aria-hidden': true }),
      onClick: onSignInAndReport,
    }),
    h(MdTile, {
      className: 'report-choice',
      fullWidth: true,
      heading: 'Rapporter uten å logge inn',
      description: 'Du kan lagre rapporten i en fangstdagbok etterpå.',
      icon: h(MdIconEdit, { 'aria-hidden': true }),
      onClick: onReportWithoutSignIn,
    }),
  );
}

function HomeScreen({ signedIn, onSignInAndReport, onReportWithoutSignIn, onReport, onShowCounts }) {
  return h(
    'div',
    { className: 'screen screen--home' },
    h(
      'div',
      { className: 'home-intro' },
      h('p', { className: 'home-intro__eyebrow' }, 'Stangfiske i sjø'),
      h('h1', null, 'Rapporter fangst i sjø'),
      h('p', { className: 'home-intro__lead' }, 'Har du fått laks, sjøaure, sjørøye, regnbueørret eller pukkellaks på stang i sjøen? Rapporter fangsten her. Det tar bare noen minutter.'),
    ),
    h(
      'figure',
      { className: 'home-figure' },
      h('img', { src: 'assets/forside-laks.png', alt: 'Laks som svømmer under vann.', width: 600, height: 400 }),
      h('figcaption', null, 'Laks under vann. Foto: Per Eide'),
    ),
    h(ReportChoices, { signedIn, onSignInAndReport, onReportWithoutSignIn, onReport }),
    h('p', { className: 'home-counts' }, h(MdLink, { onClick: onShowCounts }, 'Se fangsttall')),
  );
}

function ReportChoiceScreen(props) {
  return h(
    'div',
    { className: 'screen' },
    h('div', { className: 'home-intro' }, h('h1', null, 'Rapporter fangst'), h('p', { className: 'home-intro__lead' }, 'Vil du logge inn først, eller rapportere uten å logge inn?')),
    h(ReportChoices, props),
  );
}

module.exports = { HomeScreen, ReportChoiceScreen };
