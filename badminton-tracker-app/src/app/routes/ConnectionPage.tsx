import { ScanButton, ConnectionStatus, DeviceInfo, useConnectionStore } from '@/features/connection/index.ts';
import { SIMULATION_ENABLED } from '@/utils/constants.ts';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export function ConnectionPage() {
  const status = useConnectionStore((s) => s.status);
  const error = useConnectionStore((s) => s.error);
  const navigate = useNavigate();

  useEffect(() => {
    if (status === 'connected') {
      const timer = setTimeout(() => navigate('/dashboard'), 1000);
      return () => clearTimeout(timer);
    }
  }, [status, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="max-w-sm w-full space-y-8 text-center">
        {/* Logo area */}
        <div>
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-accent-green/10 border border-accent-green/20 flex items-center justify-center">
            <span className="text-4xl">🏸</span>
          </div>
          <h1 className="text-2xl font-bold text-text-primary">Badminton Tracker</h1>
          <p className="text-text-secondary mt-1">Connect your racket sensor to start tracking</p>
        </div>

        {/* Connection controls */}
        <div className="space-y-4">
          <ScanButton />
          <ConnectionStatus />

          {error && (
            <div className="bg-accent-red/10 border border-accent-red/20 rounded-lg p-3">
              <p className="text-accent-red text-sm">{error}</p>
            </div>
          )}

          <DeviceInfo />

          {status === 'connected' && (
            <p className="text-accent-green text-sm animate-pulse">
              Redirecting to dashboard...
            </p>
          )}
        </div>

        {/* Simulation badge */}
        {SIMULATION_ENABLED && (
          <div className="pt-4">
            <span className="inline-block px-3 py-1 bg-accent-orange/10 text-accent-orange text-xs rounded-full border border-accent-orange/20">
              Simulation Mode
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
