import { useState, useEffect } from 'react';
import { useSessionStore } from '../stores/sessionStore.ts';

/**
 * Returns the elapsed session time in milliseconds, updating every second.
 *
 * This uses a local `useState` + `setInterval` rather than storing
 * elapsed time in the Zustand store, because:
 *
 * 1. The timer ticks every second — writing to the store that
 *    frequently would cause every subscribed component to re-render,
 *    not just the timer display.
 * 2. Elapsed time is derived data (Date.now() - startedAt), not
 *    primary state. Only the component showing the clock needs it.
 *
 * Returns 0 when no session is active.
 */
export function useSessionTimer(): number {
  const isActive = useSessionStore((s) => s.isActive);
  const startedAt = useSessionStore((s) => s.startedAt);
  const [elapsed, setElapsed] = useState<number>(0);

  useEffect(() => {
    if (!isActive || startedAt === null) {
      setElapsed(0);
      return;
    }

    // Set initial value immediately (don't wait 1s for first tick)
    setElapsed(Date.now() - startedAt);

    const intervalId = setInterval(() => {
      setElapsed(Date.now() - startedAt);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isActive, startedAt]);

  return elapsed;
}
