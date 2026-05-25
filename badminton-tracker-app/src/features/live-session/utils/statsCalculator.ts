import type { SwingEvent } from '@/types/index.ts';
import type { LiveStats } from '../types/index.ts';

/**
 * Returns a fresh zeroed-out stats object.
 * Used when starting a new session.
 */
export function createEmptyStats(): LiveStats {
  return {
    shotCount: 0,
    avgSpeed: 0,
    maxSpeed: 0,
    lastSpeed: null,
    avgAngle: 0,
  };
}

/**
 * Incrementally updates stats with a new swing event.
 *
 * Instead of re-computing averages from the full swings array
 * (which would be O(n) on every event), we use the running
 * average formula:
 *
 *   newAvg = oldAvg + (newValue - oldAvg) / newCount
 *
 * This is O(1) per swing — important when swings arrive every 1-3s
 * and sessions can have hundreds of swings.
 */
export function updateStats(prev: LiveStats, swing: SwingEvent): LiveStats {
  const newCount = prev.shotCount + 1;

  return {
    shotCount: newCount,
    avgSpeed: prev.avgSpeed + (swing.speed - prev.avgSpeed) / newCount,
    maxSpeed: Math.max(prev.maxSpeed, swing.speed),
    lastSpeed: swing.speed,
    avgAngle: prev.avgAngle + (swing.angle - prev.avgAngle) / newCount,
  };
}
