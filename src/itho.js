// -----------------------------------------------------------------------------
// Local client of the Itho Daalderop WiFi add-on (HTTP API "api.html").
//
//   GET /api.html?get=currentspeed   -> the current speed, 0-255
//   GET /api.html?get=ithostatus     -> JSON status of the unit (keys vary
//                                       with the unit model)
//   GET /api.html?command=<name>     -> a preset (low, medium, high, timer1...)
//   GET /api.html?speed=<0-255>      -> a manual speed
//
// Everything stays on the home network: there is no cloud.
// -----------------------------------------------------------------------------

// Preset commands, in the order of the `mode` feature values (0 = auto...).
export const MODES = [
  'auto',
  'low',
  'medium',
  'high',
  'timer1',
  'timer2',
  'timer3',
  'away',
  'cook30',
  'cook60',
];

// Key of the dashboard widget declared in the manifest.
export const WIDGET_KEY = 'ventilation_status';

export const MAX_SPEED = 255;
const TIMEOUT_MS = 5000;

export const speedToPercent = (speed) => Math.round((Math.min(speed, MAX_SPEED) / MAX_SPEED) * 100);
export const percentToSpeed = (percent) =>
  Math.round((Math.min(Math.max(percent, 0), 100) / 100) * MAX_SPEED);

/** Coarse level of a percentage, the filter of the `speed_changed` trigger. */
export function levelOf(percent) {
  if (percent < 34) return 'low';
  if (percent < 67) return 'medium';
  return 'high';
}

/** Base URL of the add-on from the host the user typed (IP or name). */
export function baseUrl(config) {
  const host = config.host
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .trim();
  if (!host) {
    throw new Error('The host of the WiFi add-on is not configured.');
  }
  return `http://${host}`;
}

async function request(config, query) {
  const headers = {};
  if (config.username) {
    const token = Buffer.from(`${config.username}:${config.password}`).toString('base64');
    headers.Authorization = `Basic ${token}`;
  }
  const response = await fetch(`${baseUrl(config)}/api.html?${query}`, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`The WiFi add-on answered HTTP ${response.status}.`);
  }
  return response.text();
}

/** Current speed of the unit, 0-255. */
export async function readSpeed(config) {
  const text = await request(config, 'get=currentspeed');
  const match = text.match(/-?\d+(\.\d+)?/);
  if (!match) {
    throw new Error('Unexpected answer to currentspeed.');
  }
  return Number(match[0]);
}

/**
 * Temperature and humidity when the unit reports them. The status keys depend
 * on the model ("Air temp (°C)", "Hum (%)"...), hence the loose matching.
 * Best effort: a unit without sensors, or an unreadable answer, gives `{}`.
 */
export async function readSensors(config) {
  try {
    const status = JSON.parse(await request(config, 'get=ithostatus'));
    const found = {};
    for (const [key, value] of Object.entries(status)) {
      if (typeof value !== 'number') continue;
      if (/hum/i.test(key) && found.humidity === undefined) found.humidity = value;
      else if (/temp/i.test(key) && found.temperature === undefined) found.temperature = value;
    }
    return found;
  } catch {
    return {};
  }
}

/** Send a preset (one of MODES). */
export async function sendMode(config, mode) {
  if (!MODES.includes(mode)) {
    throw new Error(`Unknown mode: ${mode}`);
  }
  await request(config, `command=${mode}`);
}

/** Set a manual speed in percent. */
export async function sendPercent(config, percent) {
  await request(config, `speed=${percentToSpeed(percent)}`);
}
