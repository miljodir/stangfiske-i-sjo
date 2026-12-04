'use strict';

// Repoet har ingen JSX-transform, så komponentene bruker React.createElement via h().
const React = require('react');

module.exports = { h: React.createElement, Fragment: React.Fragment, React };
