// Reine, RN-freie Hilfe für LiveBanner: berechnet ein stabiles String-Signal
// für die aktuelle Live-Sitzung. `getCurrentLiveSession()` liefert bei jedem
// Aufruf ein frisches Objekt (auch wenn es dieselbe Sitzung beschreibt) — ein
// Vergleich der Objekt-Referenz würde also immer "geändert" ergeben. Der
// Signal-Vergleich (per `id`, dem stabilen Identitäts-Feld der Sitzung)
// erlaubt es LiveBanner, `setState` nur bei einer ECHTEN Änderung
// (andere/keine Sitzung) auszulösen statt bei jedem 60s-Poll.
export function sessionSignal(session: { id: string } | null): string | null {
  return session ? session.id : null;
}
