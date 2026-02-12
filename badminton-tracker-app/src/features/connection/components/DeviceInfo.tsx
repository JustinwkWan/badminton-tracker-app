import { useConnectionStore } from '../stores/connectionStore.ts';
import { BatteryIndicator } from '@/components/BatteryIndicator.tsx';

export function DeviceInfo() {
  const { status, deviceName, batteryLevel } = useConnectionStore();

  if (status !== 'connected') return null;

  return (
    <div className="bg-bg-card rounded-xl p-4 border border-border flex items-center justify-between">
      <div>
        <p className="text-text-primary font-medium">{deviceName}</p>
        <p className="text-text-muted text-xs">Connected via BLE</p>
      </div>
      <BatteryIndicator level={batteryLevel} />
    </div>
  );
}
