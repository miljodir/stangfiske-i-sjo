'use strict';

const { h } = require('../h');
const { MdLink, MdIconHome, MdIconBarChart, MdIconPerson } = require('@miljodirektoratet/md-react');

function PrototypeRibbon() {
  return h(
    'div',
    { className: 'prototype-ribbon', role: 'note' },
    h('strong', null, 'Prototype'),
    ' · Kun syntetiske data. Ingen rapporter sendes til Miljødirektoratet.',
  );
}

// Tekstbasert plassholder for logoen; offisiell logofil finnes ikke i komponentbiblioteket.
function LogoMark() {
  return h(
    'span',
    { className: 'logo', 'aria-hidden': 'true' },
    h('span', { className: 'logo__mark' }, 'M'),
    h('span', { className: 'logo__text' }, 'Miljø-', h('br'), 'direktoratet'),
  );
}

function AppFooter() {
  const link = (text) => h('li', { key: text }, h('a', { href: '#', onClick: (e) => e.preventDefault(), title: 'Ikke aktiv i prototypen' }, text));
  return h(
    'footer',
    { className: 'app-footer' },
    h(LogoMark),
    h('ul', { className: 'app-footer__links' }, ['Personvernerklæring', 'Kontakt oss', 'Om tjenesten'].map(link)),
  );
}

function AppHeader({ signedIn, active, onNavigate, onHome, onSignIn, onSignOut }) {
  return h(
    'header',
    { className: 'app-header' },
    h(
      'div',
      { className: 'app-header__bar' },
    h(
      'button',
      { type: 'button', className: 'app-header__brand', onClick: onHome, 'aria-label': 'Stangfiske i sjø, Miljødirektoratet – til forsiden' },
      h(LogoMark),
      h('span', { className: 'app-header__divider', 'aria-hidden': 'true' }),
      h('span', { className: 'app-header__title' }, 'Stangfiske i sjø'),
    ),
    signedIn
      ? h(
          'div',
          { className: 'app-header__actions' },
          h('span', { className: 'app-header__profile', title: 'Syntetisk testprofil' }, h(MdIconPerson, { 'aria-hidden': true }), 'Testfisker'),
          h(MdLink, { onClick: onSignOut, className: 'app-header__link' }, 'Logg ut'),
        )
      : h(
          MdLink,
          { onClick: onSignIn, className: 'app-header__link', icon: h(MdIconPerson, { 'aria-hidden': true }) },
          'Logg inn',
        ),
    ),
    signedIn && h(MainNav, { active, onNavigate }),
  );
}

// Brødsmuler for områdenivå: Norge / fylke / kystkommune.
function Breadcrumbs({ items }) {
  return h(
    'nav',
    { className: 'breadcrumbs', 'aria-label': 'Område' },
    h(
      'ol',
      null,
      items.map((item, i) => {
        const last = i === items.length - 1;
        return h(
          'li',
          { key: item.label },
          last || !item.onClick
            ? h('span', { 'aria-current': last ? 'location' : undefined }, item.label)
            : h('button', { type: 'button', className: 'link-button', onClick: item.onClick }, item.label),
        );
      }),
    ),
  );
}

// Innlogget navigasjon, tilpasset fra elvedesignets «Min rapportering» og pilleknappen «Fangsttall».
const NAV_ITEMS = [
  { route: 'dagbok', label: 'Fangstdagbok', Icon: MdIconHome },
  { route: 'oversikt', label: 'Fangsttall', Icon: MdIconBarChart },
];

function MainNav({ active, onNavigate }) {
  return h(
    'nav',
    { className: 'main-nav', 'aria-label': 'Hovedmeny' },
    NAV_ITEMS.map(({ route, label, Icon }) =>
      h(
        'button',
        {
          key: route,
          type: 'button',
          className: `main-nav__pill${active === route ? ' main-nav__pill--active' : ''}`,
          'aria-current': active === route ? 'page' : undefined,
          onClick: () => onNavigate(route),
        },
        h(Icon, { 'aria-hidden': true }),
        label,
      ),
    ),
  );
}

function ScreenHeading({ eyebrow, title, intro }) {
  return h(
    'div',
    { className: 'screen-heading' },
    eyebrow && h('p', { className: 'screen-heading__eyebrow' }, eyebrow),
    h('h1', { className: 'md-typography-heading-l' }, title),
    intro && h('p', { className: 'screen-heading__intro' }, intro),
  );
}

function Section({ title, action, children, className = '', id }) {
  return h(
    'section',
    { className: `section ${className}`, id },
    (title || action) &&
      h('div', { className: 'section__header' }, title && h('h2', { className: 'md-typography-heading-s' }, title), action),
    children,
  );
}

module.exports = { PrototypeRibbon, AppHeader, AppFooter, Breadcrumbs, MainNav, ScreenHeading, Section };
