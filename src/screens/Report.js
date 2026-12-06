'use strict';

const { h } = require('../h');
const { useState } = require('react');
const {
  MdButton,
  MdInput,
  MdComboBox,
  MdRadioGroup,
  MdCheckbox,
  MdTextArea,
  MdAlertMessage,
  MdDescriptionList,
  MdDescriptionListItem,
  MdIconAdd,
  MdFileUpload,
  MdStepper,
  MdStep,
  MdModal,
  MdIconDelete,
} = require('@miljodirektoratet/md-react');
const { SPECIES, SPECIES_LIST_IS_PROVISIONAL, GEAR, PLATFORMS, speciesById, isAlwaysKept, gearText, platformText } = require('../data/species');
const { MUNICIPALITIES, municipalityByName } = require('../data/geography');
const { isoDate } = require('../data/synthetic');
const { formatDate, parseDecimal } = require('../format');
const { catchLengthCm } = require('../data/catchRecord');
const { catchTerm, catchValue } = require('./Diary');

// «Se over» er en egen gjennomgang etter stegene og har ikke stegnummer.
const STEPS = ['Tur', 'Fangst'];
const REVIEW = STEPS.length;
const OUTCOMES = [
  { value: 'avlivet', text: 'Avlivet' },
  { value: 'gjenutsatt', text: 'Gjenutsatt' },
];

let nextKey = 1;
const emptyCatch = () => ({ key: nextKey++, species: '', weight: '', length: '', outcome: '', grouped: false, count: '', farmed: false, photos: [] });

// Bilder håndteres bare i nettleseren med objekt-URL-er. De sendes ikke til noen server og forsvinner ved oppfriskning.
// Samme fil gir samme URL, slik at gjentatte kall fra opplasteren ikke lager flere kopier.
const photoUrls = new WeakMap();
function photoFromFile(file) {
  if (!photoUrls.has(file)) photoUrls.set(file, URL.createObjectURL(file));
  return { url: photoUrls.get(file), name: file.name };
}
// Bilder som tilhører en lagret rapport, frigis ikke når de fjernes under endring. Da beholder rapporten bildene hvis endringen avbrytes.
const savedPhotoUrls = new Set();
function releasePhoto(photo) {
  if (photo && photo.url.startsWith('blob:') && !savedPhotoUrls.has(photo.url)) URL.revokeObjectURL(photo.url);
}

// Gjør en lagret rapport om til skjemadata, slik at den kan endres.
function formFromReport(report) {
  const decimal = (n) => (n === undefined || n === null ? '' : String(n).replace('.', ','));
  return {
    trip: { date: report.date, municipality: report.municipality, platform: report.platform, gear: report.gear, comment: report.comment || '' },
    catches: report.catches.map((c) => ({
      key: nextKey++,
      species: c.species,
      weight: decimal(c.weightKg),
      length: c.count > 1 ? '' : decimal(c.lengthCm),
      outcome: isAlwaysKept(c.species) ? '' : c.kept ? 'avlivet' : 'gjenutsatt',
      grouped: c.count > 1,
      count: c.count > 1 ? String(c.count) : '',
      farmed: Boolean(c.farmed),
      photos: c.photos ? [...c.photos] : [],
    })),
  };
}

const PHOTO_NOTE = 'Bildet blir bare i denne nettleserfanen. Det sendes ikke noe sted og forsvinner når siden lastes på nytt.';

// Hvor mange fisk raden gjelder, og dermed hvor mange bilder den kan ha (ett per fisk).
function fishInCatch(c) {
  if (!c.grouped) return 1;
  const count = Number(c.count);
  return Number.isInteger(count) && count >= 2 ? count : 0;
}
// Bildene som faktisk følger rapporten. Bilder utover antallet beholdes i skjemaet til antallet er endelig, men tas ikke med.
function activePhotos(c) {
  return c.photos.slice(0, fishInCatch(c));
}

function toCatchRecord(c, id) {
  return {
    id,
    species: c.species,
    kept: isAlwaysKept(c.species) || c.outcome === 'avlivet',
    count: c.grouped ? Number(c.count) : 1,
    weightKg: parseDecimal(c.weight),
    lengthCm: catchLengthCm(c),
    farmed: c.farmed || undefined,
    photos: activePhotos(c).length > 0 ? activePhotos(c) : undefined,
  };
}

