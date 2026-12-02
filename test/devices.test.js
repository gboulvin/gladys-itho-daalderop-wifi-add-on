import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { fan, resetState } from '../src/devices/fan.js';
import { MODES } from '../src/itho.js';
import { normalizeConfig } from '../src/config.js';
import { mockAddon } from './helpers.js';

const config = normalizeConfig({ host: '192.168.1.50' });
beforeEach(() => resetState());

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const f of device.features) {
      for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(f[column], undefined, `${f.external_id} lacks ${column}`);
      }
    }
  }
});

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('findBlueprintByDevice routes an external_id to its owner', () => {
  const gladys = createFakeGladys();
  assert.equal(findBlueprintByDevice(gladys, { external_id: fan.deviceExternalId(gladys) }), fan);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('a poll publishes speed, temperature and humidity', async (t) => {
  mockAddon(t, { speed: 255, status: { Temperature: 20, Humidity: 50 } });
  const gladys = createFakeGladys();
  await fan.onPoll(gladys, config);
  const states = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state]),
  );
  assert.equal(states[fan.featureExternalId(gladys, 'speed')], 100);
  assert.equal(states[fan.featureExternalId(gladys, 'temperature')], 20);
  assert.equal(states[fan.featureExternalId(gladys, 'humidity')], 50);
});

test('the speed feature drives the unit, the mode feature sends the preset', async (t) => {
  const addon = mockAddon(t);
  const gladys = createFakeGladys();
  const speed = { external_id: fan.featureExternalId(gladys, 'speed') };
  const mode = { external_id: fan.featureExternalId(gladys, 'mode') };
  await fan.onSetValue(gladys, { feature: speed, value: 40, config });
  await fan.onSetValue(gladys, { feature: mode, value: MODES.indexOf('away'), config });
  assert.deepEqual(
    addon.calls.map((c) => c.query),
    ['speed=102', 'command=away'],
  );
  assert.equal(gladys.fake.states.at(-1).state, MODES.indexOf('away'));
  await assert.rejects(
    fan.onSetValue(gladys, { feature: { external_id: 'x' }, value: 1, config }),
    /read-only/,
  );
});

test('speed_changed fires on a level change only, not on the first read', async (t) => {
  const addon = mockAddon(t, { speed: 20 });
  const gladys = createFakeGladys();
  await fan.onPoll(gladys, config);
  await fan.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
  addon.speed = 255;
  await fan.onPoll(gladys, config);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, 'speed_changed');
  assert.equal(event.data.level, 'high');
  assert.equal(event.data.speed, 100);
});

test('connection_changed fires when the add-on goes offline, then back online', async (t) => {
  const addon = mockAddon(t);
  const gladys = createFakeGladys();
  await fan.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first online read: nothing changed');
  addon.fail = true;
  assert.equal(await fan.onPoll(gladys, config), undefined, 'a failed read does not throw');
  addon.fail = false;
  await fan.onPoll(gladys, config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.data.state),
    ['offline', 'online'],
  );
  assert.equal(gladys.fake.connectionStatuses.map((s) => s.connected).join(), 'true,false,true');
});

test('an unreachable add-on at startup is reported once, as offline', async (t) => {
  mockAddon(t, { fail: true });
  const gladys = createFakeGladys();
  await fan.onPoll(gladys, config);
  await fan.onPoll(gladys, config);
  assert.equal(gladys.fake.connectionStatuses.length, 1);
  assert.equal(gladys.fake.connectionStatus.connected, false);
});

test('the test_connection action answers in every language', async (t) => {
  const addon = mockAddon(t);
  const gladys = createFakeGladys();
  let message = await fan.actions.test_connection(gladys, { config });
  assert.match(message.en, /Connected/);
  addon.fail = true;
  message = await fan.actions.test_connection(gladys, { config });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
});

test('the poller reads at the interval of the config', async (t) => {
  mockAddon(t);
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const device = { external_id: fan.deviceExternalId(gladys) };
  const poll = createPoller();
  const slow = normalizeConfig({ host: 'x', poll_frequency: 300 });
  assert.equal(await poll(gladys, device, slow), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, slow), false);
  t.mock.timers.tick(240_000);
  assert.equal(await poll(gladys, device, slow), true);
  assert.equal(await poll(gladys, { external_id: 'other' }, slow), false);
});
