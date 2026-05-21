# Backend deployen

Drei einfache Wege, das Backend in der Cloud zu hosten — alle drei funktionieren ohne Server-Admin-Kenntnisse.

## Option A — Railway (empfohlen für Einsteiger)

**~5 € / Monat, sehr einfaches Web-UI, läuft 24/7.**

1. Account bei https://railway.app erstellen (GitHub-Login).
2. Im Dashboard "New Project" → "Deploy from GitHub repo".
3. Dieses Repo verbinden, als Root-Directory `backend/` angeben.
4. Railway findet `railway.toml` und baut das Dockerfile.
5. Unter "Variables" hinzufügen:
   - `ANTHROPIC_API_KEY` = dein Key (für die LLM-Analyse)
6. Unter "Settings" → "Networking" → "Generate Domain" klicken — du bekommst eine URL wie `politclarity-backend-production.up.railway.app`.
7. Diese URL nutzt du in der App-Env-Variable:
   ```
   EXPO_PUBLIC_API_BASE_URL=https://politclarity-backend-production.up.railway.app
   ```

## Option B — Fly.io (robust, free-tier reicht meist)

**Kostenlos für kleine Projekte, läuft auch 24/7.**

1. Fly-CLI installieren: https://fly.io/docs/hands-on/install-flyctl/
   ```powershell
   iwr https://fly.io/install.ps1 -useb | iex
   ```
2. Einloggen:
   ```powershell
   fly auth signup    # oder: fly auth login
   ```
3. Im `backend/`-Ordner deployen:
   ```powershell
   cd C:\Users\ThinkPad\Documents\politclarity\backend
   fly launch --no-deploy   # nimmt die fly.toml, fragt eventuell Region nach
   fly secrets set ANTHROPIC_API_KEY=sk-ant-...
   fly deploy
   ```
4. Nach Erfolg bekommst du eine URL wie `https://politclarity-backend.fly.dev`.
5. Diese URL setzt du in der App:
   ```
   EXPO_PUBLIC_API_BASE_URL=https://politclarity-backend.fly.dev
   ```

## Option C — Render (komplett kostenlos, aber mit Caveats)

**Free-Tier schläft nach 15 Min Inaktivität — erste Anfrage danach dauert ~30 Sekunden.**

1. Account bei https://render.com erstellen.
2. "New" → "Web Service" → GitHub-Repo verbinden.
3. Root-Directory: `backend/`. Render erkennt `render.yaml` automatisch.
4. Unter Environment-Variables: `ANTHROPIC_API_KEY` = dein Key.
5. "Create Web Service" klicken — Build & Deploy startet.
6. Nach 3-5 Min hast du eine URL wie `https://politclarity-backend.onrender.com`.

**Wichtig bei Render Free:** Der Server schläft, wenn 15 Min keine Anfrage kommt. Der Cron-Job für RSS-Refresh läuft dann auch nicht. Wenn du das nicht willst → Railway oder Fly.

## App auf das Remote-Backend zeigen

In der App-Entwicklung:
```powershell
cd C:\Users\ThinkPad\Documents\politclarity
$env:EXPO_PUBLIC_API_BASE_URL = "https://deine-url.fly.dev"
npx expo start --clear
```

Für einen echten App-Build (EAS Build): die Variable in `eas.json` setzen oder als Build-Secret. Dann ist sie fest in der App eingebaut, der Nutzer muss nichts konfigurieren.

## Backend-Status prüfen

Egal wo es läuft:
```powershell
curl https://deine-url.fly.dev/api/v1/health
```

Sollte JSON liefern mit `lastRefresh.at` und einer Liste aktueller Fehler (`errors: []` bei gesundem Zustand).

## Kosten-Vergleich (grobe Richtwerte 2026)

| Hoster   | Free-Tier  | Bezahlt ab | Sleep    | Cron-tauglich |
|----------|------------|------------|----------|---------------|
| Railway  | 5$ Trial   | 5$/Mon     | nein     | ja            |
| Fly.io   | ja, klein  | ~2$/Mon    | nein     | ja            |
| Render   | ja         | 7$/Mon     | ja (free)| nein (free)   |

Persönliche Empfehlung: **Fly.io** für ernsthaft genutzte Apps, **Railway** für maximale Einfachheit beim Setup.
