export const APP_NAME = 'Badminton Tracker';

export const SIMULATION_ENABLED =
  import.meta.env.VITE_SIMULATION_MODE === 'true' ||
  import.meta.env.DEV;

export const SWING_THRESHOLDS = {
  MIN_SPEED_G: 3,
  MAX_SPEED_G: 30,
  MIN_ANGLE_DEG: 10,
  MAX_ANGLE_DEG: 180,
} as const;

export const SESSION_DEFAULTS = {
  AUTO_SAVE: true,
  UNIT: 'gforce' as const,
} as const;
