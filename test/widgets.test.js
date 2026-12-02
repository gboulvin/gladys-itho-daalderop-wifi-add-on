import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { fan, resetState } from '../src/devices/fan.js';
import { WIDGETS, refreshWidgets } from '../src/widgets.js';
import { WIDGET_KEY } from '../src/itho.js';
import { normalizeConfig } from '../src/config.js';
import { mockAddon } from './helpers.js';

const config = normalizeConfig({ host: '192.168.1.50' });
const widget = WIDGETS[WIDGET_KEY];
beforeEach(() => resetState());

test('the content is valid, before and after a read, online or not', async (t) => {
  const addon = mockAddon(t);
  const gladys = createFakeGladys();
  assert.deepEqual(validateWidgetContent(await widget.get(gladys, { config })), []);
  await fan.onPoll(gladys, config);
  assert.deepEqual(validateWidgetContent(await widget.get(gladys, { config })), []);
  addon.fail = true;
  await fan.onPoll(gladys, config);
  const content = await widget.get(gladys, { config });
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].color, 'danger');
});

test('the live gauge references a published feature', async () => {
  const gladys = createFakeGladys();
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const gauge = (await widget.get(gladys, { config })).components.find((c) => c.device_feature);
  assert.ok(ids.has(gauge.device_feature));
});

test('every preset button is handled and answers a short toast', async (t) => {
  const addon = mockAddon(t);
  const gladys = createFakeGladys();
  const buttons = (await widget.get(gladys, { config })).components.filter(
    (c) => c.type === 'button',
  );
  assert.ok(buttons.length >= 4);
  for (const { action } of buttons) {
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: action.params,
      config,
    });
    assert.ok(message.en && message.en.length <= 200);
  }
  assert.equal(addon.calls.length, buttons.length);
});

test('an unknown action or mode fails, so the user sees the error', async () => {
  const gladys = createFakeGladys();
  await assert.rejects(
    widget.action(gladys, { actionKey: 'x', params: {}, config }),
    /Unknown widget action/,
  );
  await assert.rejects(
    widget.action(gladys, { actionKey: 'mode_x', params: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
