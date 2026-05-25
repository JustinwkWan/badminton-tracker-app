import { create } from 'zustand';
import type { SwingEvent } from '@/types/index.ts';
import type { LiveSessionState, LiveStats } from '../types/index.ts';
import { createEmptyStats, updateStats } from '../utils/statsCalculator.ts';
import { useConnectionStore } from '@/features/connection/stores/connectionStore.ts';

interface SessionActions {
  startSession: () => Promise<void>;
  stopSession: () => Promise<void>;
  addSwing: (swing: SwingEvent) => void;
  reset: () => void;
}

type SessionStore = LiveSessionState & SessionActions;

const initialState: LiveSessionState = {
  isActive: false,
  startedAt: null,
  swings: [],
  stats: createEmptyStats(),
};

export const useSessionStore = create<SessionStore>((set, get) => ({
  ...initialState,

  /**
   * Starts a new recording session.
   *
   * 1. Resets any previous session data
   * 2. Subscribes to swing events from the BLE service
   * 3. Sends the "start" command to the device (or simulator)
   *
   * The BLE service's onSwingEvent callback fires every time the
   * device detects a swing. Each event flows into addSwing(),
   * which updates both the swings array and the running stats.
   */
  startSession: async (): Promise<void> => {
    const { service } = useConnectionStore.getState();

    // Reset previous session data
    set({
      ...initialState,
      isActive: true,
      startedAt: Date.now(),
    });

    // Wire up the swing event listener
    service.onSwingEvent((swing: SwingEvent) => {
      get().addSwing(swing);
    });

    // Tell the device to start detecting swings
    await service.sendCommand('start');
  },

  /**
   * Stops the current session.
   *
   * 1. Sends "stop" command to device
   * 2. Unsubscribes from swing events
   * 3. Marks session as inactive
   *
   * The swings array and stats are preserved so the UI can still
   * display the session summary. They get cleared on the next
   * startSession() call or manual reset().
   */
  stopSession: async (): Promise<void> => {
    const { service } = useConnectionStore.getState();

    await service.sendCommand('stop');
    service.offSwingEvent();

    set({ isActive: false });
  },

  /**
   * Called by the BLE event listener each time a swing arrives.
   * Appends the swing to the array and incrementally updates stats.
   */
  addSwing: (swing: SwingEvent): void => {
    set((state) => ({
      swings: [...state.swings, swing],
      stats: updateStats(state.stats, swing),
    }));
  },

  /**
   * Full reset — clears everything back to initial state.
   */
  reset: (): void => {
    const { service } = useConnectionStore.getState();
    service.offSwingEvent();
    set(initialState);
  },
}));
