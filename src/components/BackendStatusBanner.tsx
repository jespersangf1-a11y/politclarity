import React from 'react';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { IS_LIVE_BACKEND, API_BASE_URL } from '@/utils/env';
import { useLiveDataStore } from '@/store/liveDataStore';

export function BackendStatusBanner() {
  const apiOnline = useLiveDataStore((s) => s.apiOnline);

  // Im Demo-Modus: Hinweis auf Beispiel-Inhalte
  if (!IS_LIVE_BACKEND) {
    return (
      <StatusBanner
        tone="warn"
        title="Demo-Modus"
        body="Diese App zeigt aktuell Beispiel-Inhalte, keine echten politischen Daten. Um echte Quellen (Bundestag DIP, BVerfG-Pressemitteilungen, abgeordnetenwatch.de) zu nutzen, starte das Backend lokal und setze EXPO_PUBLIC_API_BASE_URL."
      />
    );
  }

  // Im Live-Modus, aber offline
  if (apiOnline === false) {
    return (
      <StatusBanner
        tone="error"
        title="Backend nicht erreichbar"
        body={`Daten kommen aus dem letzten Cache. Verbindung zu ${API_BASE_URL} fehlgeschlagen.`}
      />
    );
  }

  return null; // Live + online: kein Banner nötig, LiveIndicator reicht
}
