export function formatTimer(seconds: number): string {
  if (seconds < 0) {
    const overtime = Math.ceil(Math.abs(seconds));
    const hours = Math.floor(overtime / 3600);
    const minutes = Math.floor((overtime % 3600) / 60);
    const remainder = overtime % 60;
    if (hours > 0) return `-${hours}:${minutes.toString().padStart(2, "0")}:${remainder.toString().padStart(2, "0")}`;
    return `-${minutes}:${remainder.toString().padStart(2, "0")}`;
  }
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainder = safeSeconds % 60;
  if (hours > 0) {
    const hourPart = `${hours}`;
    return `${hourPart}:${minutes.toString().padStart(2, "0")}:${remainder.toString().padStart(2, "0")}`;
  }
  if (minutes > 0) {
    return `${minutes}:${remainder.toString().padStart(2, "0")}`;
  }
  return `${remainder}s`;
}
