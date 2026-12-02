// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions`, handled here by key, registered in index.js.
// Fields arrive resolved and validated; throwing fails this action only.
// Never fire a scene event from here: a scene bound to it would loop.

import { createLogger } from '@gladysassistant/integration-sdk';
import { applyMode, refresh } from './devices/fan.js';
import { sendPercent } from './itho.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async set_mode(gladys, { fields, config }) {
    logger.info(`Scene action set_mode <- ${fields.mode}`);
    await applyMode(gladys, config, fields.mode);
    return { mode: fields.mode };
  },

  async set_speed(gladys, { fields, config }) {
    const percent = Number(fields.percent);
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new Error('The speed must be between 0 and 100 %.');
    }
    logger.info(`Scene action set_speed <- ${percent}`);
    await sendPercent(config, percent);
    await refresh(gladys, config);
    return { speed: percent };
  },

  async refresh_status(gladys, { config }) {
    const speed = await refresh(gladys, config);
    return { reachable: speed !== null, speed: speed ?? 0 };
  },
};
