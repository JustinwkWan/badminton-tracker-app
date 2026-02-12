export interface BLEConnectionState {
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  deviceName: string | null;
  batteryLevel: number | null;
  error: string | null;
}

export type SessionCommand = 'start' | 'stop' | 'calibrate';

export const BLE_CONFIG = {
  SERVICE_UUID: '12345678-1234-1234-1234-123456789abc',
  SWING_EVENT_UUID: '12345678-1234-1234-1234-123456789ab1',
  SESSION_STATS_UUID: '12345678-1234-1234-1234-123456789ab2',
  BATTERY_UUID: '0000180f-0000-1000-8000-00805f9b34fb',
  BATTERY_LEVEL_UUID: '00002a19-0000-1000-8000-00805f9b34fb',
  CONTROL_UUID: '12345678-1234-1234-1234-123456789ab4',
} as const;
