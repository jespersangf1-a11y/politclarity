# Teilprojekt 2 — Design-System-Konsolidierung

**Datum:** 2026-07-27
**Status:** Design zur Freigabe
**Kontext-Quelle:** Qualitäts-Audit vom 2026-07-19 (Dimension „UX, visual design system & interaction quality"), Workstream „Design-system consolidation"
**Branch:** `teilprojekt-2-design-system` (gestapelt auf `teilprojekt-1-stabile-basis`)

---

## 1. Kontext & Ziel

POLITclarity hat eine geschmackvolle, redaktionelle Designsprache — aber das Design-**System** ist nur aspirational: die in `src/theme/useTheme.ts` definierten Skalen (`radii`, `spacing`, `typography`) haben **null Call-Sites** (per Grep bestätigt, auch nach Teilprojekt 1). Stattdessen existieren ~738 hartkodierte `fontSize` über ~90 Dateien (188 davon off-scale-fraktional wie 12,5/13,5) und ~274 hartkodierte `borderRadius`. Das ist die Wurzel fast jeder visuellen Inkonsistenz im Audit (drei H1-Größen über drei Tab-Screens, zwei Back-Button-Idiome, drei Loading-Behandlungen) sowie zweier konkreter Dark-Mode-Bugs.

**Ziel:** Das Design-System vom Papier in den Code bringen — Tokens vervollständigen und nutzbar machen, eine schlanke Shared-Primitive-Schicht bauen, die konkreten Bugs fixen, die sichtbarsten Inkonsistenzen migrieren, und per Lint-Gate verhindern, dass neue Drift entsteht.

**Nicht-Ziel:** Ein Blanket-Rewrite aller 738 fontSize-/274 radius-Callsites (zu viel unverifizierte visuelle Änderung — siehe Entscheidung E1); der vollständige Accessibility-Pass (eigenes Paket); Performance/Virtualisierung (eigenes Paket).

**Wichtige Einschränkung:** Das visuelle Ergebnis ist in dieser Umgebung **nicht auf einem Gerät verifizierbar** (kein Expo-Render). Verifikation stützt sich auf `tsc` + Code-Review + Lint + Unit-Tests der reinen Mapper; jeder migrierte/gefixte Screen bekommt eine explizite manuelle Device-Checkliste (Definition of Done §10).

---

## 2. Scope

### In Scope
- **P1** Token-Fundament vervollständigen (`useTheme.ts`).
- **P2** Shared-Primitives (`src/components/ui/`): `Button`, `Card`, `Badge`, `StatusBanner`, `BottomSheet`; `ScreenHeader` erweitern.
- **P3** Konkrete Bug-Fixes: `ErrorBoundary` theme-aware; Dark-Mode-Divider; semantische Surface-Tokens; `live`-Farbtoken; toter Settings-Group-Border.
- **P4** Kern-Migration der sichtbarsten Drift: einheitlicher `screenTitle`; Loading auf `Skeleton` vereinheitlichen; Detail-Not-Found/Empty über `EmptyState`; Banner/Sheets auf die Primitives umstellen.
- **P5** Lint-Gate: ESLint + Regel gegen rohe numerische `fontSize`/`borderRadius` in Styles.

### Out of Scope (spätere Pakete / bewusst verschoben)
- Blanket-Normalisierung aller Callsites (inkrementell, außerhalb dieses Pakets).
- Voller Accessibility-Pass (Labels/Roles/`accessibilityState`/Reduce-Motion/AA-Kontrast) — eigenes Paket. **Ausnahme:** `StatusBanner`/`BottomSheet` erhalten hier `accessibilityViewIsModal`/Rollen „gratis"; Haptik lebt in den Primitives (`Button`/`Chip`).
- Rendering-Performance/Virtualisierung — eigenes Paket.
- Onboarding-Politur, Collapsible-Animations-Vereinheitlichung (Low-Prio, außerhalb dieses Pakets).

---

## 3. Getroffene Entscheidungen

| # | Entscheidung | Wahl |
|---|---|---|
| E1 | Adoptions-Aggressivität | **System + Bugs + Lint + Kern-Migration** (kein Blanket-Rewrite; Off-Scale-Werte werden NICHT app-weit gesnappt) |
| E2 | ESLint-Regel-Schweregrad | **`warn` global** (die ~738 Alt-Verstöße blocken CI nicht), migrierte/neue Dateien bleiben sauber |
| E3 | `ErrorBoundary`-Fix | **Functional-Child, das `useTheme()` nutzt** (Klassen-Komponente rendert einen kleinen funktionalen Fallback) |
| E4 | Token-Ort | Tokens bleiben in `src/theme/useTheme.ts` (co-lokiert), erweitert — kein Datei-Split, minimale Churn |
| E5 | Primitives-Ort | Neuer Ordner `src/components/ui/`, ein File pro Primitive |
| E6 | Branch | Gestapelt auf `teilprojekt-1-stabile-basis` (T2 nutzt T1-Stände: Skeleton-Rendering, EmptyState-Nutzung, entfernter Static-Actor-Zweig) |

---

## 4. P1 — Token-Fundament vervollständigen

**Problem.** `typography`/`spacing`/`radii` existieren in `useTheme.ts:16-47`, werden aber nirgends genutzt; die Skala deckt nicht ab, was die UI real braucht (kein `screenTitle`; ScreenHeader nutzt 17px ohne Token; Overview-Titel 26, Diskurs 28, Profil 22).

**Ansatz.**
1. Typografie um die real gebrauchten Rollen erweitern und in eine klare Hierarchie bringen: `screenTitle` (EINE Hero-Größe für alle Tab-/Detail-Titel — Vorschlag 26 mit passendem lineHeight/letterSpacing), `screenHeaderTitle` (17px, das ScreenHeader schon nutzt), `eyebrow` (11px, uppercase-tauglich, für Section-Tags/„IM DISKURS"). Bestehende `display`/`hero`/`title`/`heading`/`body*`/`small*`/`tiny*`/`serif*` bleiben, werden aber konsolidiert, sodass keine Rolle mehrere Größen hat.
2. `radii`/`spacing` um fehlende real gebrauchte Stufen ergänzen (z. B. `radii.card` falls 10/12/14 divergieren — auf eine Kartenradius-Stufe einigen).
3. Tokens bleiben `as const` und werden aus `useTheme.ts` exportiert (E4).

**Betroffen.** `src/theme/useTheme.ts`.

**Akzeptanzkriterien.** Für jede in P4 migrierte Rolle existiert genau ein Token; `screenTitle` deckt die Tab-/Detail-Titel ab; `tsc` sauber; Token-Objekt bleibt typsicher (`as const`).

---

## 5. P2 — Shared-Primitives (`src/components/ui/`)

**Problem.** Es gibt keine `Button`/`Card`/`Badge`/`BottomSheet`-Primitive, daher wird jedes Element pro Verwendung mit driftenden Werten neu gebaut (CTAs mit radius 10/12/14, 5+ hand-gerollte Sheets mit Scrim 0.4/0.45, Badge-Pills mit radius 3/4/10/12). Warn-/Error-Banner nutzen die **blaue** Info-Fläche mit rotem/amber Akzent (semantisch falsch).

**Ansatz.** Schlanke, fokussierte Primitives, jedes eine Datei, jedes zieht Werte NUR aus Tokens + Theme:
- **`Button`** — `variant: 'primary'|'secondary'|'ghost'`, optional `size`; besitzt Radius/Padding/Pressed-State und feuert `haptics.*` im `onPress`-Wrapper.
- **`Card`** — Surface + Radius + optionaler Border (Theme-durchgereicht).
- **`Badge`** — `tone: 'neutral'|'info'|'warn'|'error'|'success'|'live'`; reine Mapping-Funktion `badgeToneStyle(tone, colors)` (unit-testbar) für bg/fg.
- **`StatusBanner`** — `tone: 'info'|'warn'|'error'|'success'`; reine Mapping-Funktion `bannerToneSurface(tone, colors)` → korrektes Surface+Akzent-Paar (nutzt die neuen Surface-Tokens aus P3). Ersetzt die 4 hand-gerollten Banner (`BackendStatusBanner`, `FreshnessIndicator`-StaleWarning, Diskurs-warnBox). Setzt `accessibilityRole`/Live-Region wo sinnvoll.
- **`BottomSheet`** — besitzt Scrim-Opacity, Drag-Handle, Radius, Safe-Area-Padding, `accessibilityViewIsModal`, Overlay-Dismiss mit Label. Ersetzt die hand-gerollten Sheets (FocusSheet, FreshnessIndicator, MethodologyInfo, CorrectionButton, SourceTreeSheet) — in P4 werden die Call-Sites umgestellt.
- **`ScreenHeader` erweitern** — optionale `rightActions?: ReactNode` und optionales `backLabel?: string`, sodass die Detail-Screens (topic/actor/diskurs) den geteilten Header nutzen statt eigene zu bauen.

**Betroffen.** neu: `src/components/ui/{Button,Card,Badge,StatusBanner,BottomSheet}.tsx`, `src/components/ui/tone.ts` (reine Mapper); geändert: `src/components/ScreenHeader.tsx`.

**Akzeptanzkriterien.** Jedes Primitive rendert ausschließlich aus Tokens/Theme (kein rohes numerisches `fontSize`/`borderRadius`); `badgeToneStyle`/`bannerToneSurface` sind reine, RN-freie Funktionen mit Unit-Tests; `BottomSheet` setzt `accessibilityViewIsModal`; `ScreenHeader` bleibt abwärtskompatibel (bestehende Nutzer ohne neue Props unverändert).

---

## 6. P3 — Konkrete Bug-Fixes

**Problem & Ansatz.**
1. **ErrorBoundary Dark-Mode** (`src/components/ErrorBoundary.tsx:3,33-49`): importiert hart `lightColors` → im Dark-Mode blendend weißer Crash-Screen. **Fix (E3):** Fallback-UI in eine kleine funktionale Komponente `ErrorFallback` auslagern, die `useTheme()` nutzt; die Klassen-`ErrorBoundary` rendert `<ErrorFallback onReset={this.reset} error={…} />`. Nutzt `Button` (P2) für „Erneut versuchen".
2. **Dark-Mode-Divider** (`app/topic/[id].tsx:422`, `src/components/topic/DataGapsSection.tsx:39`): `rgba(0,0,0,0.06)` → `colors.borderTertiary`. Grep nach weiteren `rgba(0,0,0`/`rgba(255,255,255` als Fixfarben und über Theme routen.
3. **Semantische Surface-Tokens** (`src/theme/colors.ts`): `bgWarn` (amber50), `bgError` (coral50), `bgSuccess` (teal50) für Light+Dark zu `ColorScheme` hinzufügen (die coral50/amber50/teal50-Werte existieren bereits als Paar-Tints). `StatusBanner` nutzt diese.
4. **`live`-Farbtoken** (`src/theme/colors.ts`): Light+Dark-Paar hinzufügen; roher `#d22` in `LiveBanner.tsx:74`/`FreshnessIndicator.tsx:30` ersetzen.
5. **Toter Settings-Group-Border** (`app/(tabs)/profil.tsx:103`): `styles.list` `{}` bekommt einen echten Container (Rounded-Border via `borderTertiary` + `overflow:hidden`, oder `bgSecondary`-Füllung) ODER der inerte `borderColor` wird entfernt — Entscheidung: echten Container geben (bessere Gruppierung). Verwaiste `heuteBtn*`-Styles entfernen.

**Betroffen.** `src/components/ErrorBoundary.tsx`, `src/theme/colors.ts`, `app/topic/[id].tsx`, `src/components/topic/DataGapsSection.tsx`, `src/components/LiveBanner.tsx`, `src/components/FreshnessIndicator.tsx`, `app/(tabs)/profil.tsx`.

**Akzeptanzkriterien.** Kein `lightColors`-Direktimport mehr in `ErrorBoundary` (theme-aware, kein Weiß-Flash im Dark-Mode — Device-Check); keine `rgba(0,0,0,0.06)`-Fixdivider mehr; `bgWarn/bgError/bgSuccess/live` in `ColorScheme` (Light+Dark); Settings-Gruppen haben sichtbaren Container; `tsc` sauber.

---

## 7. P4 — Kern-Migration (sichtbarste Drift)

**Problem & Ansatz.** Nur die auffälligste Inkonsistenz migrieren (kein Callsite-Massen-Rewrite):
1. **Einheitlicher Screen-Titel:** `screenTitle`-Token auf die Tab-/Detail-Hero-Titel anwenden (Overview 26, Diskurs 28, Profil 22, topic 26, actor 24, diskurs 28 → EIN Token). `ScreenHeader`-Titel bleibt `screenHeaderTitle` (17).
2. **Loading vereinheitlichen:** Auf `Skeleton`/`TileSkeleton` überall dort, wo Inhalt lädt. Overview nutzt Skeletons bereits (T1). Umzustellen: Diskurs-Tab + Diskurs-Detail (aktuell `ActivityIndicator`), Akteure-Tab-Loading (aktuell Text-in-Box). Ad-hoc-Spinner/Text zurückbauen.
3. **Empty/Not-Found vereinheitlichen:** Detail-Screens (topic/actor/diskurs) für Not-Found/Empty über `EmptyState` statt nacktem `<Text>` (soweit T1 das nicht schon tat), mit Header + funktionierendem Back + CTA.
4. **Banner/Sheets umstellen:** `BackendStatusBanner`, `FreshnessIndicator`-Warn, Diskurs-warnBox → `StatusBanner`; die 5+ hand-gerollten Sheets → `BottomSheet`.
5. **Detail-Header:** topic/actor/diskurs auf den erweiterten `ScreenHeader` (P2) umstellen (entfernt die konkurrierenden Back-Idiome + triplizierten Header-Blöcke).

**Betroffen.** `app/(tabs)/index.tsx`, `app/(tabs)/diskurs.tsx`, `app/(tabs)/profil.tsx`, `app/topic/[id].tsx`, `app/actor/[id].tsx`, `app/diskurs/[id].tsx`, `app/diskurs/index.tsx`, `src/components/BackendStatusBanner.tsx`, `src/components/FreshnessIndicator.tsx`, `src/components/{FocusSheet,MethodologyInfo,CorrectionButton,topic/SourceTreeSheet}.tsx`.

**Akzeptanzkriterien.** Alle Tab-/Detail-Titel nutzen `screenTitle`; keine `ActivityIndicator`-Ad-hoc-Loadings mehr auf den migrierten Screens; Not-Found/Empty auf den Detail-Screens über `EmptyState`; die genannten Banner/Sheets nutzen die Primitives; migrierte Dateien enthalten kein rohes numerisches `fontSize`/`borderRadius` mehr (Lint-sauber); Verhalten unverändert (nur Darstellung vereinheitlicht) — Device-Check.

---

## 8. P5 — Lint-Gate

**Problem.** Nichts verhindert neue rohe `fontSize`/`borderRadius`-Werte; die Drift würde sofort zurückkehren.

**Ansatz.** ESLint einführen (`eslint` + `@typescript-eslint/parser` + `@typescript-eslint/eslint-plugin`, dev). Eine Regel via `no-restricted-syntax` (oder eine kleine lokale Regel), die numerische Literale als Wert von `fontSize`/`borderRadius` in Objekt-Literalen verbietet — mit Message, die auf die Tokens verweist. **Schweregrad `warn` global (E2)**, sodass die ~738 Alt-Verstöße CI nicht blocken; die in P2/P3/P4 angefassten Dateien werden sauber gemacht. Zusätzlich `eslint-plugin-unused-imports` aktivieren (fängt tote Imports — kostenloser Zusatznutzen aus dem Audit). Ein `npm run lint`-Script.

**Betroffen.** neu: `.eslintrc.{cjs,json}` (bzw. `eslint.config.js`), `package.json` (Script + devDeps), evtl. `.eslintignore` (backend/ hat eigene Welt; node_modules).

**Akzeptanzkriterien.** `npm run lint` läuft; die Regel meldet rohe `fontSize`/`borderRadius` als `warn`; die migrierten/neuen Dateien erzeugen **keine** dieser Warnungen; die Regel selbst hat einen Fixture-Test (ein Positiv- und ein Negativ-Beispiel).

---

## 9. Neue Dependencies (dev, begründet)

| Paket | Zweck |
|---|---|
| `eslint` + `@typescript-eslint/parser` + `@typescript-eslint/eslint-plugin` | P5 Lint-Gate |
| `eslint-plugin-unused-imports` | tote Imports fangen (Audit-Zusatznutzen) |
| `eslint-plugin-react` / `eslint-plugin-react-hooks` (optional) | React-Hooks-Regeln (deps-Arrays) — nur falls schlank integrierbar |

Keine neuen Runtime-Dependencies. Primitives nutzen nur bestehende (`react-native`, `react-native-safe-area-context`, `expo-haptics`, `react-native-svg` via `Icon`).

---

## 10. Testing / Verifikation

- **Unit-testbar (RN-frei, via `tsx --test`):** `bannerToneSurface(tone, colors)` und `badgeToneStyle(tone, colors)` (reine Mapper in `src/components/ui/tone.ts`) — jeder Tone liefert das erwartete Surface/Akzent-Paar; die Token-Objekte behalten ihre Form. Die ESLint-Regel: ein Fixture, das einen rohen `fontSize`-Wert flaggt und einen Token-Wert nicht.
- **`tsc --noEmit`** (Front-Root) bleibt 0 Fehler; **`npm run lint`** meldet nur Alt-Verstöße (warn), keine auf migrierten Dateien.
- **Manuelle Device-Checkliste (für einen Menschen/Agent mit laufender App):**
  1. Dark-Mode: jeder in P4 migrierte Screen + der `ErrorBoundary`-Crash-Screen (absichtlich einen Fehler auslösen) — kein Weiß-Flash, korrekte Divider.
  2. `StatusBanner` in allen 4 Tones (offline/demo/stale/success) — korrekte Surface-Farbe (kein Rot-auf-Blau).
  3. `BottomSheet`: FocusSheet/Methodology/Correction/SourceTree öffnen/schließen — Scrim, Handle, Safe-Area, Dismiss.
  4. `screenTitle` visuell konsistent über Tabs + Details.
  5. Loading: Diskurs-Tab/-Detail zeigen Skeletons statt Spinner.
  6. Buttons: Pressed-State + Haptik.

---

## 11. Risiken & Notizen

- **Unverifiziertes Visuelles (Hauptrisiko):** Migration/Tokens ändern Darstellung; ohne Device-Render bleibt die visuelle Korrektheit bis zur manuellen Checkliste offen. Deshalb E1 (kein Blanket-Rewrite) — die Änderungsfläche ist bewusst begrenzt.
- **`screenTitle`-Vereinheitlichung** ändert einige Titelgrößen sichtbar (z. B. Profil 22→26). Beabsichtigt (Konsistenz), aber ein bewusster visueller Eingriff — in der Checkliste prüfen.
- **T1-Reconciliation:** T1 hat einige Zielstellen bereits berührt (Overview-Skeletons, `EmptyState` in `frische`, entfernter Static-Actor-Zweig). Die Umsetzung reconciled gegen den AKTUELLEN Stand, nicht gegen die Pre-T1-Audit-Snippets.
- **ESLint-Integration in einem Expo/TS-Projekt** kann Parser-/Config-Feinheiten haben (flat vs legacy config, TS-Parser). Task 0 des Plans richtet das isoliert ein und verifiziert an einem Fixture, bevor die Regel scharf gestellt wird.

---

## 12. Reihenfolge & Definition of Done

**Reihenfolge:** P5-Setup (Lint-Harness, aber Regel erst `warn`) → P1 (Tokens) → P2 (Primitives + tone-Mapper + Tests) → P3 (Bug-Fixes, nutzen Primitives/Tokens) → P4 (Kern-Migration, nutzt alles) → P5 scharf (Regel aktiv `warn`, migrierte Dateien sauber).

**Definition of Done:**
- Tokens vervollständigt und in den migrierten Surfaces genutzt (Grep: `typography.`/`spacing.`/`radii.` > 0 Verwendungen).
- Shared-Primitives existieren, sind token-basiert, `tone`-Mapper unit-getestet grün.
- Alle P3-Bugs behoben (ErrorBoundary theme-aware, Divider, Surface-Tokens, live-Token, Settings-Border).
- P4-Migration umgesetzt; migrierte Dateien Lint-sauber.
- `npm run lint` läuft; Regel meldet Alt-Verstöße als `warn`.
- `tsc --noEmit` (Front) 0 Fehler; bestehende Tests + neue tone/lint-Tests grün.
- Manuelle Device-Checkliste dokumentiert und dem Menschen zur Ausführung übergeben.
