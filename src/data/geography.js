'use strict';

// Illustrativt utvalg av fylker og kystkommuner for prototypen. Ikke en
// autoritativ liste: hvilke kommuner som regnes som kystkommuner, og hvordan
// endrede kommunenummer håndteres, er et åpent spørsmål for fag og arkitekt.
const COUNTIES = [
  { id: 'ostfold', name: 'Østfold', municipalities: ['Fredrikstad', 'Hvaler', 'Halden'] },
  { id: 'vestfold', name: 'Vestfold', municipalities: ['Larvik', 'Færder', 'Sandefjord'] },
  { id: 'telemark', name: 'Telemark', municipalities: ['Kragerø', 'Bamble', 'Porsgrunn'] },
  { id: 'agder', name: 'Agder', municipalities: ['Kristiansand', 'Arendal', 'Lindesnes', 'Farsund'] },
  { id: 'rogaland', name: 'Rogaland', municipalities: ['Stavanger', 'Sokndal', 'Karmøy', 'Hå'] },
  { id: 'vestland', name: 'Vestland', municipalities: ['Bergen', 'Øygarden', 'Kinn', 'Stord'] },
  { id: 'more', name: 'Møre og Romsdal', municipalities: ['Ålesund', 'Molde', 'Kristiansund', 'Aukra'] },
  { id: 'trondelag', name: 'Trøndelag', municipalities: ['Trondheim', 'Hitra', 'Frøya', 'Ørland'] },
  {
    id: 'nordland',
    name: 'Nordland',
    municipalities: [
      'Alstahaug', 'Andøy', 'Beiarn', 'Bindal', 'Bodø', 'Brønnøy', 'Bø', 'Dønna', 'Evenes', 'Fauske',
      'Flakstad', 'Gildeskål', 'Hadsel', 'Hamarøy', 'Hemnes', 'Herøy', 'Leirfjord', 'Lurøy', 'Lødingen',
      'Meløy', 'Moskenes', 'Narvik', 'Nesna', 'Rana', 'Rødøy', 'Røst', 'Saltdal', 'Sortland', 'Steigen',
      'Sømna', 'Sørfold', 'Træna', 'Vefsn', 'Vega', 'Vestvågøy', 'Vevelstad', 'Værøy', 'Vågan', 'Øksnes',
    ],
    // Oppdiktede vekter som bare styrer hvor de syntetiske rapportene havner.
    weight: 5,
    municipalityWeights: {
      Bodø: 20, Vågan: 14, Narvik: 10, Vestvågøy: 10, Rana: 8, Hadsel: 6, Sortland: 6, Andøy: 6,
      Fauske: 4, Brønnøy: 4, Alstahaug: 4, Lødingen: 3, Steigen: 3, Meløy: 4, Gildeskål: 3, Vefsn: 3, Øksnes: 3,
      Moskenes: 2, Flakstad: 2, Bø: 2, Saltdal: 2, Hamarøy: 2, Herøy: 2,
    },
  },
  { id: 'troms', name: 'Troms', municipalities: ['Tromsø', 'Harstad', 'Senja'] },
  { id: 'finnmark', name: 'Finnmark', municipalities: ['Alta', 'Hammerfest', 'Vadsø'] },
];

// Stabil, lesbar id for ruter (#/kommune/<id>).
function slugify(name) {
  return name
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/å/g, 'a')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const MUNICIPALITIES = COUNTIES.flatMap((county) =>
  county.municipalities.map((name) => ({
    id: slugify(name),
    name,
    countyId: county.id,
    countyName: county.name,
    weight: (county.municipalityWeights && county.municipalityWeights[name]) || 1,
  })),
).sort((a, b) => a.name.localeCompare(b.name, 'nb'));

function countyById(id) {
  return COUNTIES.find((c) => c.id === id);
}

function municipalityByName(name) {
  return MUNICIPALITIES.find((m) => m.name === name);
}

function municipalityById(id) {
  return MUNICIPALITIES.find((m) => m.id === id);
}

module.exports = { COUNTIES, MUNICIPALITIES, countyById, municipalityByName, municipalityById };
