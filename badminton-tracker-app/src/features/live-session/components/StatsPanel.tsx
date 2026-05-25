import { StatCard } from '@/components/StatCard.tsx';
import { useSessionStore } from '../stores/sessionStore.ts';
import { useSessionTimer } from '../hooks/useSessionTimer.ts';
import { formatDuration, formatSpeed, formatAngle } from '@/utils/formatters.ts';

export function StatsPanel(): React.ReactElement {
  const stats = useSessionStore((s) => s.stats);
  const elapsed = useSessionTimer();

  return (
    <div className="grid grid-cols-2 gap-3">
      <StatCard
        label="Shots"
        value={stats.shotCount}
      />
      <StatCard
        label="Duration"
        value={formatDuration(elapsed)}
      />
      <StatCard
        label="Avg Speed"
        value={stats.shotCount > 0 ? formatSpeed(stats.avgSpeed) : '—'}
      />
      <StatCard
        label="Max Speed"
        value={stats.shotCount > 0 ? formatSpeed(stats.maxSpeed) : '—'}
      />
      <StatCard
        label="Last Speed"
        value={stats.lastSpeed !== null ? formatSpeed(stats.lastSpeed) : '—'}
      />
      <StatCard
        label="Avg Angle"
        value={stats.shotCount > 0 ? formatAngle(stats.avgAngle) : '—'}
      />
    </div>
  );
}
