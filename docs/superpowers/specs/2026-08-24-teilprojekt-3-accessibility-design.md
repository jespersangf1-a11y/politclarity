# Teilprojekt 3 — Accessibility-Pass

**Datum:** 2026-08-24
**Status:** Design zur Freigabe
**Kontext-Quelle:** Qualitäts-Audit vom 2026-07-19 (Dimension „Accessibility"), Workstream „Accessibility & interaction-feedback pass"
**Branch:** `teilprojekt-3-accessibility` (gestapelt auf `teilprojekt-2-design-system`)

---

## 1. Kontext & Ziel

POLITclarity hat a11y-Grundlagen (viele Pressables mit Role/Label, `FilterChips` und die Theme-Radiogruppe mit `accessibilityState`), aber die Abdeckung ist ungleich: Icon-only-Controls ohne Namen, native `Switch`es ohne Label, Toggles/Chips ohne State, ein `textTertiary`, das im Hell-Modus AA-Kontrast verfehlt (~3,5:1 — betrifft viel Metadaten-Text UND 4/5 Tab-Labels), und vier Endlos-Pulse-Animationen, die die Reduce-Motion-Einstellung ignorieren.

**Ziel:** Ein systematisch-gezielter a11y-Pass, der die Systemschwächen an der Wurzel behebt (Reduce-Motion-Hook, Kontrast-Token, geteilte a11y-Controls) statt Props überall einzeln zu streuen, plus einen Sweep über die Schlüssel-Controls und gezielte Dynamic-Type-Guards.

**Nicht-Ziel:** Ein kompletter Dynamic-Type-Audit (jede fixe Texthöhe / flächendeckendes `allowFontScaling`); Fokus-Order-Überarbeitung in allen Flüssen; visuelles Redesign. Sheet-Modal-Fokus ist bereits durch T2 (`BottomSheet` mit `accessibilityViewIsModal` + Dismiss-Label) abgedeckt.

**Wichtige Einschränkung:** Screenreader (VoiceOver/TalkBack), Kontrast und Dynamic Type sind in dieser Umgebung **nicht verifizierbar** (kein Gerät/Render). Verifikation stützt sich auf einen **unit-getesteten Kontrast-Helper**, `tsc` + Code-Review, und eine **Screenreader-/Device-Checkliste** als Liefergegenstand.

---

## 2. Scope

### In Scope
- **P1** Reduce-Motion-Hook + Anwendung auf die 4 Pulse-Loops.
- **P2** Kontrast-Fix `textTertiary` (Hell) + reiner `contrastRatio`-Helper mit Unit-Test.
- **P3** Geteilte a11y-Controls (`SelectableChip`, `FollowButton`) + Props-Sweep (Switches, Inputs, Listen-Zeilen, Setting-Rows).
- **P4** Nicht-visuelle Bedeutung: `SectionGroup`-Label-Fix, `SourceFreshness` Status-Wort, dekorative SVGs verstecken.
- **P5** Gezielte Dynamic-Type-Guards (Avatar/Badges/Tab-Bar).

### Out of Scope
- Vollständiger Dynamic-Type-/`allowFontScaling`-Audit.
- Reduce-Motion für zukünftige/nicht-Loop-Transitions (nur die 4 bestehenden Loops).
- `FilterChips` und die Theme-Radiogruppe (haben bereits korrekten `accessibilityState`).
- Rendering-Performance, Freshness-Neuarchitektur, Typ-Vertrag — eigene Pakete.

---

## 3. Getroffene Entscheidungen

| # | Entscheidung | Wahl |
|---|---|---|
| E1 | Umfang | **Systematisch-gezielt** (kein voller Dynamic-Type-Audit) |
| E2 | `textTertiary` Hell | **`#6d6c67`** (~4,6:1); Dunkel bleibt `#8a8983`, außer der Kontrast-Test schlägt fehl → dann aufhellen |
| E3 | `SelectableChip`-Semantik | `accessibilityRole="button"` + `accessibilityState={{selected}}` (robuste RN-Semantik statt `radio`) |
| E4 | Primitives-Ort | `src/components/ui/` (wie T2) |
| E5 | Reduce-Motion-Verhalten | Loop überspringen + statische Voll-Opazität (kein Fade), nicht bloß langsamer |
| E6 | Branch | Gestapelt auf `teilprojekt-2-design-system` (nutzt T2-Button/Tokens) |

---

## 4. P1 — Reduce-Motion

**Problem.** `AccessibilityInfo`/Reduce-Motion wird nirgends abgefragt; vier Komponenten laufen unendliche `Animated.loop`-Opacity-Pulse unabhängig von der OS-Einstellung: `LiveIndicator.tsx`, `LiveBanner.tsx`, `Skeleton.tsx` (Shimmer — läuft seit T2 bei jedem Laden), `FreshnessIndicator.tsx` (UrgencyBadge-Realtime-Puls). WCAG 2.3.3.

**Ansatz.** Neuer Hook `src/hooks/useReducedMotion.ts`: liest `AccessibilityInfo.isReduceMotionEnabled()` initial und abonniert das `reduceMotionChanged`-Event (Cleanup beim Unmount), gibt `boolean` zurück. In den vier Komponenten: wenn `true`, `loop.start()` überspringen und die animierte Opacity auf einen statischen Vollwert setzen (Punkt sichtbar, kein Pulsieren; Skeleton: statischer Tint statt Shimmer).

**Betroffen.** neu `src/hooks/useReducedMotion.ts`; `src/components/{LiveIndicator,LiveBanner,Skeleton,FreshnessIndicator}.tsx`.

**Akzeptanzkriterien.** Hook liefert den korrekten Wert und reagiert auf Änderung (Device-Check); bei aktivem Reduce-Motion pulsiert keine der vier Komponenten (Opacity statisch); `tsc` sauber. (Hook selbst nutzt RN-API → nicht via `tsx` unit-testbar; Review + Device.)

---

## 5. P2 — Kontrast

**Problem.** `textTertiary #8a8983` auf hellen Flächen (`bgPrimary #ffffff`/`bgCanvas #f1efe8`) ≈ 3,5:1 — unter AA 4,5:1. Angewandt auf viel kleine Metadaten (Timestamps, Section-Tags, Quellen-Tiers, Counts, Placeholder) UND `tabBarInactiveTintColor` (`app/(tabs)/_layout.tsx`), also 4/5 Tab-Labels dauerhaft unter Kontrast.

**Ansatz.**
1. Reiner Helper `src/theme/contrast.ts`: `contrastRatio(fg: string, bg: string): number` (WCAG-Relative-Luminanz aus Hex; RN-frei, `tsx`-testbar).
2. `lightColors.textTertiary` → `#6d6c67`. `darkColors.textTertiary` prüfen; falls < 4,5:1 auf `bgPrimary`(dunkel), leicht aufhellen.
3. Unit-Test `src/theme/contrast.test.ts`: `contrastRatio(textTertiary, bgPrimary)` und `(textTertiary, bgCanvas)` ≥ 4,5 in BEIDEN Paletten; plus 2-3 bekannte Referenzwerte (z. B. `#000`/`#fff` = 21) zur Helper-Validierung.

**Betroffen.** neu `src/theme/contrast.ts`, `src/theme/contrast.test.ts`; `src/theme/colors.ts`.

**Akzeptanzkriterien.** `contrastRatio` korrekt (Referenzwerte stimmen); `textTertiary` erreicht ≥ 4,5:1 in beiden Themes (Test grün). **Hinweis:** dies ändert das Aussehen vieler kleiner Texte (dunkler) — beabsichtigt, Device-Check auf „nicht zu dunkel/plump".

---

## 6. P3 — Geteilte a11y-Controls + Props-Sweep

**Problem.** Icon-only-Buttons ohne Namen; `Switch`es ohne Label; Chips/Toggles ohne `accessibilityState`; Listen-Zeilen nicht als Button erkennbar; Inputs nur mit Placeholder; Setting-Rows ohne Wert.

**Ansatz.**
1. **`SelectableChip`** (`src/components/ui/SelectableChip.tsx`): Props `{ label, selected, onPress }`; besitzt `accessibilityRole="button"`, `accessibilityState={{ selected }}`, `haptics.select()` im Press, token-basierte Styles. Ersetzt die hand-gerollten Chips in `app/settings/notifications.tsx` (Wochentag/Stunde), `src/components/topic/CorrectionButton.tsx` (Gründe), `src/components/FocusSheet.tsx` (Themen/Quellen). `FilterChips` bleibt (hat schon State).
2. **`FollowButton`** (`src/components/ui/FollowButton.tsx`): Props `{ following, onPress, entity: 'thema'|'akteur' }`; `accessibilityRole="button"`, `accessibilityState={{ selected: following }}`, `accessibilityLabel` (`${following ? 'nicht mehr folgen' : 'folgen'}`), Icon+Label+Haptik konsistent. Ersetzt die Follow-Toggles in `app/topic/[id].tsx` und `app/actor/[id].tsx` (behebt auch die uneinheitliche Haptik).
3. **Props-Sweep** (kein neues Primitive nötig):
   - Icon-only-Buttons: sicherstellen, dass Share/Aktionen in `ScreenHeader.rightActions` (topic/diskurs, seit T2) ein `accessibilityLabel` haben; Konvention: jedes icon-only `Pressable` bekommt ein Label.
   - `Switch`es (`app/settings/notifications.tsx`): `accessibilityLabel` = Zeilentitel.
   - Inputs: `app/suche.tsx` Suchfeld (`accessibilityLabel` + `accessibilityRole="search"`), `CorrectionButton` Textarea (`accessibilityLabel`).
   - Listen-Zeilen/Karten: `accessibilityRole="button"` + knapper Label auf `suche.tsx` ResultRow, Detail-Karten (`topic/[id].tsx` Akteur-/Quellen-/Related-Rows, `actor/[id].tsx` Topic-Rows, `diskurs.tsx` Karten); das `›`-Glyph aus dem angesagten Text nehmen (dekoratives Icon).
   - `SettingRow` (`app/(tabs)/profil.tsx`): `accessibilityLabel` = `${title}, ${value}`.

**Betroffen.** neu `src/components/ui/{SelectableChip,FollowButton}.tsx`; geändert: `app/settings/notifications.tsx`, `src/components/topic/CorrectionButton.tsx`, `src/components/FocusSheet.tsx`, `app/topic/[id].tsx`, `app/actor/[id].tsx`, `app/suche.tsx`, `app/(tabs)/diskurs.tsx`, `app/(tabs)/profil.tsx`.

**Akzeptanzkriterien.** Screenreader kündigt Chips/Toggles mit Selected-State an; Switches mit Namen; Inputs mit Label; Listen-Zeilen als Button ohne „größer-als"-Vorlesen; Setting-Rows mit Wert (Device-Check). Migrierte Dateien Lint-sauber (keine neuen rohen Tokens); `tsc` sauber.

---

## 7. P4 — Nicht-visuelle Bedeutung

**Problem & Ansatz.**
1. **`SectionGroup`** (`src/components/topic/SectionGroup.tsx`): `accessibilityLabel` ist rückwärts formuliert (sagt „eingeklappt" wenn offen). Fix: Label = nur Titel; `accessibilityState={{ expanded: open }}` trägt den State (existiert bereits).
2. **`SourceFreshness`** (`src/components/FreshnessIndicator.tsx`): Status nur per Punktfarbe (teal/amber/coral). Fix: Status-Wort an den Text anhängen (z. B. „… · veraltet") ODER `accessibilityLabel` am Punkt.
3. **Dekorative SVGs** (`src/components/Icon.tsx`, `src/components/TrendArrow.tsx`): Default `importantForAccessibility="no-hide-descendants"` + `accessible={false}`; Opt-in-Label, wo ein Icon alleiniger Bedeutungsträger ist (dann übernimmt der Parent-Pressable-Label die Semantik).

**Betroffen.** `src/components/topic/SectionGroup.tsx`, `src/components/FreshnessIndicator.tsx`, `src/components/Icon.tsx`, `src/components/TrendArrow.tsx`.

**Akzeptanzkriterien.** `SectionGroup` sagt Titel + korrekten Expanded-State; Freshness-Status auch textlich/als Label; dekorative Icons erzeugen keine Streu-Fokusstops (Device-Check); `tsc` sauber; keine Regression bei Icon-Nutzung innerhalb gelabelter Pressables.

---

## 8. P5 — Dynamic Type (gezielt)

**Problem.** Kein `maxFontSizeMultiplier` irgendwo; `Avatar`-Initialen in fixem Kreis können bei großer Systemschrift überlaufen; 86px-Tab-Bar mit fontSize 10 kann clippen.

**Ansatz.** `maxFontSizeMultiplier` (oder gezieltes `allowFontScaling={false}`) NUR auf fixe Rahmen: `Avatar`-Initialen (`src/components/Avatar.tsx`), numerische Badges (`Badge` aus T2 — optional `maxFontSizeMultiplier`), Tab-Bar-Labels (`app/(tabs)/_layout.tsx`). Body-Layouts mit Padding/lineHeight bleiben skalierbar (nicht anfassen).

**Betroffen.** `src/components/Avatar.tsx`, `app/(tabs)/_layout.tsx`, evtl. `src/components/ui/Badge.tsx`.

**Akzeptanzkriterien.** Bei größter Systemschrift clippen Avatar-Initialen und Tab-Labels nicht (Device-Check); Body-Text skaliert weiterhin; `tsc` sauber.

---

## 9. Neue Dependencies

Keine. Alles über RN-Bordmittel (`AccessibilityInfo`, `accessibility*`-Props, `maxFontSizeMultiplier`). Der `contrastRatio`-Helper ist reines TS.

---

## 10. Testing / Verifikation

- **Unit-getestet (RN-frei, `tsx --test`):** `contrastRatio` (Referenzwerte + `textTertiary` ≥ 4,5:1 in beiden Themes). Das ist der einzige rein-logische Kern; der Rest ist RN-a11y-API.
- **`tsc --noEmit`** (Root) 0 Fehler; **`npm run lint`** keine neuen Warnungen auf angefassten Dateien; `ui/`-Primitives (`SelectableChip`/`FollowButton`) sind lint-hart (`error`-Regel aus T2).
- **Screenreader-/Device-Checkliste** (Liefergegenstand `docs/superpowers/plans/…-a11y-checklist.md`): VoiceOver/TalkBack-Walkthrough (Chips/Toggles/Switches/Inputs/Listen-Zeilen kündigen Name+State), Reduce-Motion-Toggle (kein Pulsieren), größte Dynamic-Type-Stufe (kein Clipping), Hell-Modus-Kontrast (Metadaten + Tab-Labels lesbar).

---

## 11. Risiken & Notizen

- **Unverifiziertes Screenreader-/Visuelles (Hauptrisiko):** a11y-Props und Kontrast lassen sich hier nicht mit VoiceOver/Kontrast-Tool prüfen — die Checkliste ist das Gate. Deshalb E1 (gezielt, keine flächendeckende Dynamic-Type-Änderung).
- **Kontrast-Änderung** verdunkelt viel kleinen Text sichtbar (beabsichtigt) — Device-Check, dass es stimmig bleibt.
- **T2-Reconciliation:** T2 hat Detail-Header auf `ScreenHeader.rightActions` migriert und `Button`/`BottomSheet` a11y verbessert; die Umsetzung reconciled gegen den AKTUELLEN Stand (z. B. Share-Button liegt jetzt in `rightActions`).
- **`FollowButton`/`SelectableChip`** ersetzen hand-gerollte Controls — Verhalten (Selektion/Toggle/Persistenz) muss 1:1 erhalten bleiben.

---

## 12. Reihenfolge & Definition of Done

**Reihenfolge:** P2-Helper+Kontrast (testbarer Kern zuerst) → P1 Reduce-Motion-Hook + Loops → P3 Primitives (`SelectableChip`/`FollowButton`) → P3 Props-Sweep (Consumer umstellen) → P4 nicht-visuelle Fixes → P5 Dynamic-Type-Guards → Checkliste.

**Definition of Done:**
- `contrastRatio`-Helper + Test grün; `textTertiary` erreicht AA in beiden Themes.
- Reduce-Motion-Hook vorhanden; alle 4 Loops respektieren ihn.
- `SelectableChip`/`FollowButton` existieren, token-basiert, lint-hart sauber; alle genannten Consumer umgestellt (Selected/Toggle-State exponiert), Verhalten unverändert.
- Props-Sweep umgesetzt (Switches/Inputs/Listen-Zeilen/Setting-Rows); `SectionGroup`/`SourceFreshness`/dekorative-SVG-Fixes umgesetzt.
- Dynamic-Type-Guards auf Avatar/Tab-Bar/Badges.
- `tsc` 0 Fehler; bestehende + neue Tests grün; Lint ohne neue Warnungen.
- Screenreader-/Device-Checkliste geschrieben und dem Menschen übergeben.
