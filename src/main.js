'use strict';

const { createRoot } = require('react-dom/client');
const { h } = require('./h');
const { App } = require('./App');

createRoot(document.getElementById('root')).render(h(App));
