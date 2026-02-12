interface BatteryIndicatorProps {
  level: number | null;
}

export function BatteryIndicator({ level }: BatteryIndicatorProps) {
  if (level === null) return null;

  const color =
    level > 50 ? 'bg-accent-green' :
    level > 20 ? 'bg-accent-orange' :
    'bg-accent-red';

  return (
    <div className="flex items-center gap-2">
      <div className="relative w-8 h-4 border border-text-muted rounded-sm">
        <div className="absolute right-[-3px] top-1 w-1 h-2 bg-text-muted rounded-r-sm" />
        <div
          className={`h-full ${color} rounded-sm transition-all duration-300`}
          style={{ width: `${level}%` }}
        />
      </div>
      <span className="text-xs text-text-secondary font-mono">{level}%</span>
    </div>
  );
}
