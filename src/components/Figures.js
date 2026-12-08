'use strict';

const { h } = require('../h');
const { SPECIES } = require('../data/species');
const { formatNumber, formatKg } = require('../format');

function KeyFigures({ items }) {
  return h(
    'dl',
    { className: 'key-figures' },
    items.map((item) =>
      h(
        'div',
        { key: item.label, className: `key-figure${item.accent ? ' key-figure--accent' : ''}` },
        h('dt', null, item.label),
        h('dd', null, item.value),
      ),
    ),
  );
}

// Y-aksen får 4–5 runde verdier fra 0 og opp til minst største stolpe.
function niceTicks(max) {
  if (!(max > 0)) return [0, 1, 2, 3, 4];
  const raw = max / 4;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((m) => m >= raw);
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

// Fangst per art som stående, stablede stolper (avlivet nederst, gjenutsatt øverst), etter elvedesignet.
// Tallene står også i tabellen under grafen, som er den tilgjengelige versjonen av grafen.
function SpeciesBreakdown({ bySpecies, measure = 'count', speciesFilter }) {
  const value = (s, kind) => (measure === 'weight' ? s[`${kind}WeightKg`] : s[`${kind}Count`]);
  const rows = SPECIES.filter((s) => !speciesFilter || speciesFilter === 'alle' || s.id === speciesFilter).map((s) => ({
    ...s,
    kept: value(bySpecies[s.id], 'kept'),
    released: value(bySpecies[s.id], 'released'),
  }));
  const ticks = niceTicks(Math.max(0, ...rows.map((r) => r.kept + r.released)));
  const top = ticks[ticks.length - 1];
  const pct = (v) => `${(v / top) * 100}%`;
  const fmtTick = (v) => formatNumber(v);
  const fmt = (v) => (measure === 'weight' ? formatKg(v).replace(/\s*kg$/, '') : formatNumber(v));
  const axisLabel = measure === 'weight' ? 'Vekt (kg)' : 'Antall fisk';

  return h(
    'div',
    { className: 'column-chart', style: { '--column-count': rows.length } },
    h(
      'div',
      { className: 'column-chart__plot', 'aria-hidden': 'true' },
      h('span', { className: 'column-chart__axis-label' }, axisLabel),
      h(
        'div',
        { className: 'column-chart__area' },
        ticks.map((t) =>
          h('div', { key: t, className: 'column-chart__gridline', style: { bottom: pct(t) } }, h('span', { className: 'column-chart__tick' }, fmtTick(t))),
        ),
        h(
          'div',
          { className: 'column-chart__columns' },
          rows.map((r) =>
            h(
              'div',
              { key: r.id, className: `column-chart__column species-color--${r.id}` },
              h(
                'div',
                { className: 'column-chart__stack', style: { height: pct(r.kept + r.released) } },
                h('span', { className: 'column-chart__total' }, fmt(r.kept + r.released)),
                h('span', { className: 'column-chart__segment column-chart__segment--released', style: { flexGrow: r.released } }),
                h('span', { className: 'column-chart__segment column-chart__segment--kept', style: { flexGrow: r.kept } }),
              ),
            ),
          ),
        ),
      ),
    ),
    h(
      'table',
      { className: 'column-chart__table' },
      h('caption', { className: 'visually-hidden' }, `${axisLabel} per art, avlivet og gjenutsatt`),
      h(
        'thead',
        null,
        h('tr', null, h('td', null), rows.map((r) => h('th', { key: r.id, scope: 'col' }, r.name))),
      ),
      h(
        'tbody',
        null,
        h('tr', null, h('th', { scope: 'row' }, 'Avlivet'), rows.map((r) => h('td', { key: r.id }, fmt(r.kept)))),
        h('tr', null, h('th', { scope: 'row' }, 'Gjenutsatt'), rows.map((r) => h('td', { key: r.id }, fmt(r.released)))),
        h('tr', { className: 'visually-hidden' }, h('th', { scope: 'row' }, 'Totalt'), rows.map((r) => h('td', { key: r.id }, fmt(r.kept + r.released)))),
      ),
    ),
    h(
      'ul',
      { className: 'column-chart__legend', 'aria-hidden': 'true' },
      rows.flatMap((r) => {
        // Pukkellaks har én oppføring; stolpen har én farge, og fordelingen avlivet/gjenutsatt står i tabellen.
        const single = Boolean(r.alwaysKept);
        return [
          h('li', { key: `${r.id}-kept`, className: `column-chart__legend-item column-chart__legend-item--kept species-color--${r.id}` }, single ? r.name : `${r.name}, avlivet`),
          !single &&
            h('li', { key: `${r.id}-released`, className: `column-chart__legend-item column-chart__legend-item--released species-color--${r.id}` }, `${r.name}, gjenutsatt`),
        ];
      }),
    ),
  );
}

// Segmentert valg som i elvedesignet ([Totalt | Fylke], [Antall | Vekt]).
function Segmented({ label, options, value, onChange }) {
  return h(
    'div',
    { className: 'segmented', role: 'group', 'aria-label': label },
    options.map((o) =>
      h(
        'button',
        {
          key: o.value,
          type: 'button',
          className: `segmented__item${value === o.value ? ' segmented__item--active' : ''}`,
          'aria-pressed': value === o.value,
          onClick: () => onChange(o.value),
        },
        o.text,
      ),
    ),
  );
}

// Nøkkeltall: alle arter vises alltid; art- og fangstfilteret påvirker ikke flisene. Antall/vekt-valget bestemmer bare hovedtallet.
function SpeciesTiles({ bySpecies, measure = 'count', status }) {
  const rows = SPECIES;
  return h(
    'ul',
    { className: 'figure-tiles' },
    rows.map((s) => {
      const d = bySpecies[s.id];
      const main = measure === 'weight' ? formatKg(d.weightKg) : `${formatNumber(d.count)} stk`;
      const sub = measure === 'weight' ? `${formatNumber(d.count)} stk` : formatKg(d.weightKg);
      return h(
        'li',
        { key: s.id, className: 'figure-tile' },
        h('span', { className: 'figure-tile__label' }, s.name),
        h('span', { className: 'figure-tile__value' }, main),
        h('span', { className: 'figure-tile__sub' }, sub),
      );
    }),
    status &&
      h(
        'li',
        { className: 'figure-tile figure-tile--status' },
        h('span', { className: 'figure-tile__label' }, status.label),
        h('span', { className: 'figure-tile__value' }, status.value),
        h('span', { className: 'figure-tile__sub' }, status.sub),
      ),
  );
}

module.exports = { KeyFigures, SpeciesBreakdown, Segmented, SpeciesTiles };
