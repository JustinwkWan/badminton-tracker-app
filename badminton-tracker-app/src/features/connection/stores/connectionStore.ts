import { create } from 'zustand';
import type { BLEConnectionState } from '@/types/index.ts';
import type { BLEService } from '../types/index.ts';
import { BLESimulator } from '../services/bleSimulator.ts';
import { BLEManager } from '../services/bleManager.ts';
import { SIMULATION_ENABLED } from '@/utils/constants.ts';

interface ConnectionStore extends BLEConnectionState {
  service: BLEService;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const createService = (): BLEService => {
  if (SIMULATION_ENABLED) {
    console.log('[BLE] Using simulator mode');
    return new BLESimulator();
  }
  return new BLEManager();
};

export const useConnectionStore = create<ConnectionStore>((set, get) => ({
  status: 'disconnected',
  deviceName: null,
  batteryLevel: null,
  error: null,
  service: createService(),

  connect: async () => {
    const { service } = get();
    set({ status: 'connecting', error: null });

    try {
      service.onBatteryUpdate((level) => {
        set({ batteryLevel: level });
      });

      service.onDisconnect(() => {
        set({ status: 'disconnected', deviceName: null });
      });

      await service.connect();

      set({
        status: 'connected',
        deviceName: SIMULATION_ENABLED ? 'Badminton Tracker (Sim)' : 'Badminton Tracker',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Connection failed';
      set({ status: 'error', error: message });
    }
  },

  disconnect: () => {
    const { service } = get();
    service.disconnect();
    set({
      status: 'disconnected',
      deviceName: null,
      batteryLevel: null,
      error: null,
    });
  },
}));
