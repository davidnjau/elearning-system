// Never rounds minutes up into a misleading hour (e.g. 30min must not show
// as "1h") — confirmed via a QA report that found exactly this.
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours === 0) return `${String(remainder)} min`;
  if (remainder === 0) return `${String(hours)} hour${hours === 1 ? "" : "s"}`;
  return `${String(hours)}h ${String(remainder)}min`;
}
