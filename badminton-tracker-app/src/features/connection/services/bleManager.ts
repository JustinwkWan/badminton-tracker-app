import type { SwingEvent, SessionCommand } from '@/types/index.ts';
import { BLE_CONFIG } from '@/types/index.ts';
import { parseSwingEvent, parseBatteryLevel, encodeCommand } from '@/utils/dataParser.ts';
import type { BLEService } from '../types/index.ts';

export class BLEManager implements BLEService {
  private device: BluetoothDevice | null = null;
  private server: BluetoothRemoteGATTServer | null = null;
  private swingCallback: ((event: SwingEvent) => void) | null = null;
  private batteryCallback: ((level: number) => void) | null = null;
  private disconnectCallback: (() => void) | null = null;
  private controlCharacteristic: BluetoothRemoteGATTCharacteristic | null = null;

  async connect(): Promise<void> {
    if (!navigator.bluetooth) {
      throw new Error('WebBluetooth is not supported in this browser. Please use Chrome, Edge, or Opera.');
    }

    this.device = await navigator.bluetooth.requestDevice({
      filters: [{ services: [BLE_CONFIG.SERVICE_UUID] }],
      optionalServices: [BLE_CONFIG.BATTERY_UUID],
    });

    this.device.addEventListener('gattserverdisconnected', () => {
      this.disconnectCallback?.();
    });

    this.server = await this.device.gatt!.connect();

    // Set up swing event notifications
    const mainService = await this.server.getPrimaryService(BLE_CONFIG.SERVICE_UUID);

    const swingChar = await mainService.getCharacteristic(BLE_CONFIG.SWING_EVENT_UUID);
    swingChar.addEventListener('characteristicvaluechanged', (event: Event) => {
      const target = event.target as BluetoothRemoteGATTCharacteristic;
      if (target.value && this.swingCallback) {
        this.swingCallback(parseSwingEvent(target.value));
      }
    });
    await swingChar.startNotifications();

    // Set up control characteristic
    this.controlCharacteristic = await mainService.getCharacteristic(BLE_CONFIG.CONTROL_UUID);

    // Set up battery notifications
    try {
      const batteryService = await this.server.getPrimaryService(BLE_CONFIG.BATTERY_UUID);
      const batteryChar = await batteryService.getCharacteristic(BLE_CONFIG.BATTERY_LEVEL_UUID);
      batteryChar.addEventListener('characteristicvaluechanged', (event: Event) => {
        const target = event.target as BluetoothRemoteGATTCharacteristic;
        if (target.value && this.batteryCallback) {
          this.batteryCallback(parseBatteryLevel(target.value));
        }
      });
      await batteryChar.startNotifications();

      // Read initial battery level
      const batteryValue = await batteryChar.readValue();
      this.batteryCallback?.(parseBatteryLevel(batteryValue));
    } catch {
      console.warn('Battery service not available');
    }
  }

  disconnect(): void {
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.server = null;
    this.controlCharacteristic = null;
  }

  onSwingEvent(callback: (event: SwingEvent) => void): void {
    this.swingCallback = callback;
  }

  offSwingEvent(): void {
    this.swingCallback = null;
  }

  onBatteryUpdate(callback: (level: number) => void): void {
    this.batteryCallback = callback;
  }

  onDisconnect(callback: () => void): void {
    this.disconnectCallback = callback;
  }

  async sendCommand(command: SessionCommand): Promise<void> {
    if (!this.controlCharacteristic) {
      throw new Error('Not connected to device');
    }
    const data = encodeCommand(command);
    await this.controlCharacteristic.writeValue(new DataView(data.buffer as ArrayBuffer));
  }

  isConnected(): boolean {
    return this.device?.gatt?.connected ?? false;
  }
}
