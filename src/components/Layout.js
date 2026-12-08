'use strict';

const { useLayoutEffect, useRef } = require('react');
const { h } = require('../h');
const {
  MdButton,
  MdIconButton,
  MdMenu,
  MdBurgerMenuIcon,
  MdIconAdd,
  MdIconHome,
  MdIconBarChart,
  MdIconDescription,
  MdIconPerson,
} = require('@miljodirektoratet/md-react');

function PrototypeRibbon() {
  return h(
    'div',
    { className: 'prototype-ribbon', role: 'note' },
    h('strong', null, 'Prototype'),
    ' · Kun syntetiske data. Ingen rapporter sendes til Miljødirektoratet.',
  );
}

function LogoMark() {
  return h('img', { className: 'logo', src: 'assets/mdir-logo.png', alt: 'Miljødirektoratet', width: 311, height: 92 });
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

// Topplinjen har «Rapporter fangst» på alle sider og en meny for navigasjon og innlogging.
function AppHeader({ signedIn, onNavigate, onHome, onReport, onSignIn, onSignOut }) {
  const items = [
    { id: 'forside', label: 'Forside', icon: h(MdIconHome), onClick: onHome },
    { id: 'oversikt', label: 'Fangsttall', icon: h(MdIconBarChart), onClick: () => onNavigate('oversikt') },
    signedIn && { id: 'dagbok', label: 'Min fangstdagbok', icon: h(MdIconDescription), onClick: () => onNavigate('dagbok') },
  ].filter(Boolean);
  const account = signedIn
    ? { id: 'konto', heading: 'Testfisker (syntetisk profil)', items: [{ id: 'logg-ut', label: 'Logg ut', onClick: onSignOut }] }
    : { id: 'konto', items: [{ id: 'logg-inn', label: 'Logg inn', icon: h(MdIconPerson), onClick: onSignIn }] };
  if (!signedIn) items.push({ id: 'dagbok', label: 'Min fangstdagbok', icon: h(MdIconDescription), onClick: onSignIn });
  const headerRef = useRef(null);
  // Topplinjen er fast øverst, og høyden varierer med bredden (tittelen kan gå over to linjer). Filterlinjen festes rett under.
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const root = document.documentElement;
    const update = () => root.style.setProperty('--app-header-height', `${el.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--app-header-height');
    };
  }, []);
  return h(
    'header',
    { className: 'app-header', ref: headerRef },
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
      h(
        'div',
        { className: 'app-header__actions' },
        h(
          MdButton,
          { mode: 'small', className: 'app-header__report', leftIcon: h(MdIconAdd, { 'aria-hidden': true }), onClick: onReport, 'aria-label': 'Rapporter fangst' },
          h('span', { className: 'app-header__report-label' }, 'Rapporter fangst'),
        ),
        h(MdMenu, {
          placement: 'bottom-end',
          showDividers: true,
          trigger: h(MdIconButton, { theme: 'plain', label: 'Meny', className: 'app-header__menu' }, h(MdBurgerMenuIcon)),
          groups: [{ id: 'sider', items }, account],
        }),
      ),
    ),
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

module.exports = { PrototypeRibbon, AppHeader, AppFooter, Breadcrumbs, ScreenHeading, Section };
