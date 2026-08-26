# Merge- & Verifikations-Runbook — Teilprojekte 1–4

Diese Anleitung führt die vier Qualitäts-Pakete (T1 Backend/Client-Stabilität, T2 Design-System, T3 Accessibility, T4 Performance) sicher in `main` zusammen. Reihenfolge: **erst der Key, dann verifizieren, dann mergen.**

Alle vier Branches sind **gestapelt**:

```
main
 └─ teilprojekt-1-stabile-basis          (T1 — Backend-Härtung + Client-Stabilität)
     └─ teilprojekt-2-design-system      (T2 — Design-System)
         └─ teilprojekt-3-accessibility  (T3 — Accessibility)
             └─ teilprojekt-4-rendering-performance  (T4 — Performance)
```

`teilprojekt-4` enthält damit den gesamten Stack. Jedes Paket ist einzeln reviewt (per-Task + Opus-Whole-Branch), aber **nichts Visuelles wurde auf einem Gerät verifiziert** — die Device-Verifikation (Schritt 2) ist das eigentliche Gate.

---

## Schritt 0 — 🔴 SOFORT: DIP-Key rotieren (Sicherheit)

Der DIP-API-Key `I9FKdC2.hbfefNWCY336dL6x62vfwNKpoN2RZ1Q5Mb` ist im `initial`-Commit (`6bb9768`) — der liegt bereits auf GitHub `main`. Er ist damit **kompromittiert**, egal was noch passiert.

1. **Rotieren/widerrufen** im DIP-Portal (neuen Key beantragen). Das ist die eigentliche Fix — der alte Key ist auf GitHubs Servern und lässt sich nicht „un-leaken".
2. Neuen Key lokal in `backend/.env` (`DIP_API_KEY=...`) und als Deploy-Secret (Render/Fly) setzen. Der Code liest ihn seit T1 nur noch aus der Umgebung.
3. **Optional (Hygiene):** den alten Key aus der Git-History entfernen. Achtung — das schreibt ALLE Commit-SHAs neu und erfordert force-push aller Branches:
   ```bash
   # mit git-filter-repo (empfohlen):
   printf 'I9FKdC2.hbfefNWCY336dL6x62vfwNKpoN2RZ1Q5Mb==>***REMOVED***\n' > /tmp/repl.txt
   git filter-repo --replace-text /tmp/repl.txt
   git push --force origin main teilprojekt-1-stabile-basis teilprojekt-2-design-system teilprojekt-3-accessibility teilprojekt-4-rendering-performance
   ```
   Nur nötig, wenn dich die History stört; die Rotation (Schritt 1) ist der Sicherheits-Fix. Wenn du purgest, tu es VOR dem Mergen (sonst musst du danach nochmal umschreiben).

---

## Schritt 1 — Toolchain-Check (einmalig)

```bash
# Frontend (Repo-Root):
npm test              # erwartet: 124/124 pass
npx tsc --noEmit      # erwartet: 0 Fehler
npm run lint          # erwartet: exit 0 (nur warn auf Alt-Werten)

# Backend:
cd backend && npm test && npx tsc --noEmit   # erwartet: 72/72, 0 Fehler
```

Alle grün? Dann weiter. (Diese Stände sind bereits verifiziert; der Check bestätigt nur deinen lokalen Baum.)

---

## Schritt 2 — 🟡 Device-Verifikation (EIN Durchlauf, das eigentliche Gate)

Auf einem echten Gerät (`npx expo start`), **Hell- UND Dunkel-Modus**, idealerweise ein kleines Gerät mit großer Systemschrift. Die vollständigen Listen stehen in den vier Paket-Checklisten — hier die **kritischen, paket-übergreifenden** Checks in einem Durchlauf:

### Grundlegend (T1 + T2)
- [ ] App startet **ohne Crash** in allen Zuständen: Demo (kein `EXPO_PUBLIC_API_BASE_URL`), Live-Kaltstart, leeres Backend, unerreichbares Backend.
- [ ] **Dark-Mode überall**: der ErrorBoundary-Crash-Screen (absichtlich Fehler auslösen) ist dunkel (kein weißer Blitz); Divider sichtbar; StatusBanner-Flächen korrekt (warn=amber/error=coral, kein Rot-auf-Blau).
- [ ] `BottomSheet` mit langem Inhalt + aufgeklappter Tastatur (FocusSheet, MethodologyInfo, SourceTreeSheet, **CorrectionButton**): Inhalt scrollt, Buttons unten erreichbar, Scrim antippbar.

