'use strict';

// Personvern ved små tall i offentlig oversikt er IKKE avklart.
// Fag har foreslått å skjule kommuner med 4 eller færre rapporter (03.12.2026),
// men forslaget er ikke bekreftet av personvernombudet. Prototypen bruker derfor
// ingen terskel som standard, og forslaget kan bare forhåndsvises i grensesnittet.
const PRIVACY_RULE_STATUS = 'uavklart';
const PROPOSED_MIN_REPORTS_PREVIEW = 5;

module.exports = { PRIVACY_RULE_STATUS, PROPOSED_MIN_REPORTS_PREVIEW };
