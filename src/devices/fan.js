// -----------------------------------------------------------------------------
// Device: the Itho ventilation unit behind the WiFi add-on.
//
// Features: speed in % (controllable), preset mode (controllable), and the
// temperature / humidity when the unit reports them.
//
// Scene triggers fired from the poll (never from a received command, so a
// scene acting on the unit cannot loop):
//   - speed_changed: the coarse level (low / medium / high) changed;
//   - connection_changed: the add-on became reachable / unreachable.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import {
  MODES,
  WIDGET_KEY,
  levelOf,
  readSensors,
  readSpeed,
  sendMode,
  sendPercent,
  speedToPercent,
} from '../itho.js';

const DEVICE_TYPE = 'ventilation';
const PLATFORM_DEVICE_ID = 'wifi-addon';
const HEARTBEAT_MS = 30 * 60 * 1000;

const logger = createLogger({ name: DEVICE_TYPE });

export const SPEED_CHANGED_TRIGGER = 'speed_changed';
export const CONNECTION_CHANGED_TRIGGER = 'connection_changed';

const FEATURE = {
  SPEED: 'speed',
  MODE: 'mode',
  TEMPERATURE: 'temperature',
  HUMIDITY: 'humidity',
};

// In-memory view of the unit, to detect transitions between two polls.
const state = { online: null, level: null, speed: null, mode: null };

export function resetState() {
  Object.assign(state, { online: null, level: null, speed: null, mode: null });
}

export const getState = () => ({ ...state });

export const fan = {
  key: DEVICE_TYPE,

  sceneTriggers: [SPEED_CHANGED_TRIGGER, CONNECTION_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  featureExternalId(gladys, name) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(name);
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Itho ventilation',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Fan speed',
          external_id: ids.feature(FEATURE.SPEED),
          category: DEVICE_FEATURE_CATEGORIES.FAN,
          type: DEVICE_FEATURE_TYPES.FAN.PERCENT,
          unit: DEVICE_FEATURE_UNITS.PERCENT,
          min: 0,
          max: 100,
          read_only: false,
          has_feedback: true,
          keep_history: true,
        },
        {
          name: 'Ventilation mode',
          external_id: ids.feature(FEATURE.MODE),
          category: DEVICE_FEATURE_CATEGORIES.FAN,
          type: DEVICE_FEATURE_TYPES.FAN.MODE,
          min: 0,
          max: MODES.length - 1,
          read_only: false,
          has_feedback: true,
          keep_history: false,
        },
        {
          name: 'Temperature',
          external_id: ids.feature(FEATURE.TEMPERATURE),
          category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
          type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.CELSIUS,
          min: -50,
          max: 100,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Humidity',
          external_id: ids.feature(FEATURE.HUMIDITY),
          category: DEVICE_FEATURE_CATEGORIES.HUMIDITY_SENSOR,
          type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.PERCENT,
          min: 0,
          max: 100,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  async onSetValue(gladys, { feature, value, config }) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    if (feature.external_id === ids.feature(FEATURE.SPEED)) {
      await sendPercent(config, value);
      state.speed = value;
      await gladys.publishState(feature.external_id, value);
    } else if (feature.external_id === ids.feature(FEATURE.MODE)) {
      await applyMode(gladys, config, MODES[value]);
    } else {
      throw new Error(`Feature ${feature.external_id} is read-only`);
    }
  },

  async onPoll(gladys, config) {
    await refresh(gladys, config);
  },

  actions: {
    // Button "Test the connection" of the Configuration screen.
    async test_connection(gladys, { config }) {
      try {
        const percent = speedToPercent(await readSpeed(config));
        return {
          en: `Connected: the unit runs at ${percent} %.`,
          fr: `Connecté : l'unité tourne à ${percent} %.`,
          de: `Verbunden: Das Gerät läuft mit ${percent} %.`,
          es: `Conectado: la unidad funciona al ${percent} %.`,
        };
      } catch (err) {
        logger.warn(`Connection test failed: ${err.message}`);
        return {
          en: 'The WiFi add-on does not answer: check the host and the network.',
          fr: "Le module WiFi ne répond pas : vérifiez l'adresse et le réseau.",
          de: 'Das WiFi-Modul antwortet nicht: Adresse und Netzwerk prüfen.',
          es: 'El módulo WiFi no responde: compruebe la dirección y la red.',
        };
      }
    },
  },
};

/** Send a preset and reflect it in Gladys. */
export async function applyMode(gladys, config, mode) {
  await sendMode(config, mode);
  state.mode = mode;
  await gladys.publishState(fan.featureExternalId(gladys, FEATURE.MODE), MODES.indexOf(mode));
}

/**
 * Read the unit, publish its states and fire the triggers on a transition.
 * Resolves the speed in percent, or `null` when the add-on is unreachable (the
 * failure is reported through the connection status and trigger, not thrown).
 */
export async function refresh(gladys, config) {
  let percent;
  try {
    percent = speedToPercent(await readSpeed(config));
  } catch (err) {
    logger.warn(`The WiFi add-on is unreachable: ${err.message}`);
    await setOnline(gladys, false);
    return null;
  }
  await setOnline(gladys, true);

  const sensors = await readSensors(config);
  const states = [
    { device_feature_external_id: fan.featureExternalId(gladys, FEATURE.SPEED), state: percent },
  ];
  for (const [name, feature] of [
    ['temperature', FEATURE.TEMPERATURE],
    ['humidity', FEATURE.HUMIDITY],
  ]) {
    if (sensors[name] !== undefined) {
      states.push({
        device_feature_external_id: fan.featureExternalId(gladys, feature),
        state: sensors[name],
      });
    }
  }
  await gladys.publishChangedStates(states, { heartbeat: HEARTBEAT_MS });

  const level = levelOf(percent);
  const levelChanged = state.level !== null && state.level !== level;
  state.speed = percent;
  state.level = level;
  if (levelChanged) {
    await gladys.publishSceneEvent(SPEED_CHANGED_TRIGGER, {
      device: fan.deviceExternalId(gladys),
      level,
      speed: percent,
    });
  }
  gladys.requestWidgetRefresh(WIDGET_KEY);
  return percent;
}

async function setOnline(gladys, online) {
  const changed = state.online !== online;
  const first = state.online === null;
  state.online = online;
  if (!changed) return;
  await gladys.setConnectionStatus(
    online,
    online
      ? undefined
      : {
          en: 'The WiFi add-on is unreachable.',
          fr: 'Le module WiFi est injoignable.',
          de: 'Das WiFi-Modul ist nicht erreichbar.',
          es: 'El módulo WiFi no es accesible.',
        },
  );
  // No event for the very first read of an online unit: nothing changed.
  if (!(first && online)) {
    await gladys.publishSceneEvent(CONNECTION_CHANGED_TRIGGER, {
      device: fan.deviceExternalId(gladys),
      state: online ? 'online' : 'offline',
    });
  }
  gladys.requestWidgetRefresh(WIDGET_KEY);
}
