// Dashboard widget: the unit at a glance (live speed, connection, presets).
// The content is declarative, rendered by the core (theme, dark mode, i18n).

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { applyMode, fan, getState } from './devices/fan.js';
import { MODES, WIDGET_KEY } from './itho.js';

const logger = createLogger({ name: 'widgets' });

// Presets offered as buttons. Each button has its own action key
// (`mode_<preset>`): the core refuses two buttons sharing a key.
const MODE_ACTION_PREFIX = 'mode_';

const PRESET_BUTTONS = [
  { mode: 'auto', label: { en: 'Auto', fr: 'Auto', de: 'Auto', es: 'Auto' }, style: 'secondary' },
  { mode: 'low', label: { en: 'Low', fr: 'Bas', de: 'Niedrig', es: 'Baja' }, style: 'secondary' },
  {
    mode: 'medium',
    label: { en: 'Medium', fr: 'Moyen', de: 'Mittel', es: 'Media' },
    style: 'secondary',
  },
  { mode: 'high', label: { en: 'High', fr: 'Haut', de: 'Hoch', es: 'Alta' }, style: 'primary' },
];

const CONNECTION = {
  online: { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' },
  offline: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'Inaccesible' },
  unknown: { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' },
};

export const WIDGETS = {
  [WIDGET_KEY]: {
    async get(gladys) {
      const { online } = getState();
      const status = online === null ? 'unknown' : online ? 'online' : 'offline';
      const color = { online: WIDGET_COLORS.SUCCESS, offline: WIDGET_COLORS.DANGER }[status];
      return {
        // Refreshed by a nudge after every poll; the TTL is a safety net.
        ttl_seconds: 300,
        components: [
          {
            type: 'gauge',
            label: { en: 'Fan speed', fr: 'Vitesse', de: 'Lüfterstufe', es: 'Velocidad' },
            min: 0,
            max: 100,
            unit: '%',
            device_feature: fan.featureExternalId(gladys, 'speed'),
          },
          {
            type: 'status',
            items: [
              {
                label: { en: 'Connection', fr: 'Connexion', de: 'Verbindung', es: 'Conexión' },
                icon: 'wifi',
                value: CONNECTION[status],
                color: color ?? WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          ...PRESET_BUTTONS.map(({ mode, label, style }) => ({
            type: 'button',
            label,
            style,
            action: { key: `${MODE_ACTION_PREFIX}${mode}` },
          })),
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      const mode = actionKey.startsWith(MODE_ACTION_PREFIX)
        ? actionKey.slice(MODE_ACTION_PREFIX.length)
        : null;
      logger.info(`onWidgetAction <- ${WIDGET_KEY}.${actionKey}`);
      if (MODES.includes(mode)) {
        await applyMode(gladys, config, mode);
        return {
          en: `Mode: ${mode}`,
          fr: `Mode : ${mode}`,
          de: `Modus: ${mode}`,
          es: `Modo: ${mode}`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
