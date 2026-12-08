'use strict';

const { SPECIES } = require('./species');
const { COUNTIES, MUNICIPALITIES } = require('./geography');

// Felles sammenstilling for offentlig oversikt, kommunetall etter innsending og
// fangstdagbok (MVP: samme sammenstilling, ulike utvalg).

function yearOf(report) {
  return Number(report.date.slice(0, 4));
}

function filterReports(reports, { year, countyId, municipality } = {}) {
  return reports.filter(
    (r) =>
      (!year || yearOf(r) === year) &&
      (!countyId || r.countyId === countyId) &&
      (!municipality || r.municipality === municipality),
  );
}

function matchesCatch(c, { species, outcome } = {}) {
  if (species && species !== 'alle' && c.species !== species) return false;
  if (outcome === 'avlivet' && !c.kept) return false;
  if (outcome === 'gjenutsatt' && c.kept) return false;
  return true;
}

function summarize(reports, catchFilter = {}) {
  const bySpecies = Object.fromEntries(
    SPECIES.map((s) => [s.id, { count: 0, weightKg: 0, keptCount: 0, releasedCount: 0, keptWeightKg: 0, releasedWeightKg: 0 }]),
  );
  let fishCount = 0;
  let weightKg = 0;
  let reportsWithMatch = 0;
  let latestDate = null;

  for (const report of reports) {
    let matched = false;
    for (const c of report.catches) {
      if (!matchesCatch(c, catchFilter)) continue;
      matched = true;
      fishCount += c.count;
      weightKg += c.weightKg;
      const s = bySpecies[c.species];
      if (s) {
        s.count += c.count;
        s.weightKg += c.weightKg;
        if (c.kept) {
          s.keptCount += c.count;
          s.keptWeightKg += c.weightKg;
        } else {
          s.releasedCount += c.count;
          s.releasedWeightKg += c.weightKg;
        }
      }
    }
    if (matched) {
      reportsWithMatch += 1;
      if (!latestDate || report.date > latestDate) latestDate = report.date;
    }
  }

  return { reportCount: reports.length, reportsWithMatch, latestDate, fishCount, weightKg, bySpecies };
}

// Kolonner i fylkestabellen (avklart 06.12.2026). Laks deles i vektklasser per fisk:
// < 3 kg, 3 til under 7 kg («3–6,9 kg») og ≥ 7 kg, uten hull eller overlapp.
// Vektklasser krever vekt per fisk. Laks kan ikke registreres samlet (allowGroupedCount), så hver
// laksefangst er én fisk. En samlet laksefangst avvises i stedet for å klassifiseres etter snittvekt.
function fishWeightKg(c) {
  if (c.count !== 1) {
    throw new Error(`Vektklasse krever én fisk per fangst, men fikk ${c.species} med antall ${c.count}.`);
  }
  return c.weightKg;
}
const COUNTY_COLUMNS = [
  { id: 'laks-small', label: 'Laks < 3 kg', match: (c) => c.species === 'laks' && fishWeightKg(c) < 3 },
  { id: 'laks-medium', label: 'Laks 3–6,9 kg', match: (c) => c.species === 'laks' && fishWeightKg(c) >= 3 && fishWeightKg(c) < 7 },
  { id: 'laks-large', label: 'Laks ≥ 7 kg', match: (c) => c.species === 'laks' && fishWeightKg(c) >= 7 },
  { id: 'sjoaure', label: 'Sjøørret', match: (c) => c.species === 'sjoaure' },
  { id: 'sjoroye', label: 'Sjørøye', match: (c) => c.species === 'sjoroye' },
  { id: 'regnbueorret', label: 'Regnbueørret', match: (c) => c.species === 'regnbueorret' },
  { id: 'pukkellaks', label: 'Pukkellaks', match: (c) => c.species === 'pukkellaks' },
];

function summarizeColumns(reports, catchFilter = {}, columns = COUNTY_COLUMNS) {
  const totals = Object.fromEntries(columns.map((col) => [col.id, { count: 0, weightKg: 0 }]));
  for (const report of reports) {
    for (const c of report.catches) {
      if (!matchesCatch(c, catchFilter)) continue;
      const col = columns.find((x) => x.match(c));
      if (!col) continue;
      totals[col.id].count += c.count;
      totals[col.id].weightKg += c.weightKg;
    }
  }
  return totals;
}

function summarizeByCounty(reports, catchFilter = {}) {
  return COUNTIES.map((county) => {
    const group = reports.filter((r) => r.countyId === county.id);
    return {
      key: county.id,
      name: county.name,
      reports: group,
      summary: summarize(group, catchFilter),
      columns: summarizeColumns(group, catchFilter),
    };
  });
}

// Kystkommunene i ett fylke i alfabetisk rekkefølge, med samme kolonner som fylkestabellen.
// Kommuner uten rapporter får columns: null, slik at tabellen kan vise tomme celler i stedet for 0.
function summarizeCountyMunicipalities(reports, countyId, catchFilter = {}) {
  return MUNICIPALITIES.filter((m) => m.countyId === countyId).map((m) => {
    const group = reports.filter((r) => r.municipality === m.name);
    return {
      key: m.id,
      name: m.name,
      reportCount: group.length,
      columns: group.length ? summarizeColumns(group, catchFilter) : null,
    };
  });
}

function summarizeByMunicipality(reports) {
  const map = new Map();
  for (const report of reports) {
    const entry = map.get(report.municipality) || { name: report.municipality, reportCount: 0, fishCount: 0 };
    entry.reportCount += 1;
    entry.fishCount += report.catches.reduce((sum, c) => sum + c.count, 0);
    map.set(report.municipality, entry);
  }
  return [...map.values()].sort((a, b) => b.fishCount - a.fishCount);
}

// Fangsttall: nøkkeltallene viser totaler for området i brødsmulen og valgt år, uavhengig av art og fangsttype
// (avklart 08.12.2026). Art og fangsttype filtrerer bare detaljene under filterlinjen (diagram, tabell og CSV).
function overviewFigures(reports, { year, countyId, municipality, species, outcome } = {}) {
  const selected = filterReports(reports, { year, countyId, municipality });
  return { selected, keyFigures: summarize(selected), details: summarize(selected, { species, outcome }) };
}

module.exports = { filterReports, overviewFigures, summarize, summarizeByCounty, summarizeCountyMunicipalities, summarizeByMunicipality, summarizeColumns, COUNTY_COLUMNS, yearOf };
