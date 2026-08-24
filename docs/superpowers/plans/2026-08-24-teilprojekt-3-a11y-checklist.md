# Teilprojekt 3 — Accessibility Device-Checkliste

Der a11y-Pass wurde per `tsc` (0 Fehler), Unit-Test (`contrastRatio`, 116/116) und ESLint (exit 0) verifiziert — aber **Screenreader, Kontrast und Dynamic Type wurden hier nicht auf einem Gerät geprüft**. Diese Checkliste ist für einen Menschen/Agent mit laufender App, mit **VoiceOver (iOS) bzw. TalkBack (Android)**, in Hell- und Dunkel-Modus.

**Umfang (ehrlich):** Systematisch-gezielt (E1) — Reduce-Motion, Kontrast, a11y-Props auf den Schlüssel-Controls, gezielte Dynamic-Type-Guards. **Kein** vollständiger Dynamic-Type-/`allowFontScaling`-Audit; Fokus-Order in allen Flüssen bleibt offen.

## Kritisch

- [ ] **Reduce-Motion (System-Einstellung AN):** Kein Pulsieren mehr bei — Live-Indicator-Punkt, Live-Banner-Punkt, Skeleton-Shimmer (beim Laden), Urgency-Realtime-Puls. Die Punkte bleiben **sichtbar** (statisch), nur die Animation ist aus. Danach Einstellung wieder AUS → Puls kehrt zurück.
- [ ] **Kontrast (Hell-Modus):** Kleine Metadaten (Timestamps, Section-Tags, Quellen-Tiers, Counts) und die 4 inaktiven Tab-Labels sind **lesbar** (nicht mehr zu blass). Nicht zu dunkel/plump wirken.

## Screenreader (VoiceOver/TalkBack) — Name + State

- [ ] **Chips** (Benachrichtigungen Wochentag/Stunde, Korrektur-Gründe, Fokus Themen/Quellen): jeder Chip kündigt **Label + ausgewählt/nicht ausgewählt** an; Auswahl feuert Haptik + toggelt.
- [ ] **Deaktivierte Digest-Chips:** Wenn Push global AUS ist, kündigen die Wochentag/Stunde-Chips als **deaktiviert** an, feuern **keine** Haptik und lösen nichts aus (gedimmt).
- [ ] **Folgen-Toggle** (Thema + Akteur): kündigt als **Button mit ausgewähltem State** + richtigem Label an („Thema folgen"/„nicht mehr folgen", analog Akteur); Haptik feuert auf beiden. (Hinweis: der Akteur-Folgen-Button ist NEU — vorher gab es keinen; er nutzt den bestehenden `toggleActor`-Store.)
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
