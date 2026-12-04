'use strict';

const { h } = require('../h');
const { useState } = require('react');
const {
  MdButton,
  MdTag,
  MdInput,
  MdComboBox,
  MdRadioGroup,
  MdCheckbox,
  MdTextArea,
  MdAlertMessage,
  MdDescriptionList,
  MdDescriptionListItem,
  MdIconAdd,
} = require('@miljodirektoratet/md-react');
const { SPECIES, SPECIES_LIST_IS_PROVISIONAL, GEAR, PLATFORMS, speciesById, gearText, platformText } = require('../data/species');
const { MUNICIPALITIES, municipalityByName } = require('../data/geography');
const { isoDate } = require('../data/synthetic');
const { formatDate, formatKg, parseDecimal } = require('../format');

const STEPS = ['Tur', 'Fangst', 'Se over'];
const OUTCOMES = [
  { value: 'avlivet', text: 'Avlivet' },
  { value: 'gjenutsatt', text: 'Gjenutsatt' },
];

let nextKey = 1;
const emptyCatch = () => ({ key: nextKey++, species: '', weight: '', outcome: '', grouped: false, count: '', farmed: false });

function validateTrip(trip, today) {
  const errors = {};
  if (!trip.date) errors.date = 'Velg dato.';
  else if (trip.date > isoDate(today)) errors.date = 'Datoen kan ikke være fram i tid.';
  if (!municipalityByName(trip.municipality)) errors.municipality = 'Velg en kystkommune fra listen.';
  if (!trip.platform) errors.platform = 'Velg båt eller land.';
  if (!trip.gear) errors.gear = 'Velg redskap.';
  return errors;
}

function validateCatch(c) {
  const errors = {};
  if (!c.species) errors.species = 'Velg art.';
  const weight = parseDecimal(c.weight);
  // Rimelige vekter per art er ikke fastsatt faglig, så prototypen sjekker bare at vekten er positiv.
  if (!c.weight || !(weight > 0)) errors.weight = c.grouped ? 'Skriv samlet vekt i kg.' : 'Skriv vekt i kg.';
  if (c.grouped) {
    const count = Number(c.count);
    if (!Number.isInteger(count) || count < 2) errors.count = 'Skriv antall (minst 2).';
  }
  if (!c.outcome) errors.outcome = 'Velg avlivet eller gjenutsatt.';
  return errors;
}

function Progress({ step }) {
  return h(
    'ol',
    { className: 'progress', 'aria-label': `Steg ${step + 1} av ${STEPS.length}` },
    STEPS.map((title, i) =>
      h(
        'li',
        {
          key: title,
          className: `progress__step${i === step ? ' progress__step--active' : ''}${i < step ? ' progress__step--done' : ''}`,
          'aria-current': i === step ? 'step' : undefined,
        },
        h('span', { className: 'progress__bar', 'aria-hidden': 'true' }),
        h('span', { className: 'progress__label' }, title),
      ),
    ),
  );
}

function CatchCard({ index, value, errors, showErrors, onChange, onRemove, canRemove }) {
  const species = speciesById(value.species);
  const set = (patch) => onChange({ ...value, ...patch });
  const err = (field) => (showErrors ? errors[field] : undefined);
  return h(
    'fieldset',
    { className: 'catch-card' },
    h(
      'legend',
      { className: 'catch-card__legend' },
      h('span', null, `Fisk ${index + 1}`),
      canRemove && h(MdButton, { theme: 'tertiary', mode: 'small', onClick: onRemove }, 'Fjern'),
    ),
    h(MdRadioGroup, {
      label: 'Art',
      direction: 'horizontal',
      value: value.species,
      options: SPECIES.map((s) => ({ value: s.id, text: s.name })),
      error: Boolean(err('species')),
      errorText: err('species'),
      onChange: (e) => {
        const next = speciesById(e.target.value);
        set({ species: e.target.value, grouped: next && next.allowGroupedCount ? value.grouped : false, farmed: next && next.allowGroupedCount ? false : value.farmed });
      },
    }),
    species &&
      species.allowGroupedCount &&
      h(MdCheckbox, {
        label: `Registrer flere ${species.name.toLowerCase()} samlet`,
        checked: value.grouped,
        onChange: (e) => set({ grouped: e.target.checked }),
      }),
    h(
      'div',
      { className: value.grouped ? 'field-row' : undefined },
      value.grouped &&
        h(MdInput, {
          label: 'Antall',
          inputMode: 'numeric',
          value: value.count,
          error: Boolean(err('count')),
          errorText: err('count'),
          onChange: (e) => set({ count: e.target.value.replace(/[^0-9]/g, '') }),
        }),
      h(MdInput, {
        label: value.grouped ? 'Samlet vekt' : 'Vekt',
        inputMode: 'decimal',
        suffix: 'kg',
        value: value.weight,
        error: Boolean(err('weight')),
        errorText: err('weight'),
        onChange: (e) => set({ weight: e.target.value.replace(/[^0-9.,]/g, '') }),
      }),
    ),
    h(MdRadioGroup, {
      label: value.grouped ? 'Avlivet eller gjenutsatt (gjelder alle)' : 'Avlivet eller gjenutsatt',
      direction: 'horizontal',
      value: value.outcome,
      options: OUTCOMES,
      error: Boolean(err('outcome')),
      errorText: err('outcome'),
      onChange: (e) => set({ outcome: e.target.value }),
    }),
    species &&
      !species.allowGroupedCount &&
      h(MdCheckbox, { label: 'Oppdrettsfisk (valgfritt)', checked: value.farmed, onChange: (e) => set({ farmed: e.target.checked }) }),
  );
}

