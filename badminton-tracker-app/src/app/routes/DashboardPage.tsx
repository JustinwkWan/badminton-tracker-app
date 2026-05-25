import { useConnectionStore } from '@/features/connection/index.ts';
import { SessionControls, StatsPanel, SwingFeed } from '@/features/live-session/index.ts';
import { BatteryIndicator } from '@/components/BatteryIndicator.tsx';
import { Button } from '@/components/ui/Button.tsx';
import { useNavigate } from 'react-router-dom';
import { SIMULATION_ENABLED } from '@/utils/constants.ts';

export function DashboardPage(): React.ReactElement {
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Live Dashboard</h1>
          <p className="text-text-muted text-sm">{deviceName}</p>
        </div>
        <div className="flex items-center gap-4">
          <BatteryIndicator level={batteryLevel} />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              disconnect();
              navigate('/');
            }}
          >
            Disconnect
          </Button>
        </div>
      </div>

      {/* Simulation badge */}
      {SIMULATION_ENABLED && (
        <div className="mb-6">
          <span className="inline-block px-3 py-1 bg-accent-orange/10 text-accent-orange text-xs rounded-full border border-accent-orange/20">
            Simulation Mode
          </span>
        </div>
      )}

      {/* Session controls */}
      <div className="mb-6">
        <SessionControls />
      </div>

      {/* Live stats grid */}
      <div className="mb-6">
        <StatsPanel />
      </div>

      {/* Swing feed */}
      <SwingFeed />
    </div>
  );
}
