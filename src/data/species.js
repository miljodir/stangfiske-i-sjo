'use strict';

// FORELØPIG ARTSLISTE: ikke faglig bekreftet. Juster listen her; resten av
// prototypen leser arter, rekkefølge og samlet registrering fra denne filen.
const SPECIES_LIST_IS_PROVISIONAL = true;

const SPECIES = [
  { id: 'laks', name: 'Laks' },
  { id: 'sjoaure', name: 'Sjøaure' },
  { id: 'sjoroye', name: 'Sjørøye' },
  // alwaysKept: skal alltid avlives, så skjemaet spør ikke om avlivet/gjenutsatt (brukerens beslutning 06.12.2026).
  { id: 'regnbueorret', name: 'Regnbueørret', alwaysKept: true },
  // Flere pukkellaks kan rapporteres samlet med antall og samlet vekt (MVP, avklart 03.12.2026).
  { id: 'pukkellaks', name: 'Pukkellaks', allowGroupedCount: true, alwaysKept: true },
];

// phrase brukes i setningen om fisket på fangstkortene («Fisket fra båt med flue.»).
const GEAR = [
  { value: 'flue', text: 'Flue', phrase: 'med flue' },
  { value: 'organisk', text: 'Organisk agn', phrase: 'med organisk agn' },
  { value: 'sluk', text: 'Sluk/wobbler', phrase: 'med sluk/wobbler' },
  { value: 'annet', text: 'Annet (inkludert håndsnøre)', phrase: 'med annet redskap' },
];

const PLATFORMS = [
  { value: 'baat', text: 'Fra båt' },
  { value: 'land', text: 'Fra land' },
];

function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

function isAlwaysKept(speciesId) {
  const species = speciesById(speciesId);
  return Boolean(species && species.alwaysKept);
}

function gearText(value) {
  const gear = GEAR.find((g) => g.value === value);
  return gear ? gear.text : value;
}

// «Fisket fra båt med flue.» Ukjente verdier tas med som de er.
function fishingSentence(platform, gear) {
  const p = PLATFORMS.find((x) => x.value === platform);
  const g = GEAR.find((x) => x.value === gear);
  return `Fisket ${p ? p.text.toLowerCase() : platform} ${g ? g.phrase : `med ${gear}`}.`;
}

function platformText(value) {
  const platform = PLATFORMS.find((p) => p.value === value);
  return platform ? platform.text : value;
}

module.exports = { SPECIES, SPECIES_LIST_IS_PROVISIONAL, GEAR, PLATFORMS, speciesById, isAlwaysKept, gearText, platformText, fishingSentence };
