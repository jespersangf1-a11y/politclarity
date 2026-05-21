@echo off
REM Startet das POLITclarity-Backend im Hintergrund, ohne Fenster.
REM Logs landen in backend\backend.log
cd /d "%~dp0"
wscript.exe "%~dp0run-hidden.vbs"
echo Backend laeuft im Hintergrund. Logs: %~dp0backend.log
echo Stoppen mit stop-background.bat
