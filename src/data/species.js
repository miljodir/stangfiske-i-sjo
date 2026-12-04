'use strict';

// FORELØPIG ARTSLISTE: ikke faglig bekreftet. Juster listen her; resten av
// prototypen leser arter, rekkefølge og samlet registrering fra denne filen.
const SPECIES_LIST_IS_PROVISIONAL = true;

const SPECIES = [
  { id: 'laks', name: 'Laks' },
  { id: 'sjoaure', name: 'Sjøaure' },
  { id: 'sjoroye', name: 'Sjørøye' },
  // Flere pukkellaks kan rapporteres samlet med antall og samlet vekt (MVP, avklart 03.12.2026).
  { id: 'pukkellaks', name: 'Pukkellaks', allowGroupedCount: true },
];

const GEAR = [
  { value: 'flue', text: 'Flue' },
  { value: 'organisk', text: 'Organisk agn' },
  { value: 'sluk', text: 'Sluk/wobbler' },
  { value: 'annet', text: 'Annet (inkludert håndsnøre)' },
];

const PLATFORMS = [
  { value: 'baat', text: 'Fra båt' },
  { value: 'land', text: 'Fra land' },
];

function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

function gearText(value) {
  const gear = GEAR.find((g) => g.value === value);
  return gear ? gear.text : value;
}

function platformText(value) {
  const platform = PLATFORMS.find((p) => p.value === value);
  return platform ? platform.text : value;
}

module.exports = { SPECIES, SPECIES_LIST_IS_PROVISIONAL, GEAR, PLATFORMS, speciesById, gearText, platformText };