// Ett valgfritt bilde per fisk. Ved samlet registrering av pukkellaks kan hver fisk i gruppen ha ett bilde,
// nummerert etter rekkefølge. Bildene knyttes ikke til individuell vekt; vekten er fortsatt samlet.
function CatchPhotoField({ id, value, onChange }) {
  const [uploaderKey, setUploaderKey] = useState(0);
  const labelId = `${id}-photo-label`;
  const max = fishInCatch(value);
  const shown = activePhotos(value);
  const hidden = value.photos.length - shown.length;
  const speciesName = (speciesById(value.species) || { name: 'fisk' }).name.toLowerCase();
  const fishLabel = (i) => (value.grouped ? `${speciesById(value.species).name} ${i + 1} av ${max}` : 'Fisken');

  function add(files) {
    if (!Array.isArray(files) || files.length === 0) return;
    const known = new Set(value.photos.map((p) => p.url));
    const fresh = files.map(photoFromFile).filter((p) => !known.has(p.url));
    const room = Math.max(max - shown.length, 0);
    fresh.slice(room).forEach(releasePhoto);
    if (fresh.length > 0) onChange({ photos: [...shown, ...fresh.slice(0, room), ...value.photos.slice(shown.length)] });
    // Ny opplaster etter hvert valg, så den ikke sender de samme filene på nytt.
    setUploaderKey((k) => k + 1);
  }
  function remove(index) {
    releasePhoto(value.photos[index]);
    onChange({ photos: value.photos.filter((_, i) => i !== index) });
  }

  return h(
    'div',
    { className: 'photo-field', role: 'group', 'aria-labelledby': labelId },
    h('p', { id: labelId, className: 'photo-field__label' }, value.grouped ? 'Bilder av fiskene (valgfritt, ett per fisk)' : 'Bilde av fisken (valgfritt)'),
    value.grouped && max === 0 && h('p', { className: 'caveat' }, 'Skriv antall for å legge ved bilder av fiskene.'),
    shown.map((photo, i) =>
      h(
        'div',
        { key: photo.url, className: 'photo-field__preview' },
        h('img', { src: photo.url, alt: value.grouped ? `Valgt bilde av ${speciesName} ${i + 1} av ${max}` : 'Valgt bilde av fisken' }),
        h(
          'div',
          { className: 'photo-field__meta' },
          value.grouped && h('span', { className: 'photo-field__fish' }, fishLabel(i)),
          h('span', { className: 'photo-field__name' }, photo.name),
          h(MdButton, { theme: 'tertiary', mode: 'small', 'aria-label': value.grouped ? `Fjern bilde av ${speciesName} ${i + 1}` : 'Fjern bilde', onClick: () => remove(i) }, 'Fjern bilde'),
        ),
      ),
    ),
    hidden > 0 &&
      h(
        'p',
        { className: 'caveat' },
        `${hidden} ${hidden === 1 ? 'bilde' : 'bilder'} tas ikke med fordi det er flere bilder enn fisk. Øk antallet eller fjern bilder.`,
      ),
    hidden > 0 &&
      value.photos.slice(shown.length).map((photo, j) =>
        h(MdButton, { key: photo.url, theme: 'tertiary', mode: 'small', onClick: () => remove(shown.length + j) }, `Fjern ${photo.name}`),
      ),
    shown.length < max &&
      h(MdFileUpload, {
        key: uploaderKey,
        imagesOnly: true,
        multiple: value.grouped,
        automaticTrigger: true,
        hideButtons: true,
        uploadTexts: value.grouped ? ['Dra bilder hit eller', 'velg bilder'] : ['Dra et bilde hit eller', 'velg bilde'],
        onUpload: add,
      }),
    value.grouped && max > 0 && h('p', { className: 'caveat' }, `${shown.length} av ${max} fisk har bilde. Vekten registreres fortsatt samlet.`),
    max > 0 && h('p', { className: 'caveat' }, PHOTO_NOTE),
  );
}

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
  // Lengde er valgfri og gjelder bare enkeltfisk. Rimelige lengder per art er ikke fastsatt faglig.
  const length = catchLengthCm(c);
  if (length !== undefined && !(length > 0)) errors.length = 'Skriv lengde i cm, eller la feltet stå tomt.';
  if (c.grouped) {
    const count = Number(c.count);
    if (!Number.isInteger(count) || count < 2) errors.count = 'Skriv antall (minst 2).';
  }
  if (!c.outcome && !isAlwaysKept(c.species)) errors.outcome = 'Velg avlivet eller gjenutsatt.';
  return errors;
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
      canRemove &&
        h(
          MdButton,
          {
            theme: 'tertiary',
            mode: 'small',
            onClick: () => {
              value.photos.forEach(releasePhoto);
              onRemove();
            },
          },
          'Fjern',
        ),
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
        set({
          species: e.target.value,
          grouped: next && next.allowGroupedCount ? value.grouped : false,
          farmed: next && next.allowGroupedCount ? false : value.farmed,
          // Et tidligere valg følger ikke med til arter som alltid avlives, og byttes det tilbake, må det velges på nytt.
          outcome: next && next.alwaysKept ? '' : value.outcome,
        });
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
      { className: value.grouped ? 'field-row' : 'field-row field-row--equal' },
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
      // Samlet registrering har ingen lengde; en tidligere utfylt lengde beholdes skjult og sendes ikke med.
      !value.grouped &&
        h(MdInput, {
          label: 'Lengde (valgfritt)',
          inputMode: 'decimal',
          suffix: 'cm',
          value: value.length,
          error: Boolean(err('length')),
          errorText: err('length'),
          onChange: (e) => set({ length: e.target.value.replace(/[^0-9.,]/g, '') }),
        }),
    ),
    // Arter som alltid skal avlives (pukkellaks, regnbueørret) får ikke valget.
    !(species && species.alwaysKept) &&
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
    h(CatchPhotoField, { id: `catch-${value.key}`, value, onChange: set }),
  );
}

