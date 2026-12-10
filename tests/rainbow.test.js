import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countRainbow } from '../js/engine/rainbow.js';

const ok = () => Promise.resolve({});

test('counts a rainbow on garabatia.com', () => {
  const calls = [];
  const sent = countRainbow({ hostname: 'garabatia.com' }, (url, opts) => { calls.push([url, opts.method]); return ok(); });
  assert.equal(sent, true);
  assert.deepEqual(calls, [['https://api.garabatia.com/arcoiris', 'POST']]);
});

test('never counts from other hosts', () => {
  for (const hostname of ['localhost', '127.0.0.1', 'serbenda.github.io', 'garabatos.bendi.dev']) {
    let called = false;
    assert.equal(countRainbow({ hostname }, () => { called = true; return ok(); }), false);
    assert.equal(called, false);
  }
});

test('a failing network does not break the game', () => {
  assert.equal(countRainbow({ hostname: 'garabatia.com' }, () => Promise.reject(new Error('offline'))), true);
  assert.equal(countRainbow({ hostname: 'garabatia.com' }, () => { throw new Error('blocked'); }), true);
});
