'use strict';

const { h } = require('../h');
const { MdTile, MdLink, MdAccordion, MdAccordionItem, MdIconPerson, MdIconAdd } = require('@miljodirektoratet/md-react');

// Innholdet får vanlig tekstflyt; selve trekkspillet bruker komponentens standardutseende.
function FaqItem({ label, children }) {
  return h(MdAccordionItem, { label, name: 'home-faq' }, h('div', { className: 'home-faq__body' }, children));
}

function HomeFaq() {
  return h(
    'section',
    { className: 'home-faq', 'aria-labelledby': 'home-faq-title' },
    h('h2', { id: 'home-faq-title' }, 'Ofte stilte spørsmål'),
    h(
      MdAccordion,
      { name: 'home-faq', className: 'home-faq__list' },
      h(
        FaqItem,
        { label: 'Hva skal rapporteres?' },
        h('p', null, 'Som fisker skal du rapportere'),
        h(
          'ol',
          null,
          h('li', null, 'hvilken kommune du har fisket i og dato for fangsten'),
          h('li', null, 'om du fisket fra båt eller land, og hvilket redskap du brukte'),
          h('li', null, 'art, antall og vekt for hver fisk'),
          h('li', null, 'om fisken er avlivet eller gjenutsatt'),
        ),
        h('p', null, 'Flere pukkellaks kan registreres samlet med antall og samlet vekt.'),
        h('p', null, 'Tallene for laks fordeles på'),
        h(
          'ul',
          null,
          h('li', null, h('strong', null, 'smålaks:'), ' fisk under 3 kg'),
          h('li', null, h('strong', null, 'mellomlaks:'), ' fisk fra og med 3 kg men under 7 kg'),
          h('li', null, h('strong', null, 'storlaks:'), ' fisk fra og med 7 kg'),
        ),
        h('p', null, 'Det er ingen inndeling i vektklasser for sjøørret, sjørøye, regnbueørret og pukkellaks.'),
        h('p', null, 'Regnbueørret og pukkellaks skal ikke settes ut igjen etter fangst.'),
      ),
      h(
        FaqItem,
        { label: 'Hvorfor skal jeg rapportere fangsten?' },
        h('p', null, 'Når du rapporterer fangsten din bidrar du med verdifull kunnskap til forvaltning og forskning. Lakseforvaltningen følger nøye med i utviklingen av laksestammene. Tall fra fangststatistikken forteller oss mye om utviklingen til laksefisk i ulike perioder.'),
        h('p', null, 'Pålitelig kunnskap er avgjørende for arbeidet med å styrke villaksen som ressurs. Det gir også et viktig kunnskapsgrunnlag for fritidsfiske og næringsvirksomhet.'),
      ),
      h(
        FaqItem,
        { label: 'Hvem tar imot informasjonen?' },
        h('p', null, 'Miljødirektoratet skal ta imot rapportene. SSB skal publisere tallene når datagrunnlaget er godt nok. Prototypen sender ingen rapporter.'),
      ),
      h(
        FaqItem,
        { label: 'Må du betale fiskeravgift?' },
        h('p', null, 'Du trenger ikke betale fiskeravgift når du fisker med stang eller håndsnøre i sjøen.'),
        h('p', null, 'Men hvis du skal fiske etter laks, sjøørret eller sjørøye i sjøen med faststående redskap, må du betale fiskeravgift. Slike redskap kan være lakseverp, kilenot eller krokgarn. Ved slikt fiske skal du også registrere fiskeplassen hos Statsforvalteren.'),
        h('p', null, 'Navn på fisker, fiskeredskap og fiskeplass skal registreres for fiske i sjø med faststående redskap.'),
        h('p', null, h(MdLink, { href: 'https://sjolaksefiske.statsforvalteren.no/' }, 'Lakseregisteret – Sjølaksefiske')),
      ),
      h(
        FaqItem,
        { label: 'Når kan du fiske?' },
        h('p', null, 'Å fiske med stang eller håndsnøre fra land og fra båt er tillatt ', h('strong', null, 'hele året'), '.'),
        h('p', null, 'I noen områder er det ikke lov til å fiske i perioden ', h('strong', null, '1. mars–30. april'), '. Du finner en oversikt over disse områdene i forskriften § 2.'),
        h('p', null, h(MdLink, { href: 'https://lovdata.no/dokument/SF/forskrift/2021-03-15-797' }, 'Forskrift om fiske etter anadrome laksefisk i sjøen (Lovdata)')),
      ),
    ),
  );
}

function HomeSection({ id, title, children }) {
  return h('section', { className: 'home-section', 'aria-labelledby': id }, h('h2', { id }, title), children);
}

function HomeScreen({ signedIn, onReport, onSignIn, onShowDiary, onShowCounts }) {
  return h(
    'div',
    { className: 'screen screen--home' },
    h(
      'div',
      { className: 'home-intro' },
      h('p', { className: 'home-intro__eyebrow' }, 'Stangfiske i sjø'),
      h('h1', null, 'Rapporter fangst i sjø'),
      h('p', { className: 'home-intro__lead' }, 'Fanger du laks, sjøørret, sjørøye, regnbueørret eller pukkellaks med stang eller håndsnøre i sjøen, skal du rapportere fangsten. Det gjelder også fisk du setter ut igjen.'),
    ),
    h(
      'figure',
      { className: 'home-figure' },
      h('img', { src: 'assets/forside-laks.png', alt: 'Laks som svømmer under vann.', width: 594, height: 396 }),
      h('figcaption', null, 'Laks under vann. Foto: Per Eide'),
    ),
    h(
      'div',
      { className: 'report-choices' },
      h(MdTile, {
        className: 'report-choice',
        theme: 'primary',
        fullWidth: true,
        heading: 'Rapporter fangst',
        description: signedIn ? 'Fangsten legges til i fangstdagboken din (simulert).' : 'Du kan logge inn underveis eller etterpå.',
        icon: h(MdIconAdd, { 'aria-hidden': true }),
        onClick: onReport,
      }),
      h(MdTile, {
        className: 'report-choice',
        theme: 'secondary',
        fullWidth: true,
        heading: 'Din fangstdagbok',
        description: signedIn
          ? 'Se turene og fisken du har rapportert, med summer per år og art.'
          : 'Logg inn for å se turene og fisken du har rapportert, med summer per år og art.',
        icon: h(MdIconPerson, { 'aria-hidden': true }),
        onClick: signedIn ? onShowDiary : onSignIn,
      }),
    ),
    h(
      HomeSection,
      { id: 'home-counts-title', title: 'Se fangsttall' },
      h('p', null, 'Se fangsten i hele landet, i fylket eller i kommunen. Tallene viser bare det som er rapportert, så den faktiske fangsten er trolig høyere.'),
      h('p', null, h(MdLink, { onClick: onShowCounts }, 'Se fangsttall')),
    ),
    h(HomeFaq),
  );
}

module.exports = { HomeScreen };
