import type { SwingEvent } from '@/types/index.ts';

/**
 * Running statistics that update with each incoming swing.
 * Computed incrementally — we don't re-scan the entire swings array
 * every time a new event arrives.
 */
export interface LiveStats {
  shotCount: number;
  avgSpeed: number;
  maxSpeed: number;
  lastSpeed: number | null;
  avgAngle: number;
}

/**
 * The full state shape for an active session.
 * `swings` holds every event received since "Start" was pressed.
 * `startedAt` is wall-clock time (Date.now()) so we can compute
 * elapsed duration independent of the device's internal timestamp.
 */
export interface LiveSessionState {
  isActive: boolean;
  startedAt: number | null;
  swings: SwingEvent[];
  stats: LiveStats;
}
