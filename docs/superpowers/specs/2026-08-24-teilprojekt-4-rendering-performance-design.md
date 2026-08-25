# Teilprojekt 4 — Rendering-Performance

**Datum:** 2026-08-24
**Status:** Design zur Freigabe
**Kontext-Quelle:** Qualitäts-Audit vom 2026-07-19 (Dimension „React Native rendering performance"), Workstream „Rendering performance & data-fetch lifecycle"
**Branch:** `teilprojekt-4-rendering-performance` (gestapelt auf `teilprojekt-3-accessibility`)

---

## 1. Kontext & Ziel

Jede Liste/Grid rendert über `ScrollView` + `.map()` — **kein einziges `FlatList`/`FlashList`/`SectionList`** und **kein `React.memo`** im ganzen Code (per Grep bestätigt, auch nach T1-T3). Für die fixen Detail-/Tool-Screens ist das ok, aber die wachstums-orientierten Live-Listen (topics-list, akteure-list, folgen, Diskurs-Tab, LiveTopicsList) mounten jede Zeile eager — das primäre Skalierungs-Risiko, sobald das Backend echte Daten liefert. Zweiter systemischer Kostenpunkt: der Fetch-Lifecycle der Übersicht (2-Min-Interval + AppState-Resume) läuft im Hintergrund weiter und ersetzt bei jedem Refresh das gesamte `topics`-Objekt, sodass jeder Subscriber + jede unmemoizte Tile neu rendert.

**Ziel:** Die sicheren, layout-neutralen Re-Render-/Lifecycle-Wins app-weit, plus `FlatList`-Virtualisierung für die einfachen vertikalen Wachstums-Listen. Das komplexe Übersichts-Grid bleibt `ScrollView` (zu riskant, blind zu virtualisieren).

**Nicht-Ziel:** `FlashList` (neue Dep); Virtualisierung des Übersichts-Grids (feat/two/three/quad); Micro-Optimierung fixer Screens.

**Wichtige Einschränkung:** Performance ist in dieser Umgebung **nicht messbar** (kein Gerät/Profiler, keine FPS/Memory). `React.memo`/`FlatList`/Re-Render-Verhalten werden strukturell per `tsc` + Review verifiziert; der tatsächliche Gewinn (und `FlatList`-Layout-Korrektheit) braucht eine **Device-Profiler-Checkliste** als Liefergegenstand. Das ist die schwächste Verifikations-Story der bisherigen Pakete — daher der bewusst begrenzte Umfang.

---

## 2. Scope

### In Scope
- **P1** `React.memo` auf Leaf-Komponenten (Icon, Avatar, Tiles, viz, TrendArrow, RowLabel) + Avatar-Tint-Maps als Modul-Konstanten.
- **P2** Stabile Props + memoizte Berechnungen (ThemenView `filteredRows`, single-subscribe + prop-drill, stabile Callbacks, decorate-sort, Object.values-Hoisting).
- **P3** Fetch-Lifecycle: Interval bei Background pausieren, Demo-Early-Return, `LiveBanner` stabiles Signal, **identitäts-erhaltendes `refreshAll`-Merge**, `persistCache`-Change-Detection.
- **P4** `FlatList`-Virtualisierung der einfachen vertikalen Wachstums-Listen (topics-list, akteure-list, folgen, LiveTopicsList).

### Out of Scope
- `FlashList` / neue Runtime-Deps.
- Übersichts-Grid (`app/(tabs)/index.tsx` feat/two/three/quad) bleibt `ScrollView`.
- Fixe Detail-/Tool-Screens (werkzeuge, profil, Detail-Seiten).

---

## 3. Getroffene Entscheidungen

| # | Entscheidung | Wahl |
|---|---|---|
| E1 | Umfang | Safe-Wins app-weit + `FlatList` nur für einfache vertikale Listen |
| E2 | `React.memo`-Vergleich | Default-Shallow (verlässt sich auf P2/P3: stabile Props + identitäts-erhaltene Topics) |
| E3 | Übersichts-Grid | bleibt `ScrollView` (zu komplex, blind zu virtualisieren) |
| E4 | `FlatList`-Windowing | `initialNumToRender=8`, `maxToRenderPerBatch=8`, `windowSize=7` (Startwerte, im Device-Check tunebar) |
| E5 | Keine neue Dep | `FlatList` ist RN-Bordmittel |
| E6 | Branch | Gestapelt auf `teilprojekt-3-accessibility` |

---

## 4. P1 — Leaf-Komponenten memoizen

**Problem.** `Icon` (echtes `react-native-svg`, in fast jeder Zeile/Header + 2× pro werkzeuge-Tile), `Avatar` (baut zwei Tint→Farb-Objektliterale bei jedem Render neu), die 8 Tiles, die `viz/*`-Komponenten, `TrendArrow`, `RowLabel` sind nicht memoized → jeder Parent-Re-Render rendert den ganzen Subtree neu.

**Ansatz.** Jede dieser reinen Komponenten in `React.memo(...)` wrappen. In `Avatar.tsx` die beiden Tint-Maps auf Modul-Ebene (Konstante) heben statt sie im Render zu allokieren. In `Icon.tsx` zusätzlich prüfen, ob der Props-Objekt-Rebuild vermeidbar ist. **Wichtig (E2):** `React.memo` mit Default-Shallow-Vergleich hilft nur, wenn die Props stabil sind — P2/P3 liefern das (stabile Callbacks + identitäts-erhaltene `topic`-Objekte). Wo eine Tile ein `topic`-Objekt bekommt, dessen Identität sich pro Fetch ändert, greift die Memo erst nach dem `refreshAll`-Merge (P3).

**Betroffen.** `src/components/Icon.tsx`, `Avatar.tsx`, `tiles/*` (8), `viz/*`, `TrendArrow.tsx`, `RowLabel.tsx`.

**Akzeptanzkriterien.** Alle genannten Komponenten sind `React.memo`; Avatar-Tint-Maps sind Modul-Konstanten; `tsc` sauber; kein verändertes Render-Ergebnis (nur weniger Re-Renders — Device-Check).

---

## 5. P2 — Stabile Props + memoizte Berechnungen

**Problem.** `ThemenView` (`app/(tabs)/index.tsx`) recomputet `filteredRows` bei jedem Render; jede der 6 `RenderRow`-Instanzen re-subscribed separat den ganzen `topics`-Slice und recomputet `activeCount` per Inline-IIFE; Callbacks + `fristCfg`-Fallback werden bei jedem Render neu allokiert; Datums-Parsing in Sort-Comparators allokiert O(n log n) `Date`-Objekte; der Diskurs-Tab recomputet `Object.values(...)` bei jedem Render.

**Ansatz.**
1. `filteredRows` in `useMemo` (keyed auf `liveRows`, `liveTopicsMap`, `jurisFilter`, Focus-Selektion).
2. `topics` EINMAL in `ThemenView` subscriben und als Prop (bzw. memoizten `getTopic`) an `RenderRow` reichen statt pro Row zu re-subscriben; `RenderRow` in `React.memo`; `activeCount` memoizen.
3. Stabile `onPress`: `onTopic`+`id` reichen (statt frischer Arrow pro Tile) bzw. `useCallback`; `fristCfg`-Fallback als Modul-Konstante.
4. Decorate-sort-undecorate in `src/data/overviewRows.ts` (der `pickByType`-Sort) und `app/topics-list.tsx`: einen `ts`-Zahlwert pro Topic einmal vorberechnen, danach numerisch sortieren.
5. Diskurs-Tab: die statischen `Object.values(...)` auf Modul-Ebene heben bzw. `useMemo([])`.

**Betroffen.** `app/(tabs)/index.tsx`, `src/data/overviewRows.ts`, `app/topics-list.tsx`, `app/(tabs)/diskurs.tsx`.

**Akzeptanzkriterien.** `filteredRows`/`activeCount` memoized; `topics` einmal subscribed + weitergereicht; Sort ohne per-Comparison-`Date`-Allokation; Diskurs-`Object.values` nicht mehr pro Render; Verhalten unverändert; `tsc` sauber.

---

## 6. P3 — Fetch-Lifecycle

**Problem.** `useLiveAll` `setInterval(2min)` läuft weiter, wenn die App im Hintergrund ist (Battery/Netz); `refreshAll` macht `set({ topics: data })` mit einem komplett neuen Objekt-Set pro Fetch → jeder Subscriber + jede Tile rendert neu (killt P1); `persistCache` schreibt bei jedem Tick den ganzen Blob nach AsyncStorage; `LiveBanner` re-rendert jede Minute, weil `getCurrentLiveSession()` ein frisches Objekt liefert; läuft alles auch im Demo-Modus.

**Ansatz.**
1. **Interval bei Background pausieren:** `useLiveAll` cl/restartet den Timer an `AppState === 'active'`; im Hintergrund gestoppt. (T1b-Koaleszenz bleibt.)
2. **Demo-Early-Return:** wenn `!IS_LIVE_BACKEND`, den ganzen Auto-Refresh-Hook früh verlassen (keine Churn).
3. **Identitäts-erhaltendes Merge (Linchpin):** reiner RN-freier Helper `mergeTopics(prev, next): Record<string, Topic>` — für jeden Key: wenn `next[id]` deep-equal zu `prev[id]`, die BESTEHENDE Referenz behalten; sonst die neue. `refreshAll` nutzt `mergeTopics(get().topics, fetched)` statt `data` direkt. So bleiben unveränderte Topic-Objekte referenz-stabil → memoizte Tiles rendern nicht neu.
4. **`persistCache`-Change-Detection:** nur schreiben, wenn sich die Topic-Map real geändert hat (billiger Vergleich, z. B. über das Merge-Ergebnis: identisch ⇒ skip).
5. **`LiveBanner` stabiles Signal:** reiner `sessionSignal(session): string | null` (z. B. Session-ID) berechnen; `setState` nur wenn sich das Signal ändert, nicht das Objekt.

**Betroffen.** neu `src/store/topicMerge.ts` (Helper), `src/store/liveDataStore.ts`, `src/hooks/useLiveAll.ts`, `src/components/LiveBanner.tsx`.

**Akzeptanzkriterien.** Interval pausiert im Hintergrund (Device-Check); `mergeTopics` erhält Referenzen unveränderter Topics (Unit-Test); `persistCache` schreibt nicht bei unverändertem Refresh; `LiveBanner` re-rendert nicht mehr im Minutentakt ohne Änderung; Demo-Modus verursacht keine Fetch-Churn; `tsc` sauber.

---

## 7. P4 — FlatList-Virtualisierung (vertikale Listen)

**Problem.** `topics-list`, `akteure-list`, `folgen`, `LiveTopicsList` rendern jede Zeile eager via `ScrollView` + `.map()` — bei echten Feed-Daten dutzende-bis-hunderte Zeilen up-front (Mount-Zeit, Memory, GC, Dropped Frames).

**Ansatz.** Jede dieser Listen auf `FlatList` umstellen: `data`, `keyExtractor`, memoizter `renderItem` (die Zeilen-Komponente aus P1), Windowing (E4), äußere Screen-Chrome (Header/Filter) als `ListHeaderComponent`, damit eine einzige Scroll-Fläche bleibt. Empty-States als `ListEmptyComponent`. **Nicht** das Übersichts-Grid (E3). Verschachtelte `FlatList`-in-`ScrollView`-Warnungen vermeiden (die Chrome geht in den Header, nicht drumherum).

**Betroffen.** `app/topics-list.tsx`, `app/akteure-list.tsx`, `app/(tabs)/folgen.tsx`, `src/components/LiveTopicsList.tsx`.

**Akzeptanzkriterien.** Die 4 Listen nutzen `FlatList` mit `keyExtractor` + memoiztem `renderItem` + Windowing; Header/Chrome als `ListHeaderComponent`; keine verschachtelte-VirtualizedList-Warnung; `tsc` sauber. **Device-Check:** lange Listen scrollen flüssig, Inhalt korrekt gelayoutet (kein abgeschnittener Header/Grid), Pull-to-Refresh + Empty-States funktionieren.

---

## 8. Neue Dependencies

Keine. `FlatList` ist RN-Bordmittel. Kein `FlashList` (E5).

---

## 9. Testing / Verifikation

- **Unit-getestet (RN-frei, `tsx --test`):** `mergeTopics` (unveränderte Topics behalten Referenz; geänderte werden ersetzt; entfernte fallen weg; hinzugefügte kommen dazu); der decorate-sort-Helper (`overviewRows` — stabile numerische Sortierung); die `persistCache`-Change-Detection (identisch ⇒ skip); `sessionSignal` (gleiche Session ⇒ gleiches Signal).
- **`tsc --noEmit`** 0 Fehler; **`npm run lint`** keine neuen Warnungen auf angefassten Dateien.
- **Device-Profiler-Checkliste** (Liefergegenstand): FPS beim Scrollen der langen Listen (keine Dropped Frames), Memory/Mount-Zeit bei vielen Zeilen, Hintergrund-Interval pausiert (Netz-Log), keine Re-Render-Kaskade beim 2-Min-Refresh (React DevTools Highlight-Updates), `FlatList`-Layout korrekt (Header/Grid/Empty/Refresh).

---

## 10. Risiken & Notizen

- **Unmessbare Performance (Hauptrisiko):** der tatsächliche Gewinn ist hier nicht verifizierbar — die Checkliste ist das Gate; die Änderungen sind aber strukturell korrekt (Standard-RN-Perf-Patterns) und layout-neutral außer P4.
- **`FlatList`-Layout (Haupt-Regressions-Risiko):** die Umstellung ändert Scroll-/Layout-Verhalten, das ich nicht sehe — deshalb nur die EINFACHEN vertikalen Listen, Chrome als `ListHeaderComponent`, und ein expliziter Device-Layout-Check.
- **Memo-Interplay:** `React.memo` (P1) greift nur mit stabilen Props (P2) UND identitäts-erhaltenem Store (P3-Merge). Reihenfolge: P3-Merge + P2 zuerst, dann P1, sonst wirkt die Memo nicht.
- **`mergeTopics` Deep-Equal:** ein zu teurer Deep-Compare frisst den Gewinn; ein flacher/gezielter Vergleich (z. B. `lastCheckedISO` + Kern-Felder) genügt und ist billiger — im Helper festlegen und testen.
- **T1-T3-Reconciliation:** `overviewRows`/`useLiveAll`/`liveDataStore` wurden bereits angefasst (Coalesce, Guards, Live-Merge in folgen) — Umsetzung reconciled gegen den AKTUELLEN Stand.

---

## 11. Reihenfolge & Definition of Done

**Reihenfolge:** P3 `mergeTopics`-Helper + Test (Linchpin, testbar) → P3 Store/Lifecycle (Merge, Interval-Pause, persist-diff, LiveBanner) → P2 stabile Props/Memoization → P1 `React.memo` (greift jetzt) → P4 `FlatList` → Checkliste.

**Definition of Done:**
- `mergeTopics`/decorate-sort/persist-diff/`sessionSignal` Unit-Tests grün.
- `refreshAll` nutzt identitäts-erhaltendes Merge; Interval pausiert im Background; Demo-Early-Return; `LiveBanner` re-render-stabil.
- Leaf-Komponenten (Icon/Avatar/Tiles/viz/TrendArrow/RowLabel) sind `React.memo`; Avatar-Maps Modul-Konstant.
- `ThemenView` memoized + single-subscribe; Sorts ohne per-Comparison-Allokation; Diskurs-`Object.values` gehoben.
- Die 4 vertikalen Listen nutzen `FlatList` mit Windowing + `ListHeaderComponent`.
- `tsc` 0 Fehler; bestehende + neue Tests grün; Lint ohne neue Warnungen.
- Device-Profiler-Checkliste geschrieben und übergeben.
