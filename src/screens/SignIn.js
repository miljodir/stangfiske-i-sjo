'use strict';

const { h } = require('../h');
const { MdButton, MdAlertMessage, MdIconAccountCircle } = require('@miljodirektoratet/md-react');
const { SYNTHETIC_PROFILE } = require('../data/synthetic');
const { ScreenHeading } = require('../components/Layout');

const INTRO = {
  login: 'Logg inn for å se fangstdagboken din.',
  report: 'Logg inn først, så lagres rapporten i fangstdagboken din.',
  attach: 'Logg inn for å lagre rapporten du nettopp sendte i fangstdagboken.',
};

function SignInScreen({ intent, onSignIn, onCancel }) {
  return h(
    'div',
    { className: 'screen screen--signin' },
    h(ScreenHeading, { title: 'Logg inn', intro: INTRO[intent] || INTRO.login }),
    h(MdAlertMessage, {
      theme: 'info',
      label: 'Simulert innlogging',
      description:
        'Prototypen har ingen ekte innlogging eller konto. Du logger inn som en syntetisk testprofil. Hvilken innloggingsløsning tjenesten skal bruke, er ikke avklart.',
    }),
    h(
      'div',
      { className: 'profile-card' },
      h(MdIconAccountCircle, { className: 'profile-card__icon', 'aria-hidden': true }),
      h('div', null, h('p', { className: 'profile-card__name' }, SYNTHETIC_PROFILE.name), h('p', { className: 'profile-card__meta' }, SYNTHETIC_PROFILE.description)),
    ),
    h(
      'div',
      { className: 'stack-actions' },
      h(MdButton, { onClick: onSignIn }, intent === 'attach' ? 'Logg inn og lagre rapporten' : 'Logg inn som testprofil'),
      h(MdButton, { theme: 'tertiary', onClick: onCancel }, 'Avbryt'),
    ),
  );
}

module.exports = { SignInScreen };
