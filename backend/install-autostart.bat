@echo off
REM Legt eine Verknuepfung im Windows-Autostart-Ordner an, damit das Backend
REM bei jedem Windows-Start automatisch im Hintergrund laeuft.
setlocal
set "STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "VBSPATH=%~dp0run-hidden.vbs"
set "SHORTCUT=%STARTUP%\POLITclarity-Backend.lnk"

powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut('%SHORTCUT%'); $s.TargetPath='%VBSPATH%'; $s.WorkingDirectory='%~dp0'; $s.WindowStyle=7; $s.Description='POLITclarity Backend im Hintergrund'; $s.Save()"

if exist "%SHORTCUT%" (
  echo Erfolgreich registriert: %SHORTCUT%
  echo Das Backend startet ab jetzt automatisch mit Windows.
  echo.
  echo Um es JETZT zu starten, ohne neu zu booten:
  echo   wscript.exe "%VBSPATH%"
  echo.
  echo Um die Autostart-Verknuepfung wieder zu entfernen:
  echo   uninstall-autostart.bat
) else (
  echo Fehler: Verknuepfung konnte nicht erstellt werden.
  exit /b 1
)
endlocal
