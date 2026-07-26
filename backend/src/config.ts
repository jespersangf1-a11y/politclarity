// Zentrale, defensive ENV-Auswertung. Ungültige Werte dürfen den Boot nie crashen.

export function clampRefreshMinutes(raw: string | undefined): number {
  return Math.min(59, Math.max(1, Math.floor(Number(raw)) || 15));
}

export function clampPort(raw: string | undefined): number {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 1 || n > 65535) return 3030;
  return n;
}
