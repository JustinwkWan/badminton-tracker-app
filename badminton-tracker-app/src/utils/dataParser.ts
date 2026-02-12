import type { SwingEvent } from '@/types/index.ts';
import { generateId } from './formatters.ts';

/**
 * Parses a BLE swing event notification into a SwingEvent.
 *
 * Expected binary format (little-endian):
 *   [0-3]   uint32  timestamp (ms)
 *   [4-7]   float32 speed (g-force)
 *   [8-11]  float32 angle (degrees)
 *   [12-13] uint16  shot number
 */
export function parseSwingEvent(data: DataView): SwingEvent {
  return {
    id: generateId(),
    timestamp: data.getUint32(0, true),
    speed: data.getFloat32(4, true),
    angle: data.getFloat32(8, true),
    shotNumber: data.getUint16(12, true),
  };
}

/**
 * Parses battery level characteristic (single byte, 0-100).
 */
export function parseBatteryLevel(data: DataView): number {
  return data.getUint8(0);
}

/**
 * Encodes a session command to send to the device.
 */
export function encodeCommand(command: 'start' | 'stop' | 'calibrate'): Uint8Array {
  const commandMap = { start: 0x01, stop: 0x02, calibrate: 0x03 } as const;
  return new Uint8Array([commandMap[command]]);
}
