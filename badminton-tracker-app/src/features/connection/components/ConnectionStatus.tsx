import { useConnectionStore } from '../stores/connectionStore.ts';

const statusConfig = {
  disconnected: { dot: 'bg-text-muted', label: 'Disconnected' },
  connecting: { dot: 'bg-accent-orange animate-pulse', label: 'Connecting...' },
  connected: { dot: 'bg-accent-green', label: 'Connected' },
  error: { dot: 'bg-accent-red', label: 'Error' },
} as const;

export function ConnectionStatus() {
  const status = useConnectionStore((s) => s.status);
  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${config.dot}`} />
      <span className="text-sm text-text-secondary">{config.label}</span>
    </div>
  );
}
