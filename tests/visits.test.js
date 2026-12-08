import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isLocalHost,
  formatVisits,
  parseAbacusValue,
  initVisitCounter,
  COUNTER_NAMESPACE,
  COUNTER_KEY,
} from '../js/visits.js';

function makeElement() {
  const classes = new Set(['hidden']);
  return {
    textContent: '',
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
    },
  };
}

function makeStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

function makeFetch(response = { value: 41 }) {
  const calls = [];
  const fetchFn = async (url) => {
    calls.push(url);
    return { ok: true, json: async () => ({ ...response }) };
  };
  return { calls, fetchFn };
}

const baseOptions = (fetchFn) => ({
  hostname: 'estimprog-del.github.io',
  protocol: 'https:',
  storage: makeStorage(),
  fetchFn,
  element: makeElement(),
  valueElement: makeElement(),
});

test('detecta hosts locales donde no se deben sumar visitas', () => {
  assert.equal(isLocalHost('localhost'), true);
  assert.equal(isLocalHost('127.0.0.1'), true);
  assert.equal(isLocalHost('::1'), true);
  assert.equal(isLocalHost('popp.local'), true);
  assert.equal(isLocalHost('estimprog-del.github.io'), false);
});

test('parsea respuestas válidas de Abacus y descarta las inválidas', () => {
  assert.equal(parseAbacusValue({ value: 7 }), 7);
  assert.equal(parseAbacusValue('{"value": 12}'), 12);
  assert.equal(parseAbacusValue({ value: -1 }), null);
  assert.equal(parseAbacusValue({ error: 'Key not found' }), null);
  assert.equal(parseAbacusValue('no es json'), null);
});

test('formatea el total de visitas', () => {
  assert.equal(formatVisits(1234), (1234).toLocaleString('es-ES'));
  assert.equal(formatVisits(-5), '0');
});

test('suma una sola visita por sesión y muestra el total', async () => {
  const { calls, fetchFn } = makeFetch({ value: 41 });
  const options = baseOptions(fetchFn);

  const first = await initVisitCounter(options);
  assert.equal(first, 41);
  assert.equal(options.valueElement.textContent, formatVisits(41));
  assert.equal(options.element.classList.contains('hidden'), false);
  assert.equal(
    calls[0],
    `https://abacus.jasoncameron.dev/hit/${COUNTER_NAMESPACE}/${COUNTER_KEY}`,
  );

  const second = await initVisitCounter(options);
  assert.equal(second, 41);
  assert.match(calls[1], /\/get\//);
});

test('en localhost solo consulta el total, nunca lo incrementa', async () => {
  const { calls, fetchFn } = makeFetch({ value: 9 });
  await initVisitCounter({ ...baseOptions(fetchFn), hostname: 'localhost' });
  assert.match(calls[0], /\/get\//);
  assert.doesNotMatch(calls[0], /\/hit\//);
});

test('si Abacus falla, el contador queda oculto sin romper el juego', async () => {
  const options = baseOptions(async () => { throw new Error('offline'); });
  const value = await initVisitCounter(options);
  assert.equal(value, null);
  assert.equal(options.element.classList.contains('hidden'), true);
});

test('una respuesta 404 mantiene el contador oculto', async () => {
  const options = baseOptions(async () => ({ ok: false, status: 404, json: async () => ({}) }));
  const value = await initVisitCounter(options);
  assert.equal(value, null);
  assert.equal(options.element.classList.contains('hidden'), true);
});

test('no hace peticiones desde file://', async () => {
  const { calls, fetchFn } = makeFetch();
  const value = await initVisitCounter({ ...baseOptions(fetchFn), protocol: 'file:' });
  assert.equal(value, null);
  assert.equal(calls.length, 0);
});
