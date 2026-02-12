import type { SwingEvent, SessionCommand } from '@/types/index.ts';

export interface BLEService {
  connect(): Promise<void>;
  disconnect(): void;
  onSwingEvent(callback: (event: SwingEvent) => void): void;
  offSwingEvent(): void;
  onBatteryUpdate(callback: (level: number) => void): void;
  onDisconnect(callback: () => void): void;
  sendCommand(command: SessionCommand): Promise<void>;
  isConnected(): boolean;
}
