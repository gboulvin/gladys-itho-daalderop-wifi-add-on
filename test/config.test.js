import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the host and coerces the interval', () => {
  const config = normalizeConfig({ host: ' 192.168.1.50 ', poll_frequency: '600' });
  assert.equal(config.host, '192.168.1.50');
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back to the default interval on garbage', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 60);
});
