'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanCards } = require('./index');

test('recorta, omite vacías y limita tarjetas', () => {
  assert.deepEqual(cleanCards([' a ', '', ' b ', 'c'], 2), ['a', 'b']);
});
