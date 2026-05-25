import { useRef, useEffect } from 'react';
import { useSessionStore } from '../stores/sessionStore.ts';
import { formatSpeed, formatAngle } from '@/utils/formatters.ts';
import type { SwingEvent } from '@/types/index.ts';

/**
 * Classifies a swing speed into a shot type for visual labeling.
 * Thresholds based on typical badminton acceleration ranges:
 *   Drive: < 10g    (flat, fast exchanges)
 *   Clear: 10-17g   (high, deep shots)
 *   Smash: > 17g    (overhead power shots)
 */
function classifyShot(speed: number): { label: string; colorClass: string } {
  if (speed >= 17) return { label: 'Smash', colorClass: 'text-accent-red' };
  if (speed >= 10) return { label: 'Clear', colorClass: 'text-accent-blue' };
  return { label: 'Drive', colorClass: 'text-accent-green' };
}

function SwingCard({ swing }: { swing: SwingEvent }): React.ReactElement {
  const shot = classifyShot(swing.speed);

  return (
    <div className="bg-bg-card border border-border rounded-lg px-4 py-3 flex items-center justify-between animate-[fadeSlideIn_0.3s_ease-out]">
      {/* Left: shot number and type */}
      <div className="flex items-center gap-3">
        <span className="text-text-muted text-xs font-mono w-8">
          #{swing.shotNumber}
        </span>
        <span className={`text-xs font-semibold uppercase tracking-wider ${shot.colorClass}`}>
          {shot.label}
        </span>
      </div>

      {/* Right: speed and angle */}
      <div className="flex items-center gap-4">
        <span className="text-text-primary font-mono font-semibold">
          {formatSpeed(swing.speed)}
        </span>
        <span className="text-text-secondary font-mono text-sm">
          {formatAngle(swing.angle)}
        </span>
      </div>
    </div>
  );
}

export function SwingFeed(): React.ReactElement {
  const swings = useSessionStore((s) => s.swings);
  const isActive = useSessionStore((s) => s.isActive);
  const feedRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to newest swing
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [swings.length]);

  if (!isActive && swings.length === 0) {
    return (
      <div className="bg-bg-card rounded-xl border border-border p-6 text-center">
        <p className="text-text-muted text-sm">
          Start a session to see live swing data
        </p>
      </div>
    );
  }

  // Show newest swings first — reversed copy, not mutating state
  const reversed = [...swings].reverse();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
          Swing Feed
        </h2>
        <span className="text-xs text-text-muted font-mono">
          {swings.length} total
        </span>
      </div>

      <div
        ref={feedRef}
        className="space-y-2 max-h-80 overflow-y-auto pr-1"
      >
        {reversed.map((swing) => (
          <SwingCard key={swing.id} swing={swing} />
        ))}
      </div>
    </div>
  );
}
