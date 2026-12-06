'use strict';

const { parseDecimal } = require('../format');

// Lengde registreres bare for enkeltfisk (avklart 06.12.2026). Et lengdefelt som ble fylt ut
// før fangsten ble endret til samlet registrering, blir derfor ikke med som gruppelengde.
function catchLengthCm(c) {
  if (c.grouped || !String(c.length || '').trim()) return undefined;
  return parseDecimal(c.length);
}

module.exports = { catchLengthCm };
