# Backend im Hintergrund

## Schnellstart (ohne Autostart, einmalig im Hintergrund)

```cmd
cd C:\Users\ThinkPad\Documents\politclarity\backend
start-background.bat
```

Das Backend läuft jetzt ohne Fenster. Logs landen in `backend\backend.log`.

Stoppen:
```cmd
stop-background.bat
```

## Autostart einrichten (Backend startet automatisch mit Windows)

Einmalig ausführen:
```cmd
cd C:\Users\ThinkPad\Documents\politclarity\backend
install-autostart.bat
```

Beim nächsten Windows-Login läuft das Backend automatisch. Du musst dich
um nichts mehr kümmern — die App findet es immer unter
`http://localhost:3030`.

Wieder entfernen:
```cmd
uninstall-autostart.bat
```

## Prüfen ob es läuft

```cmd
curl http://localhost:3030/api/v1/health
```

Oder im Browser: http://localhost:3030/api/v1/health

## Wie funktioniert das?

`run-hidden.vbs` startet `npm run dev` ohne Fenster.
`install-autostart.bat` legt eine `.lnk`-Verknüpfung in
`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup` an,
die diese VBS-Datei startet — das ist der offizielle Windows-Weg
für Autostart-Programme.
