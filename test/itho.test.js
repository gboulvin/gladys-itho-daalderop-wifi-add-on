import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  baseUrl,
  levelOf,
  percentToSpeed,
  readSensors,
  readSpeed,
  sendMode,
  sendPercent,
  speedToPercent,
} from '../src/itho.js';
import { normalizeConfig } from '../src/config.js';
import { mockAddon } from './helpers.js';

const config = normalizeConfig({ host: 'http://192.168.1.50/' });

test('speed and percent convert both ways', () => {
  assert.equal(speedToPercent(255), 100);
  assert.equal(speedToPercent(0), 0);
  assert.equal(percentToSpeed(50), 128);
  assert.equal(percentToSpeed(150), 255);
});

test('levelOf buckets a percentage', () => {
  assert.deepEqual([10, 50, 90].map(levelOf), ['low', 'medium', 'high']);
});

test('baseUrl accepts a bare host or a pasted URL, and refuses an empty one', () => {
  assert.equal(baseUrl(config), 'http://192.168.1.50');
  assert.equal(baseUrl(normalizeConfig({ host: 'itho.local' })), 'http://itho.local');
  assert.throws(() => baseUrl(normalizeConfig()), /not configured/);
});

test('readSpeed parses the answer of the add-on', async (t) => {
  mockAddon(t, { speed: 200 });
  assert.equal(await readSpeed(config), 200);
});

test('readSpeed fails on an unreachable add-on and on an HTTP error', async (t) => {
  const addon = mockAddon(t, { fail: true });
  await assert.rejects(readSpeed(config), /ECONNREFUSED/);
  addon.fail = false;
  t.mock.method(globalThis, 'fetch', async () => new Response('no', { status: 401 }));
  await assert.rejects(readSpeed(config), /HTTP 401/);
});

test('basic auth is sent only when a username is set', async (t) => {
  const addon = mockAddon(t);
  await readSpeed(config);
  assert.equal(addon.calls[0].headers.Authorization, undefined);
  await readSpeed(normalizeConfig({ host: 'x', username: 'a', password: 'b' }));
  assert.equal(
    addon.calls[1].headers.Authorization,
    `Basic ${Buffer.from('a:b').toString('base64')}`,
  );
});

test('readSensors finds temperature and humidity, and tolerates their absence', async (t) => {
  const addon = mockAddon(t, { status: { 'Air temp (°C)': 21.5, 'Hum (%)': 48, Other: 'x' } });
  assert.deepEqual(await readSensors(config), { temperature: 21.5, humidity: 48 });
  addon.status = {};
  assert.deepEqual(await readSensors(config), {});
  addon.fail = true;
  assert.deepEqual(await readSensors(config), {});
});

test('commands hit the right endpoints and unknown modes are refused', async (t) => {
  const addon = mockAddon(t);
  await sendMode(config, 'cook30');
  await sendPercent(config, 100);
  assert.deepEqual(
    addon.calls.map((c) => c.query),
    ['command=cook30', 'speed=255'],
  );
  await assert.rejects(sendMode(config, 'turbo'), /Unknown mode/);
});
