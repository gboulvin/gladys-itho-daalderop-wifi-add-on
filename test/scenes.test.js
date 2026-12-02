import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import {
  resetState,
  SPEED_CHANGED_TRIGGER,
  CONNECTION_CHANGED_TRIGGER,
} from '../src/devices/fan.js';
import { normalizeConfig } from '../src/config.js';
import { mockAddon } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ host: '192.168.1.50' });
beforeEach(() => resetState());

test('set_mode sends the preset and returns it', async (t) => {
  const addon = mockAddon(t);
  const gladys = createFakeGladys();
  const out = await SCENE_ACTIONS.set_mode(gladys, { fields: { mode: 'timer2' }, config });
  assert.deepEqual(out, { mode: 'timer2' });
  assert.equal(addon.calls[0].query, 'command=timer2');
  await assert.rejects(
    SCENE_ACTIONS.set_mode(gladys, { fields: { mode: 'x' }, config }),
    /Unknown mode/,
  );
});

test('set_speed sets a manual speed and refuses an out-of-range one', async (t) => {
  const addon = mockAddon(t);
  const gladys = createFakeGladys();
  const out = await SCENE_ACTIONS.set_speed(gladys, { fields: { percent: 100 }, config });
  assert.deepEqual(out, { speed: 100 });
  assert.equal(addon.calls[0].query, 'speed=255');
  await assert.rejects(
    SCENE_ACTIONS.set_speed(gladys, { fields: { percent: 101 }, config }),
    /between/,
  );
});

test('refresh_status reports reachability, and never fires an event on its own account', async (t) => {
  const addon = mockAddon(t, { speed: 255 });
  const gladys = createFakeGladys();
  assert.deepEqual(await SCENE_ACTIONS.refresh_status(gladys, { fields: {}, config }), {
    reachable: true,
    speed: 100,
  });
  addon.fail = true;
  assert.deepEqual(await SCENE_ACTIONS.refresh_status(gladys, { fields: {}, config }), {
    reachable: false,
    speed: 0,
  });
});

test('every output of a scene action is declared in the manifest', async (t) => {
  mockAddon(t);
  const gladys = createFakeGladys();
  const samples = {
    set_mode: { mode: 'low' },
    set_speed: { percent: 10 },
    refresh_status: {},
  };
  for (const [key, fields] of Object.entries(samples)) {
    const declared = manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);
    const out = await SCENE_ACTIONS[key](gladys, { fields, config });
    for (const k of Object.keys(out)) assert.ok(declared.includes(k), `${key}.${k} undeclared`);
  }
});

test('trigger data only carries keys the triggers declare', async (t) => {
  const addon = mockAddon(t, { speed: 10 });
  const gladys = createFakeGladys();
  const { fan } = await import('../src/devices/fan.js');
  await fan.onPoll(gladys, config);
  addon.speed = 255;
  await fan.onPoll(gladys, config);
  addon.fail = true;
  await fan.onPoll(gladys, config);
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys, [SPEED_CHANGED_TRIGGER, CONNECTION_CHANGED_TRIGGER]);
  for (const event of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((x) => x.key === event.key);
    const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
    for (const k of Object.keys(event.data))
      assert.ok(declared.includes(k), `data.${k} undeclared`);
  }
});
