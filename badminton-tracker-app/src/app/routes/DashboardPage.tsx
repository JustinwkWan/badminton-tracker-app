import { useConnectionStore } from '@/features/connection/index.ts';
import { BatteryIndicator } from '@/components/BatteryIndicator.tsx';
import { Button } from '@/components/ui/Button.tsx';
import { useNavigate } from 'react-router-dom';

export function DashboardPage() {
  const { status, deviceName, batteryLevel, disconnect } = useConnectionStore();
  const navigate = useNavigate();

  if (status !== 'connected') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="text-text-secondary mb-4">Not connected to a device</p>
        <Button onClick={() => navigate('/')}>Connect</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-8 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Live Dashboard</h1>
          <p className="text-text-muted text-sm">{deviceName}</p>
        </div>
        <div className="flex items-center gap-4">
          <BatteryIndicator level={batteryLevel} />
          <Button variant="ghost" size="sm" onClick={() => { disconnect(); navigate('/'); }}>
            Disconnect
          </Button>
        </div>
      </div>

      {/* Placeholder for Phase B */}
      <div className="bg-bg-card rounded-xl border border-border p-8 text-center">
        <p className="text-4xl mb-4">🏸</p>
        <p className="text-text-primary font-medium">Device Connected!</p>
        <p className="text-text-secondary text-sm mt-2">
          Live session dashboard will be built in Phase B.
        </p>
        <p className="text-text-muted text-xs mt-4">
          The BLE connection and simulation mode are working.
        </p>
      </div>
    </div>
  );
}
