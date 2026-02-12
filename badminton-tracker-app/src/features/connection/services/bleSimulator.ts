import type { SwingEvent, SessionCommand } from '@/types/index.ts';
import { generateId } from '@/utils/formatters.ts';
import type { BLEService } from '../types/index.ts';

export class BLESimulator implements BLEService {
  private swingCallback: ((event: SwingEvent) => void) | null = null;
  private batteryCallback: ((level: number) => void) | null = null;
  private disconnectCallback: (() => void) | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private batteryIntervalId: ReturnType<typeof setInterval> | null = null;
  private connected = false;
  private shotCounter = 0;
  private sessionStartTime = 0;
  private isSessionActive = false;

  async connect(): Promise<void> {
    // Simulate connection delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    this.connected = true;

    // Simulate battery updates every 30s
    this.batteryIntervalId = setInterval(() => {
      const battery = Math.max(10, 100 - Math.floor(Math.random() * 20));
      this.batteryCallback?.(battery);
    }, 30000);

    // Send initial battery level
    this.batteryCallback?.(87);
  }

  disconnect(): void {
    this.stopSimulation();
    this.connected = false;
    if (this.batteryIntervalId) {
      clearInterval(this.batteryIntervalId);
      this.batteryIntervalId = null;
    }
    this.disconnectCallback?.();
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
    if (!this.connected) {
      throw new Error('Not connected');
    }

    switch (command) {
      case 'start':
        this.startSimulation();
        break;
      case 'stop':
        this.stopSimulation();
        break;
      case 'calibrate':
        console.log('[Simulator] Calibration triggered');
        break;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  private startSimulation(): void {
    this.shotCounter = 0;
    this.sessionStartTime = Date.now();
    this.isSessionActive = true;
    this.scheduleNextSwing();
  }

  private stopSimulation(): void {
    this.isSessionActive = false;
    if (this.intervalId) {
      clearTimeout(this.intervalId);
      this.intervalId = null;
    }
  }

  private scheduleNextSwing(): void {
    if (!this.isSessionActive) return;

    // Random interval between 1-3 seconds
    const delay = 1000 + Math.random() * 2000;

    this.intervalId = setTimeout(() => {
      if (!this.isSessionActive) return;

      this.shotCounter++;

      const swing: SwingEvent = {
        id: generateId(),
        timestamp: Date.now() - this.sessionStartTime,
        speed: this.generateRealisticSpeed(),
        angle: this.generateRealisticAngle(),
        shotNumber: this.shotCounter,
      };

      this.swingCallback?.(swing);
      this.scheduleNextSwing();
    }, delay);
  }

  private generateRealisticSpeed(): number {
    // Mix of shot types: drives (5-10g), clears (10-15g), smashes (15-25g)
    const shotType = Math.random();
    if (shotType < 0.4) return 5 + Math.random() * 5;       // drive
    if (shotType < 0.75) return 10 + Math.random() * 5;     // clear
    return 15 + Math.random() * 10;                          // smash
  }

  private generateRealisticAngle(): number {
    // Wrist snap angles: light (30-60°), moderate (60-90°), heavy (90-130°)
    return 30 + Math.random() * 100;
  }
}
