// Zentrale, defensive ENV-Auswertung. Ungültige Werte dürfen den Boot nie crashen.

export function clampRefreshMinutes(raw: string | undefined): number {
  return Math.min(59, Math.max(1, Math.floor(Number(raw)) || 15));
}

export function clampPort(raw: string | undefined): number {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 1 || n > 65535) return 3030;
  return n;
}

// Anzahl vertrauenswürdiger Proxy-Hops vor dem Server (Express' `trust proxy`-Einstellung,
// siehe server.ts createApp()). Steuert, wie viele Hops von rechts in X-Forwarded-For als
// echte Zwischenstationen akzeptiert werden, bevor req.ip als Client-Adresse übernommen wird.
// Default 1 passt zu einem einzelnen Edge-Proxy (Render/Fly) vor der App. NIE `true` liefern —
// das würde jedem Client erlauben, X-Forwarded-For beliebig zu fälschen und den IP-basierten
// Rate-Limiter zu umgehen (siehe express-rate-limit ERR_ERL_PERMISSIVE_TRUST_PROXY).
export function clampTrustProxy(raw: string | undefined): number {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}