### Live-Daten & Interaktion (T1 + T3 + T4)
- [ ] **Ende-zu-Ende Folgen**: ein Thema UND einen Akteur folgen → Folgen-Tab listet beide (Live-Daten).
- [ ] **Fokus-Filter** reduziert die Übersicht sichtbar, übersteht Neustart.
- [ ] **Pull-to-Refresh** erzwingt Netz-Fetch; automatische Trigger koaleszieren (30s); App im Hintergrund → **keine** `/api/v1/topics`-Requests (Netz-Log); Vordergrund → Refresh läuft weiter.
- [ ] Tote Cross-Links sind aufgelöst ODER ausgeblendet (kein totes „›"); `/frische` zeigt echte Daten mit korrekter (fetch-basierter) Frische.

### Performance (T4) — React DevTools „Highlight updates"
- [ ] Bei 2-Min-Refresh **ohne** Backend-Änderung (gegen ECHTES Backend): **keine** Tile-Re-Render-Kaskade.
- [ ] Die 4 virtualisierten Listen (`topics-list`/`akteure-list`/`folgen`/`LiveTopicsList`) scrollen flüssig, gruppierte Karten-Boxen sehen korrekt aus, **keine** gelbe „VirtualizedLists nested"-Warnung.

### Accessibility (T3) — VoiceOver/TalkBack, Reduce-Motion, große Schrift
- [ ] Chips/Toggles/Switches/Inputs/Listen-Zeilen kündigen **Name + State** an; Setting-Rows mit Wert; Teilen-Buttons gelabelt.
- [ ] Reduce-Motion AN → die 4 Pulse frieren ein (Punkte bleiben sichtbar).
- [ ] Größte Systemschrift → Avatar-Initialen/Tab-Labels/Badges clippen nicht; Body-Text skaliert.
- [ ] Hell-Modus-Kontrast: kleine Metadaten + inaktive Tab-Labels lesbar.

**Detail-Checklisten** (falls ein Check auffällt):
- `docs/superpowers/plans/2026-08-10-teilprojekt-2-device-checklist.md`
- `docs/superpowers/plans/2026-08-24-teilprojekt-3-a11y-checklist.md`
- `docs/superpowers/plans/2026-08-24-teilprojekt-4-perf-checklist.md`

Findest du eine Regression → sag mir welche, ich fixe sie im betreffenden Branch, bevor gemergt wird.

---

## Schritt 3 — 🟢 Merge (nach grünem Device-Pass)

Zwei Wege:

**A) Paketweise (empfohlen — beste Nachvollziehbarkeit):** die 4 PRs der Reihe nach in `main` mergen, jeweils die Basis des nächsten PRs auf `main` umstellen, sobald der vorige drin ist:
```
T1 → main   (PR teilprojekt-1-stabile-basis)
T2 → main   (danach; PR-Basis auf main umstellen)
T3 → main
T4 → main
```

**B) In einem Rutsch:** da `teilprojekt-4` den gesamten Stack enthält, kann ein einzelner Merge von `teilprojekt-4-rendering-performance` → `main` alles mitbringen. Schneller, aber ein großer Merge-Commit statt vier reviewbaren.

PRs anlegen (GitHub-Web, oder `gh` falls installiert):
- T1: https://github.com/jespersangf1-a11y/politclarity/pull/new/teilprojekt-1-stabile-basis
- T2: https://github.com/jespersangf1-a11y/politclarity/pull/new/teilprojekt-2-design-system
- T3: https://github.com/jespersangf1-a11y/politclarity/pull/new/teilprojekt-3-accessibility
- T4: https://github.com/jespersangf1-a11y/politclarity/pull/new/teilprojekt-4-rendering-performance

Die PR-Beschreibungen (inkl. Reviewer-Hinweise wie „Akteur-Folgen ist neu") stehen jeweils im Session-Verlauf; jede referenziert ihre eigene Device-Checkliste.

---

## Schritt 4 — Nach dem Merge

- Backend deployen (Render/Fly) mit den Env-Secrets: `DIP_API_KEY` (neu, Schritt 0), `ANTHROPIC_API_KEY`, `REFRESH_TOKEN`, `ALLOWED_ORIGINS`. Deploy-relevant: `app.set('trust proxy', ...)` ist gesetzt; ohne die Env-Secrets degradiert das Backend ehrlich (keine DIP-Quelle etc.).
- Client-Build mit gesetztem `EXPO_PUBLIC_API_BASE_URL` (sonst Demo-Modus / leere Live-Daten).

---

## Was aus dem Audit noch offen ist (für später)

Von 9 Audit-Workstreams sind 4 gebaut (T1–T4). Noch offen, jeweils eigener spec→plan→execute-Zyklus:
- **Freshness-Neuarchitektur** — per-Klasse-Refresh-Cadence statt globalem 15-Min-Cron; die „alle 2–5 Min"-Versprechen im UI ehrlich machen (aktuell dekorativ).
- **Geteilter Typ-Vertrag** frontend↔backend — die vier hand-duplizierten Wire-DTOs (`BackendTopic`/`Actor`/`Diskurs`/`PoliticianProfile`) in eine gemeinsame Quelle + zod-Runtime-Guard, damit Backend-Feld-Renames nicht erst zur Laufzeit brechen.
- **Deferred Minors** — gesammelt in `.superpowers/sdd/progress.md` (u. a. die ~738 Legacy-`fontSize`-Werte, die ESLint jetzt warnt; `medien`/`bibliothek`-Chips auf `SelectableChip`; der `folgen`-Header-Key; `LiveTopicsList` toter Code).
