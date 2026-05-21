# POLITclarity Backend

Echtes API-Backend für die POLITclarity-App. Zieht Daten aus offiziellen Quellen,
cached sie, und liefert sie über REST-Endpoints an die App.

## Quellen

- **Bundestag DIP** (Dokumentations- und Informationssystem)
  - Endpoint: `https://search.dip.bundestag.de/api/v1/vorgang`
  - Open Data, dokumentierter Public-Key
  - Liefert: aktuelle parlamentarische Vorgänge (Gesetzentwürfe, Anträge, Beschlüsse)

- **BVerfG-RSS-Feed**
  - Endpoint: `https://www.bundesverfassungsgericht.de/.../RSSNewsfeed.xml`
  - Liefert: neueste Pressemitteilungen zu Urteilen

- **abgeordnetenwatch.de v2**
  - Endpoint: `https://www.abgeordnetenwatch.de/api/v2`
  - Open Data, kein Auth
  - Liefert: Profile von Bundestags-Abgeordneten, Abstimmungen

## Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Server läuft dann auf `http://localhost:3030`.

## Endpoints

- `GET /api/v1/health` — Server-Status, letzter Refresh, Fehler
- `GET /api/v1/topics` — Alle aktuellen Vorgänge (DIP + BVerfG)
- `GET /api/v1/topics/:id` — Einzelner Vorgang
- `GET /api/v1/politicians` — Alle erfassten Abgeordnete (von abgeordnetenwatch)
- `GET /api/v1/politicians/:id` — Einzelnes Profil
- `POST /api/v1/refresh` — Manueller Refresh-Trigger

## Refresh-Mechanik

- Beim Server-Start: ein initialer Refresh
- Danach: Cron alle `REFRESH_MINUTES` Minuten (default 15)
- Cache wird als JSON in `backend/data/cache.json` persistiert

## App-Anbindung

In der App: Env-Variable setzen, bevor Expo startet:

```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:3030 npx expo start
```

Auf einem echten Gerät die IP des Rechners statt `localhost` nutzen, z.B.
`EXPO_PUBLIC_API_BASE_URL=http://192.168.178.145:3030`.

Wenn die Env-Variable nicht gesetzt ist, läuft die App im Demo-Modus mit
statischen Inhalten.

## Was das Backend NICHT macht (ehrlich)

- **Keine KI-Pipeline**: Die Vorgänge kommen 1:1 aus DIP. Status-Sätze sind
  die `beratungsstand`-Felder des DIP, nicht KI-generierte Zusammenfassungen.
  Für richtige Status-Texte, Perspektiven, Faktenchecks bräuchte es eine
  LLM-Pipeline mit Quellen-Verifikation.
- **Keine Strukturierung**: Topics haben aktuell keine Streitpunkte,
  Akteurspositionen, Faktencheck-Claims — die Felder werden als `dataGaps`
  ausgewiesen, damit das Schema transparent ist.
- **Keine Verlinkung mit Diskurs/Bibliothek**: Diese Daten sind redaktionell
  und liegen aktuell in der App. Eine Pipeline müsste DIP-Vorgänge mit
  Diskurs-Themen verknüpfen — heuristisch oder per Embeddings.
- **Keine Authentifizierung**: Read-Only API. Wenn das produktiv läuft,
  bitte ergänzen.
- **Kein Hosting**: Der Server läuft lokal. Für Produktivbetrieb deployen
  (z.B. Fly.io, Render, Railway, Hetzner).

## Roadmap-Ideen

1. LLM-Pipeline: DIP-Vorgang → strukturierte Topic-Felder (Status, Streitpunkte, Faktencheck)
2. Datenbank: SQLite/Postgres statt JSON-Cache
3. Webhook für DIP-Updates statt Polling
4. EUR-Lex-Adapter für EU-Vorhaben
5. RSS-Aggregation von Verbänden (DGB, BDI, Paritätischer, etc.) als Tier-2-Quellen


## Medien-Analyse (Talkshow/Podcast/Artikel)

Endpoint: `POST /api/v1/media/analyze`

Body:
```json
{
  "url": "https://example.com/artikel",
  "format": "artikel",
  "depth": "standard",
  "focuses": ["summary", "factcheck", "takeaways"],
  "userPrompt": "Achte besonders auf Wirtschaftsaussagen"
}
```

- `url` ODER `text` muss angegeben sein.
- `format`: `talkshow|podcast|artikel|video|rede|social`
- `depth`: `quick|standard|deep`
- `focuses`: Array von Fokus-Bereichen

Status-Endpoint: `GET /api/v1/media/status` — zeigt ob LLM verfügbar ist.

### Modi

**LLM-Modus (Anthropic):** Wenn `ANTHROPIC_API_KEY` in `.env` gesetzt ist, wird der extrahierte Inhalt an Claude geschickt. Liefert strukturierte Analyse mit Faktencheck, Talking Points, Empfehlung.

**Heuristik-Modus (kein Key):** Backend fetcht die URL, extrahiert Titel und Volltext mit naivem HTML-Parser, gibt das als minimal-strukturierte Antwort zurück. Ehrlich gekennzeichnet als `provenance.mode: heuristic`.
