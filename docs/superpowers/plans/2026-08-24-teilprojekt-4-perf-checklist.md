# Teilprojekt 4 — Performance Device-Profiler-Checkliste

Der Performance-Pass wurde per `tsc` (0 Fehler), Unit-Tests (`mergeTopics`/`liveSession`, 120/120) und ESLint (exit 0) verifiziert — aber **FPS, Memory und `FlatList`-Layout wurden hier nicht auf einem Gerät gemessen/gerendert**. Diese Checkliste ist für einen Menschen/Agent mit laufender App (`npx expo start`), idealerweise mit **React DevTools (Profiler / „Highlight updates when components render")** und dem **Netzwerk-Log**, auf einem echten Gerät.

**Umfang (ehrlich):** Safe re-render/lifecycle-Wins app-weit + `FlatList` NUR für die einfachen vertikalen Listen (`topics-list`, `akteure-list`, `folgen`, `LiveTopicsList`). Das **Übersichts-Grid** (feat/two/three/quad in `app/(tabs)/index.tsx`) bleibt bewusst `ScrollView`. Der tatsächliche Perf-Gewinn ist hier nicht gemessen — nur die Standard-RN-Patterns sind strukturell korrekt umgesetzt.

## Kritisch — der eigentliche Zweck

- [ ] **Keine Re-Render-Kaskade beim 2-Min-Refresh:** React DevTools „Highlight updates" aktivieren, auf der Übersicht 2+ Minuten warten (oder Pull-to-Refresh OHNE Backend-Änderung). Erwartung: die Tiles/Icon/Avatar **blinken NICHT** auf (kein Re-Render), weil `mergeTopics` unveränderte Topic-Referenzen erhält und `React.memo` greift. Nur bei ECHTER Änderung rendern die betroffenen Tiles neu. **Wichtig: gegen das ECHTE Backend testen** — bestätigen, dass eine unveränderte Antwort sich NUR in den ausgeblendeten Feldern (`lastCheckedISO`/`lastUpdate`/`sectionFreshness`) unterscheidet; falls das Backend ein anderes Feld pro Antwort variiert, greift die Memo nicht (dann kein Fehler, nur kein Gewinn).
- [ ] **`FlatList`-Layout korrekt (Haupt-Regressions-Risiko):** jede der 4 Listen öffnen und prüfen:
  - `topics-list`, `akteure-list`, `folgen`, `LiveTopicsList` scrollen flüssig;
  - der Kopf-/Filter-Bereich (jetzt `ListHeaderComponent`) sitzt korrekt oben;
  - die **gruppierten Karten-Boxen** (früher umrandete Container) sehen richtig aus — je eine Hairline zwischen Zeilen, oben/unten gerundete Ecken pro Gruppe, korrekte Abstände zwischen Sektionen (die Border/Radius wurden per Zeilen-Flags `isFirst`/`isLast` rekonstruiert);
  - **keine gelbe Warnung** „VirtualizedLists should never be nested inside plain ScrollViews".
- [ ] **Interval pausiert im Hintergrund:** App in den Hintergrund → Netzwerk-Log zeigt KEINE `/api/v1/topics`-Requests mehr; App wieder in den Vordergrund → Refresh läuft weiter.

## Wichtig

- [ ] **`folgen`-Tab:** ein Thema UND einen Akteur folgen → beide erscheinen (zwei Sektionen, Live-Daten); Pull-to-Refresh lädt neu; Empty-State erst wenn wirklich leer (kein Flash beim Auflösen).
- [ ] **Lange Listen:** wenn das Backend viele Zeilen liefert — Mount-Zeit + Memory (Profiler) bleiben moderat (Virtualisierung mountet nicht alles up-front); Scrollen ohne Dropped Frames.
- [ ] **LiveBanner:** pulsiert/aktualisiert nur bei echter Session-Änderung, nicht jede Minute grundlos (React DevTools: kein Minuten-Takt-Re-Render).
- [ ] **`/frische`-Screen:** die Frische-Zeilen nutzen jetzt die echte Fetch-Zeit (`lastFetchedAtByTopic`), nicht den eingefrorenen `lastCheckedISO` — regelmäßig gepollte, inhaltlich unveränderte Topics bleiben „frisch" (driften NICHT fälschlich auf „veraltet").
- [ ] **Demo-Modus** (`EXPO_PUBLIC_API_BASE_URL` unset): keine Auto-Fetch-Churn; nur das manuelle Pull-to-Refresh löst überhaupt etwas aus. (Merge greift jetzt auch im Demo-Modus, da `sectionFreshness` beim Vergleich ignoriert wird.)

## Nicht in diesem Paket (Follow-ups)

- Übersichts-Grid-Virtualisierung (`app/(tabs)/index.tsx`) — bewusst ausgelassen (komplexes feat/two/three/quad-Layout, zu riskant ohne Device).
- `FlashList` (neue Dep) — nicht gewählt.
- `LiveTopicsList` ist aktuell **toter Code** (kein Importer); falls es später eingebunden wird: es rendert eine bare `FlatList` ohne Container — NICHT in eine bestehende `ScrollView` einbetten (Nested-VirtualizedList-Warnung).
- Per-Instanz-Timer: `useLiveAll` läuft in 2 Tab-Screens gleichzeitig (je eigener Timer, durch die 30s-Koaleszenz gemildert) — vor-bestehend aus T1b.
- Die inkrementellen ESLint-Warnungen auf rohe `fontSize`/`borderRadius` (aus T2) bleiben zum schrittweisen Abbau.
