@echo off
set "STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "SHORTCUT=%STARTUP%\POLITclarity-Backend.lnk"
if exist "%SHORTCUT%" (
  del "%SHORTCUT%"
  echo Autostart-Verknuepfung entfernt.
) else (
  echo Keine Autostart-Verknuepfung vorhanden.
)
