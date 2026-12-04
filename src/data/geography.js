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
  { id: 'nordland', name: 'Nordland', municipalities: ['Bodø', 'Vefsn', 'Vågan', 'Rana'] },
  { id: 'troms', name: 'Troms', municipalities: ['Tromsø', 'Harstad', 'Senja'] },
  { id: 'finnmark', name: 'Finnmark', municipalities: ['Alta', 'Hammerfest', 'Vadsø'] },
];

const MUNICIPALITIES = COUNTIES.flatMap((county) =>
  county.municipalities.map((name) => ({ name, countyId: county.id, countyName: county.name })),
).sort((a, b) => a.name.localeCompare(b.name, 'nb'));

function countyById(id) {
  return COUNTIES.find((c) => c.id === id);
}

function municipalityByName(name) {
  return MUNICIPALITIES.find((m) => m.name === name);
}

module.exports = { COUNTIES, MUNICIPALITIES, countyById, municipalityByName };
