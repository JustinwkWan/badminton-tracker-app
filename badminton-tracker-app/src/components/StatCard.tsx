interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: string;
}

export function StatCard({ label, value, unit }: StatCardProps) {
  return (
    <div className="bg-bg-card rounded-xl p-4 border border-border">
      <p className="text-text-muted text-xs uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-text-primary font-mono">{value}</span>
        {unit && <span className="text-text-secondary text-sm">{unit}</span>}
      </div>
    </div>
  );
}
