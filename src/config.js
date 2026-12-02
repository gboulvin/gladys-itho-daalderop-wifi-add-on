// The configuration is filled in by the user in Gladys from the manifest
// `config_schema`. This module provides the defaults and normalizes what the
// SDK delivers, so the rest of the code never deals with `undefined`.

// MUST stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  host: '',
  username: '',
  password: '',
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const poll = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    host: String(raw.host ?? '').trim(),
    username: String(raw.username ?? '').trim(),
    password: String(raw.password ?? ''),
    poll_frequency: Number.isFinite(poll) ? poll : DEFAULT_CONFIG.poll_frequency,
  };
}
