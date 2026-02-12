export function formatSpeed(gForce: number): string {
  return `${gForce.toFixed(1)}g`;
}

export function formatAngle(degrees: number): string {
  return `${Math.round(degrees)}°`;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function generateId(): string {
  return crypto.randomUUID();
}