function ReportScreen({ signedIn, today, onSubmit, onCancel, onSignIn }) {
  const [step, setStep] = useState(0);
  const [trip, setTrip] = useState({ date: isoDate(today), municipality: '', platform: '', gear: '', comment: '' });
  const [catches, setCatches] = useState(() => [emptyCatch()]);
  const [showErrors, setShowErrors] = useState(false);

  const tripErrors = validateTrip(trip, today);
  const catchErrors = catches.map(validateCatch);
  const stepValid = step === 0 ? Object.keys(tripErrors).length === 0 : step === 1 ? catchErrors.every((e) => Object.keys(e).length === 0) : true;
  const tripErr = (field) => (showErrors ? tripErrors[field] : undefined);

  function go(next) {
    if (next > step && !stepValid) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    setStep(next);
    window.scrollTo(0, 0);
  }

  function submit() {
    const municipality = municipalityByName(trip.municipality);
    const id = `rapport-${Date.now()}`;
    onSubmit({
      id,
      date: trip.date,
      municipality: municipality.name,
      countyId: municipality.countyId,
      platform: trip.platform,
      gear: trip.gear,
      comment: trip.comment.trim() || undefined,
      catches: catches.map((c, i) => ({
        id: `${id}-${i}`,
        species: c.species,
        kept: c.outcome === 'avlivet',
        count: c.grouped ? Number(c.count) : 1,
        weightKg: parseDecimal(c.weight),
        farmed: c.farmed || undefined,
      })),
    });
  }

  const fishTotal = catches.reduce((n, c) => n + (c.grouped ? Number(c.count) || 0 : 1), 0);

  return h(
    'div',
    { className: 'screen screen--report' },
    h(
      'div',
      { className: 'report-top' },
      h('button', { type: 'button', className: 'link-button report-top__back', onClick: onCancel }, '‹ Tilbake til oversikten'),
      h('span', { className: 'report-top__context' }, trip.municipality ? `${trip.municipality}, ${trip.date.slice(0, 4)}` : `Steg ${step + 1} av ${STEPS.length}`),
    ),
    h(
      'div',
      { className: 'report-heading' },
      h('h1', null, 'Rapporter fangst', ' ', h(MdTag, { theme: 'warning', type: 'light', label: 'Mangler', showIcon: true })),
      h('p', { className: 'report-heading__sub' }, `Steg ${step + 1} av ${STEPS.length}: ${STEPS[step]}`),
    ),
    h(Progress, { step }),

    step === 0 &&
      h(
        'div',
        { className: 'form-step' },
        !signedIn &&
          h(
            'div',
            { className: 'inline-notice' },
            h('p', null, 'Du rapporterer uten å logge inn.'),
            h('button', { type: 'button', className: 'link-button', onClick: onSignIn }, 'Logg inn for å lagre i fangstdagboken'),
          ),
        h(MdInput, {
          label: 'Dato',
          type: 'date',
          max: isoDate(today),
          value: trip.date,
          error: Boolean(tripErr('date')),
          errorText: tripErr('date'),
          onChange: (e) => setTrip({ ...trip, date: e.target.value }),
        }),
        h(MdComboBox, {
          label: 'Kommune',
          placeholder: 'Søk etter kystkommune',
          supportText: 'Kommunen der du fisket. Bare kommuner med kystlinje er med.',
          options: MUNICIPALITIES.map((m) => ({ value: m.name, text: `${m.name} (${m.countyName})` })),
          value: trip.municipality,
          allowReset: true,
          error: Boolean(tripErr('municipality')),
          errorText: tripErr('municipality'),
          onSelectOption: (v) => setTrip({ ...trip, municipality: Array.isArray(v) ? v[0] || '' : v || '' }),
        }),
        h(MdRadioGroup, {
          label: 'Fisket du fra båt eller land?',
          direction: 'horizontal',
          value: trip.platform,
          options: PLATFORMS,
          error: Boolean(tripErr('platform')),
          errorText: tripErr('platform'),
          onChange: (e) => setTrip({ ...trip, platform: e.target.value }),
        }),
        h(MdRadioGroup, {
          label: 'Redskap',
          direction: 'vertical',
          value: trip.gear,
          options: GEAR,
          error: Boolean(tripErr('gear')),
          errorText: tripErr('gear'),
          onChange: (e) => setTrip({ ...trip, gear: e.target.value }),
        }),
        h('p', { className: 'caveat' }, 'Dato, kommune, båt/land og redskap gjelder all fangst i rapporten.'),
      ),

    step === 1 &&
      h(
        'div',
        { className: 'form-step' },
        h('p', { className: 'step-intro' }, 'Registrer hver fisk for seg. Flere pukkellaks kan registreres samlet.'),
        catches.map((c, i) =>
          h(CatchCard, {
            key: c.key,
            index: i,
            value: c,
            errors: catchErrors[i],
            showErrors,
            canRemove: catches.length > 1,
            onChange: (next) => setCatches(catches.map((x) => (x.key === c.key ? next : x))),
            onRemove: () => setCatches(catches.filter((x) => x.key !== c.key)),
          }),
        ),
        h(MdButton, { theme: 'secondary', leftIcon: h(MdIconAdd, { 'aria-hidden': true }), onClick: () => setCatches([...catches, emptyCatch()]) }, 'Legg til fisk'),
        SPECIES_LIST_IS_PROVISIONAL && h('p', { className: 'caveat' }, 'Artslisten er foreløpig og ikke faglig bekreftet.'),
      ),

    step === 2 &&
      h(
        'div',
        { className: 'form-step' },
        h(
          'div',
          { className: 'summary-card' },
          h(
            'div',
            { className: 'summary-card__header' },
            h('h2', { className: 'md-typography-heading-s' }, 'Turen'),
            h(MdButton, { theme: 'tertiary', mode: 'small', onClick: () => go(0) }, 'Endre'),
          ),
          h(
            MdDescriptionList,
            { narrow: true },
            h(MdDescriptionListItem, { label: 'Dato' }, formatDate(trip.date)),
            h(MdDescriptionListItem, { label: 'Kommune' }, trip.municipality),
            h(MdDescriptionListItem, { label: 'Båt eller land' }, platformText(trip.platform)),
            h(MdDescriptionListItem, { label: 'Redskap' }, gearText(trip.gear)),
          ),
        ),
        h(
          'div',
          { className: 'summary-card' },
          h(
            'div',
            { className: 'summary-card__header' },
            h('h2', { className: 'md-typography-heading-s' }, `Fangst (${fishTotal} fisk)`),
            h(MdButton, { theme: 'tertiary', mode: 'small', onClick: () => go(1) }, 'Endre'),
          ),
          h(
            'ul',
            { className: 'summary-catches' },
            catches.map((c) =>
              h(
                'li',
                { key: c.key },
                h('span', null, `${c.grouped ? `${c.count} ` : ''}${speciesById(c.species).name}${c.farmed ? ' (oppdrett)' : ''}`),
                h('span', null, `${formatKg(parseDecimal(c.weight))}${c.grouped ? ' samlet' : ''} · ${c.outcome === 'avlivet' ? 'Avlivet' : 'Gjenutsatt'}`),
              ),
            ),
          ),
        ),
        h(MdTextArea, {
          label: 'Kommentar (valgfritt)',
          value: trip.comment,
          rows: 3,
          onChange: (e) => setTrip({ ...trip, comment: e.target.value }),
        }),
        h(MdAlertMessage, {
          theme: 'warning',
          label: 'Dette er en prototype',
          description: 'Når du trykker «Send rapport», blir rapporten ikke sendt til Miljødirektoratet.',
        }),
      ),

    h(
      'div',
      { className: 'sticky-actions' },
      step < 2 ? h(MdButton, { onClick: () => go(step + 1) }, 'Neste') : h(MdButton, { onClick: submit }, 'Send rapport'),
      h(MdButton, { theme: 'secondary', onClick: step === 0 ? onCancel : () => go(step - 1) }, step === 0 ? 'Avbryt' : 'Tilbake'),
    ),
  );
}

module.exports = { ReportScreen, validateCatch, validateTrip };
