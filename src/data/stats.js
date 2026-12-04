'use strict';

const { SPECIES } = require('./species');
const { COUNTIES } = require('./geography');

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

function summarizeByCounty(reports, catchFilter = {}) {
  return COUNTIES.map((county) => {
    const group = reports.filter((r) => r.countyId === county.id);
    return { key: county.id, name: county.name, reports: group, summary: summarize(group, catchFilter) };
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

module.exports = { filterReports, summarize, summarizeByCounty, summarizeByMunicipality, yearOf };
