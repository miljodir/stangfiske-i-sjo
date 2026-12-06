'use strict';

const { COUNTIES, MUNICIPALITIES } = require('./geography');
const { GEAR, PLATFORMS } = require('./species');

// Alle data i prototypen er syntetiske og generert her med fast frø, slik at
// tallene er like ved hver lasting. Ingen historiske data og ingen personopplysninger.

function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (random, list) => list[Math.floor(random() * list.length)];

function pickWeighted(random, list, weightOf) {
  let roll = random() * list.reduce((sum, item) => sum + weightOf(item), 0);
  for (const item of list) {
    roll -= weightOf(item);
    if (roll < 0) return item;
  }
  return list[list.length - 1];
}

// Velg fylke først og så kommune, slik at fylker med mange kommuner ikke får alle rapportene.
function pickMunicipality(random, municipalities) {
  const counties = COUNTIES.filter((c) => municipalities.some((m) => m.countyId === c.id));
  const county = pickWeighted(random, counties, (c) => c.weight || 1);
  return pickWeighted(random, municipalities.filter((m) => m.countyId === county.id), (m) => m.weight);
}
const round1 = (value) => Math.round(value * 10) / 10;
const pad = (n) => String(n).padStart(2, '0');
const isoDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Grove, oppdiktede vektintervaller kun for å lage troverdige syntetiske tall.
// De er ikke faglige grenser og brukes ikke til validering.
const SYNTHETIC_WEIGHT = {
  laks: [1.5, 9],
  sjoaure: [0.3, 3.5],
  sjoroye: [0.3, 2.2],
  regnbueorret: [0.5, 4],
  pukkellaks: [1, 2.6],
};

function randomDate(random, year, until) {
  // Mest fiske om sommeren, men stangfiske i sjø er åpent hele året.
  const monthWeights = [2, 2, 3, 5, 9, 14, 16, 14, 9, 5, 3, 2];
  let month = 0;
  let roll = random() * monthWeights.reduce((a, b) => a + b, 0);
  while (roll > monthWeights[month]) roll -= monthWeights[month++];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const date = new Date(year, month, 1 + Math.floor(random() * daysInMonth));
  return date > until ? null : date;
}

function randomCatches(random, year, idPrefix) {
  const oddYear = year % 2 === 1; // Syntetisk: flere pukkellaks i oddetallsår.
  const roll = random();
  const species =
    roll < (oddYear ? 0.3 : 0.05) ? 'pukkellaks' : roll < 0.62 ? 'sjoaure' : roll < 0.9 ? 'laks' : roll < 0.97 ? 'sjoroye' : 'regnbueorret';
  const [min, max] = SYNTHETIC_WEIGHT[species];
  if (species === 'pukkellaks' && random() < 0.6) {
    const count = 2 + Math.floor(random() * 6);
    return [{ id: `${idPrefix}-0`, species, kept: true, count, weightKg: round1(count * (min + random() * (max - min))) }];
  }
  const fishCount = random() < 0.7 ? 1 : 2 + Math.floor(random() * 2);
  return Array.from({ length: fishCount }, (_, i) => ({
    id: `${idPrefix}-${i}`,
    species,
    kept: species === 'pukkellaks' || species === 'regnbueorret' ? true : random() < 0.55,
    count: 1,
    weightKg: round1(min + random() * (max - min)),
    farmed: random() < 0.03,
  }));
}

function generateReports({ seed, year, count, until, municipalities = MUNICIPALITIES, idPrefix }) {
  const random = createRandom(seed);
  const reports = [];
  for (let i = 0; reports.length < count && i < count * 4; i += 1) {
    const date = randomDate(random, year, until);
    if (!date) continue;
    const municipality = pickMunicipality(random, municipalities);
    const id = `${idPrefix}-${year}-${reports.length}`;
    reports.push({
      id,
      date: isoDate(date),
      municipality: municipality.name,
      countyId: municipality.countyId,
      platform: pick(random, PLATFORMS).value,
      gear: pick(random, GEAR).value,
      catches: randomCatches(random, year, id),
    });
  }
  return reports.sort((a, b) => b.date.localeCompare(a.date));
}

function createPublicReports(today) {
  const year = today.getFullYear();
  return [
    ...generateReports({ seed: 2401, year, count: 190, until: today, idPrefix: 'offentlig' }),
    ...generateReports({ seed: 1977, year: year - 1, count: 260, until: today, idPrefix: 'offentlig' }),
  ];
}

const SYNTHETIC_PROFILE = {
  name: 'Testfisker',
  description: 'Syntetisk testprofil',
};

// Syntetisk eksempelrapport med alle felt utfylt: kommentar, oppdrett, lengde, samlet registrering og bilde.
// Bildet er en tegning laget for prototypen og er merket som syntetisk eksempelbilde.
function createExampleReport(today) {
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const date = yesterday.getFullYear() === today.getFullYear() ? yesterday : today;
  const municipality = MUNICIPALITIES.find((m) => m.name === 'Kristiansand');
  const id = 'profil-eksempel';
  return {
    id,
    example: true,
    date: isoDate(date),
    municipality: municipality.name,
    countyId: municipality.countyId,
    platform: 'baat',
    gear: 'sluk',
    comment: 'Eksempelrapport med alle felt utfylt. Syntetiske data.',
    catches: [
      { id: `${id}-0`, species: 'laks', kept: true, count: 1, weightKg: 4.2, lengthCm: 74, photos: [examplePhoto()] },
      { id: `${id}-1`, species: 'sjoaure', kept: false, count: 1, weightKg: 1.1, lengthCm: 46, farmed: true },
      { id: `${id}-2`, species: 'regnbueorret', kept: true, count: 1, weightKg: 1.8, lengthCm: 52 },
      // Samlet registrering: bilde av to av tre fisk, vekten er fortsatt samlet og lengde registreres ikke.
      { id: `${id}-3`, species: 'pukkellaks', kept: true, count: 3, weightKg: 5.4, photos: [examplePhoto(), examplePhoto()] },
    ],
  };
}

function examplePhoto() {
  return { url: 'assets/eksempelbilde-fisk.svg', name: 'eksempelbilde-fisk.svg', example: true };
}

function createProfileReports(today) {
  const year = today.getFullYear();
  const favourites = MUNICIPALITIES.filter((m) => ['Kristiansand', 'Lindesnes', 'Arendal'].includes(m.name));
  return [
    createExampleReport(today),
    ...generateReports({ seed: 88, year, count: 7, until: today, municipalities: favourites, idPrefix: 'profil' }),
    ...generateReports({ seed: 89, year: year - 1, count: 5, until: today, municipalities: favourites, idPrefix: 'profil' }),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

module.exports = { createPublicReports, createProfileReports, SYNTHETIC_PROFILE, isoDate };
