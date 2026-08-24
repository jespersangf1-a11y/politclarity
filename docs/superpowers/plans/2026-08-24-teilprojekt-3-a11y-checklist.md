# Teilprojekt 3 — Accessibility Device-Checkliste

Der a11y-Pass wurde per `tsc` (0 Fehler), Unit-Test (`contrastRatio`, 116/116) und ESLint (exit 0) verifiziert — aber **Screenreader, Kontrast und Dynamic Type wurden hier nicht auf einem Gerät geprüft**. Diese Checkliste ist für einen Menschen/Agent mit laufender App, mit **VoiceOver (iOS) bzw. TalkBack (Android)**, in Hell- und Dunkel-Modus.

**Umfang (ehrlich):** Systematisch-gezielt (E1) — Reduce-Motion, Kontrast, a11y-Props auf den Schlüssel-Controls, gezielte Dynamic-Type-Guards. **Kein** vollständiger Dynamic-Type-/`allowFontScaling`-Audit; Fokus-Order in allen Flüssen bleibt offen.

## Kritisch

- [ ] **Reduce-Motion (System-Einstellung AN):** Kein Pulsieren mehr bei — Live-Indicator-Punkt, Live-Banner-Punkt, Skeleton-Shimmer (beim Laden), Urgency-Realtime-Puls. Die Punkte bleiben **sichtbar** (statisch), nur die Animation ist aus. Danach Einstellung wieder AUS → Puls kehrt zurück.
- [ ] **Kontrast (Hell-Modus):** Kleine Metadaten (Timestamps, Section-Tags, Quellen-Tiers, Counts) und die 4 inaktiven Tab-Labels sind **lesbar** (nicht mehr zu blass). Nicht zu dunkel/plump wirken.

## Screenreader (VoiceOver/TalkBack) — Name + State

- [ ] **Chips** (Benachrichtigungen Wochentag/Stunde, Korrektur-Gründe, Fokus Themen/Quellen): jeder Chip kündigt **Label + ausgewählt/nicht ausgewählt** an; Auswahl feuert Haptik + toggelt.
- [ ] **Deaktivierte Digest-Chips:** Wenn Push global AUS ist, kündigen die Wochentag/Stunde-Chips als **deaktiviert** an, feuern **keine** Haptik und lösen nichts aus (gedimmt).
- [ ] **Folgen-Toggle** (Thema + Akteur): kündigt als **Button mit ausgewähltem State** + richtigem Label an („Thema folgen"/„nicht mehr folgen", analog Akteur); Haptik feuert auf beiden. (Hinweis: der Akteur-Folgen-Button ist NEU.)
- [ ] **Ende-zu-Ende Folgen:** ein Thema UND einen Akteur folgen → **Folgen-Tab** öffnen → beide erscheinen in der Liste (der Tab liest jetzt Live-Daten statt der zuvor leeren statischen Maps; Pull-to-Refresh lädt neu).
- [ ] **Switches** (Benachrichtigungen): jeder Schalter kündigt seinen **Namen** (Zeilentitel) an, nicht nur „Schalter, an/aus".
- [ ] **Suchfeld** kündigt „Suche nach Themen und Akteuren" + Rolle Suche an; **Korrektur-Textfeld** kündigt „Details zur Korrektur" an.
- [ ] **Listen-Zeilen/Karten** (Suchergebnisse, Akteur-/Quellen-/Related-Rows, Diskurs-Karten) werden als **Button** angesagt; kein „größer-als" wird vorgelesen (das `›` ist dekorativ).
- [ ] **Setting-Rows** (Profil) kündigen **Titel + aktuellen Wert** an (z. B. „Erscheinungsbild, Dunkel").
- [ ] **SectionGroup** (Themen-Detail-Akkordeons) kündigt **Titel + korrekten Auf-/Eingeklappt-State** an (vorher rückwärts).
- [ ] **Quellen-Frische** (`SourceFreshness`) spricht den **Status als Wort** (frisch/alternd/veraltet), nicht nur Punktfarbe.
- [ ] **Icon-only Teilen-Buttons** (Thema/Diskurs) kündigen „Thema teilen"/„Diskurs teilen" an.
- [ ] **Dekorative Icons** erzeugen keine Streu-Fokusstops beim Durchwischen.

## Dynamic Type (größte System-Schriftstufe)

- [ ] **Avatar-Initialen** clippen nicht im festen Kreis (auf max. Skalierung begrenzt).
- [ ] **Tab-Bar-Labels** clippen/überlappen nicht.
- [ ] **Badges** (Pills) clippen nicht.
- [ ] **Body-Text skaliert weiterhin** normal (nur die fixen Rahmen sind begrenzt).

## Nicht in diesem Paket (Follow-ups aus dem Audit)

- Vollständiger Dynamic-Type-/`allowFontScaling`-Audit; Fokus-Order/`accessibilityViewIsModal` außerhalb der T2-`BottomSheet`s.
- Weitere icon-only Buttons außerhalb der geprüften Fläche (falls vorhanden).
- `FilterChips` + Theme-Radiogruppe waren bereits korrekt (nicht angefasst).
- **Kontrast auf `bgTertiary`** (der hellste dunkle Pressed-State-Untergrund) ist bewusst NICHT garantiert (`textTertiary` ≈ 4,3-4,5:1 dort) — nur transient beim Drücken sichtbar. Persistente Flächen (`bgPrimary`/`bgCanvas`/`bgSecondary`) sind AA-abgesichert.
- **`medien.tsx`/`bibliothek.tsx`-Chips** nutzen noch hand-gerollte Chips (bräuchten `SelectableChip` mit Icon-/Size-Support) — nächster Schritt.

## Visuelle Regression (durch die Chip-Konsolidierung)

Die Umstellung auf `SelectableChip` ist auch eine visuelle Änderung — kurz gegenprüfen:
- [ ] Fokus-Chips: früher mit Häkchen-Icon bei Auswahl, jetzt gefüllt (ohne Häkchen) — akzeptabel?
- [ ] Korrektur-Grund-Chips: früher blauer Akzent (`bgInfo`), jetzt monochrom gefüllt — akzeptabel?
- [ ] Nicht ausgewählte Chips: früher transparent, jetzt `bgSecondary`-gefüllt.