// Med `initialReport` endres en lagret rapport: skjemaet er utfylt, og den starter på «Se over».
function ReportScreen({ signedIn, today, initialReport, cancelLabel, onSubmit, onCancel, onDelete, onSignIn }) {
  const editing = Boolean(initialReport);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [initial] = useState(() => (editing ? formFromReport(initialReport) : null));
  const [step, setStep] = useState(editing ? REVIEW : 0);
  const [trip, setTrip] = useState(() => (initial ? initial.trip : { date: isoDate(today), municipality: '', platform: '', gear: '', comment: '' }));
  const [catches, setCatches] = useState(() => (initial ? initial.catches : [emptyCatch()]));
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
    // Endring beholder rapportens id, slik at den erstattes og ikke dupliseres.
    const id = editing ? initialReport.id : `rapport-${Date.now()}`;
    catches.forEach((c) => activePhotos(c).forEach((p) => savedPhotoUrls.add(p.url)));
    onSubmit({
      id,
      example: editing && initialReport.example ? true : undefined,
      date: trip.date,
      municipality: municipality.name,
      countyId: municipality.countyId,
      platform: trip.platform,
      gear: trip.gear,
      comment: trip.comment.trim() || undefined,
      catches: catches.map((c, i) => toCatchRecord(c, `${id}-${i}`)),
    });
  }

  const fishTotal = catches.reduce((n, c) => n + (c.grouped ? Number(c.count) || 0 : 1), 0);
  const backButton = (label, onClick) => h(MdButton, { theme: 'secondary', onClick }, label);
  const actions = (...buttons) => h('div', { className: 'step-actions' }, ...buttons);

  const tripForm = h(
    'div',
    { className: 'form-step' },
    !signedIn &&
      !editing &&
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
    actions(h(MdButton, { onClick: () => go(1) }, 'Neste'), backButton('Avbryt', onCancel)),
  );

  // Kort oppsummering av fullført tur-steg, med mulighet for å endre.
  const tripSummary = h(
    'div',
    { className: 'step-summary' },
    h(
      'p',
      null,
      [formatDate(trip.date), trip.municipality, platformText(trip.platform), gearText(trip.gear)]
        .filter(Boolean)
        .map((part, i) => (i >= 2 ? part.charAt(0).toLowerCase() + part.slice(1) : part))
        .join(', '),
    ),
    h(MdButton, { theme: 'tertiary', mode: 'small', 'aria-label': 'Endre tur', onClick: () => go(0) }, 'Endre'),
  );

  const catchForm = h(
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
    actions(h(MdButton, { onClick: () => go(REVIEW) }, 'Se over'), backButton('Tilbake', () => go(0))),
  );

  const renderReview = () => h(
    'div',
    { className: 'form-step' },
    h(
      'div',
      { className: 'summary-card' },
      h(
        'div',
        { className: 'summary-card__header' },
        h('h2', { className: 'md-typography-heading-s' }, 'Turen'),
        h(MdButton, { theme: 'tertiary', mode: 'small', 'aria-label': 'Endre tur', onClick: () => go(0) }, 'Endre'),
      ),
      h(
        MdDescriptionList,
        // Samme radoppsett som fangstlinjene i dagboken. Lange verdier kan brytes til høyre.
        { className: 'catch-list catch-list--wrap' },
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
        h(MdButton, { theme: 'tertiary', mode: 'small', 'aria-label': 'Endre fangst', onClick: () => go(1) }, 'Endre'),
      ),
      // Samme radoppsett som fangstkortene i dagboken: art og status til venstre, lengde og vekt ytterst til høyre.
      h(
        MdDescriptionList,
        { className: 'catch-list' },
        catches.map((c) => {
          const record = toCatchRecord(c, c.key);
          return h(MdDescriptionListItem, { key: c.key, label: catchTerm(record) }, catchValue(record));
        }),
      ),
      catches.some((c) => activePhotos(c).length > 0) &&
        h(
          'div',
          { className: 'summary-catches__photos' },
          catches.flatMap((c) =>
            activePhotos(c).map((p, i) =>
              h('img', {
                key: p.url,
                className: 'summary-catches__photo',
                src: p.url,
                alt: c.grouped
                  ? `Valgt bilde av ${speciesById(c.species).name.toLowerCase()} ${i + 1} av ${c.count}`
                  : `Valgt bilde av ${speciesById(c.species).name.toLowerCase()}`,
              }),
            ),
          ),
        ),
      catches.some((c) => activePhotos(c).length > 0) && h('p', { className: 'caveat' }, PHOTO_NOTE),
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
      description: editing
        ? 'Endringen lagres bare i denne nettleserfanen og sendes ikke til Miljødirektoratet. Den forsvinner når siden lastes på nytt.'
        : 'Når du trykker «Send rapport», blir rapporten ikke sendt til Miljødirektoratet.',
    }),
    editing
      ? actions(h(MdButton, { onClick: submit }, 'Lagre endringer'), backButton('Avbryt', onCancel))
      : actions(h(MdButton, { onClick: submit }, 'Send rapport'), backButton('Tilbake', () => go(1))),
    // Sletting finnes bare i redigeringsmodus og krever bekreftelse. Den lagrede rapporten slettes, ikke ulagrede endringer.
    editing &&
      onDelete &&
      h(
        'div',
        { className: 'report-delete' },
        h(MdButton, { theme: 'danger-tertiary', mode: 'small', leftIcon: h(MdIconDelete, { 'aria-hidden': true }), onClick: () => setConfirmingDelete(true) }, 'Slett rapport'),
      ),
    confirmingDelete &&
      h(
        MdModal,
        {
          open: true,
          heading: 'Slette rapporten?',
          onClose: () => setConfirmingDelete(false),
          footer: h(
            'div',
            { className: 'modal-actions' },
            h(MdButton, { theme: 'danger', onClick: () => { setConfirmingDelete(false); onDelete(initialReport); } }, 'Slett rapport'),
            h(MdButton, { theme: 'secondary', onClick: () => setConfirmingDelete(false) }, 'Avbryt'),
          ),
        },
        h('p', null, `Rapporten fra ${formatDate(initialReport.date)} i ${initialReport.municipality} og all fangst i den blir slettet. Dette kan ikke angres.`),
        h('p', { className: 'caveat' }, 'Prototype: slettingen gjelder bare denne nettleserfanen. Ingenting er sendt til Miljødirektoratet.'),
      ),
  );

  return h(
    'div',
    { className: 'screen screen--report' },
    h(
      'div',
      { className: 'report-top' },
      h(
        'button',
        { type: 'button', className: 'link-button report-top__back', onClick: onCancel },
        cancelLabel || (signedIn ? '‹ Tilbake til fangstdagboken' : '‹ Tilbake til forsiden'),
      ),
      trip.municipality && h('span', { className: 'report-top__context' }, `${trip.municipality}, ${trip.date.slice(0, 4)}`),
    ),
    h(
      'div',
      { className: 'report-heading' },
      h(
        'p',
        { className: 'report-heading__sub' },
        step === REVIEW ? (editing ? 'Se over før du lagrer' : 'Se over før du sender') : `Steg ${step + 1} av ${STEPS.length}: ${STEPS[step]}`,
      ),
      h('h1', null, editing ? 'Endre rapport' : 'Rapporter fangst'),
    ),
    step === REVIEW
      ? renderReview()
      : h(
          MdStepper,
          { activeStep: step, className: 'report-stepper' },
          h(MdStep, { title: STEPS[0], completedContent: tripSummary }, tripForm),
          h(MdStep, { title: STEPS[1] }, catchForm),
        ),
  );
}

module.exports = { ReportScreen, validateCatch, validateTrip, formFromReport };
