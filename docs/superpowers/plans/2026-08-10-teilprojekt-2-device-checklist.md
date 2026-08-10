# Teilprojekt 2 — Device-Verifikations-Checkliste

Der Design-System-Umbau wurde per `tsc` (0 Fehler), Unit-Tests (114/114, u. a. die tone-Mapper) und ESLint (warn-only, exit 0) verifiziert — aber **nichts wurde in dieser Session auf einem Gerät gerendert**. Diese Checkliste ist für einen Menschen/Agent mit laufender App (`npx expo start`), idealerweise auf einem kleinen Gerät (iPhone-SE-Klasse) UND mit vergrößerter Systemschrift, in **Hell- und Dunkel-Modus**.

**Umfang (ehrlich):** Lint-hart abgesichert (`error`) sind nur die neuen Primitives (`src/components/ui/*`) + Token-/Tone-Dateien. Auf den migrierten *Screens* wurden nur die konkret angefassten Elemente umgestellt (Haupt-Titel, Banner, Sheets, Header, die genannten Bug-Stellen); der Rest der ~738 hartkodierten `fontSize`/`borderRadius` bleibt bewusst bestehen (kein Blanket-Rewrite, E1) und wird von ESLint nur **gewarnt** (nicht geblockt), zum inkrementellen Abbau. „Token-Adoption 0→26+" heißt: das System wird jetzt genutzt — **nicht**: jede migrierte Datei ist rohwertfrei.

## Kritisch (mögliche Regressionen)

- [ ] **Dark-Mode Crash-Screen (ErrorBoundary):** Im Dunkel-Modus absichtlich einen Render-Fehler auslösen → der Fallback ist **dunkel** (kein weißer Blitz), Text lesbar, „Erneut versuchen"-Button funktioniert und stellt die App wieder her.
- [ ] **BottomSheet bei langem Inhalt:** Auf einem kleinen Gerät / mit großer Schrift die inhaltsreichen Sheets öffnen — **FocusSheet** (16 Chips), **MethodologyInfo**, **SourceTreeSheet** (viele Quellen), **CorrectionButton** (Formular mit Textfeld). Der Inhalt **scrollt** innerhalb des Sheets; die Aktions-Buttons unten (Filter anwenden / Schließen / Einreichen) bleiben erreichbar; der Scrim oben bleibt sichtbar und **antippbar zum Schließen** (iOS hat keinen Hardware-Back). Speziell **CorrectionButton mit aufgeklappter Tastatur**: Textfeld + „Einreichen" bleiben über der Tastatur erreichbar (KeyboardAvoidingView).
- [ ] **StatusBanner-Flächen:** offline (→ error/coral), Demo-Modus (→ warn/amber), Stale-Warnung (→ warn), Diskurs-„rote Flaggen" (→ error). Jeweils die **richtige** Flächenfarbe (kein Rot/Amber auf Blau) in Hell UND Dunkel.

## Wichtig

- [ ] **Dark-Mode-Divider:** Auf `topic/[id]` (Confidence-/Read-Aloud-Zeile), DataGaps-Sektion, `bookmarks`, `petitionen` — die feinen Trennlinien sind im Dunkel-Modus **sichtbar** (nicht verschwunden).
- [ ] **Live-Dot-Farbe:** LiveBanner + FreshnessIndicator + `frische` „red"-Status — der Live-/Realtime-Punkt nutzt die `live`-Tokenfarbe, in beiden Themes sauber.
- [ ] **Einheitlicher Screen-Titel:** Overview / Diskurs / Profil / topic / actor / diskurs-Detail — alle Haupt-Titel **gleiche Größe/Gewicht** (screenTitle). Insbesondere Profil (vorher 22) wirkt jetzt größer (26) — beabsichtigt, aber prüfen, dass es stimmig aussieht.
- [ ] **Loading = Skeleton:** Diskurs-Tab und Diskurs-Detail zeigen beim Laden **Skeletons** (keine rotierenden Spinner mehr).
- [ ] **Not-Found = EmptyState:** Ein nicht existierendes topic/actor/diskurs öffnen → **EmptyState** mit Titel/Body und funktionierendem Zurück (kein nackter Text-Fetzen).
- [ ] **Detail-Header konsistent:** Auf topic/actor/diskurs-Detail: der Zurück-Button + die Rechts-Aktionen (Teilen / Folgen / Live-Refresh) sind über die drei Screens **konsistent** platziert und **alle Aktionen funktionieren** (Teilen öffnet Share-Sheet, Folgen toggelt, Live-Refresh lädt).
- [ ] **Settings-Gruppen:** Profil-Einstellungsgruppen haben jetzt einen **sichtbaren umrandeten Container** (nicht mehr frei schwebende Zeilen).

## Sekundär / Politur

- [ ] **Button-Primitive:** Pressed-State dimmt, Haptik feuert, disabled ist nicht-interaktiv und gedimmt (primary/secondary/ghost).
- [ ] **BackendStatusBanner Demo-Text:** Der Hinweis auf `EXPO_PUBLIC_API_BASE_URL` hat die frühere **Fett-Hervorhebung verloren** (StatusBanner-`body` ist Plain-Text) — kosmetisch; falls gewünscht, später ein `emphasis`-Prop nachrüsten.
- [ ] **Sheet-Einrückung:** Der migrierte Sheet-Inhalt ist im Quelltext ~6-8 Spaces über-eingerückt (kein Prettier konfiguriert) — rein kosmetische Code-Schuld, kein Laufzeit-Effekt.

## Nicht in diesem Paket (Follow-ups aus dem Audit)

- Blanket-Normalisierung der ~738 hartkodierten `fontSize` / ~274 `borderRadius` (ESLint warnt jetzt darauf — inkrementell abbauen).
- Voller Accessibility-Pass (Labels/Roles/State/Reduce-Motion/AA-Kontrast) — eigenes Paket.
- Rendering-Performance/Virtualisierung — eigenes Paket.
- `diskurs/[id]` und `politician/[id]` haben im **Ladezustand** (noch) keinen Zurück-Button (vor-bestehend). `politician/[id]` wurde nachträglich auf `ScreenHeader`+`Skeleton` migriert, sodass die Header-Divergenz (zwei Zurück-Idiome) behoben ist.
- „Unified Loading" ist nur teilweise: `akteure-list`/`medien` nutzen noch `ActivityIndicator` (plan-fremd).
