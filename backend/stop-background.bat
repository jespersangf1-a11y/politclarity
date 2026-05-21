@echo off
REM Stoppt alle laufenden Backend-Prozesse (node + tsx).
REM Achtung: stoppt ALLE node-Prozesse, die "tsx" und "src/server" enthalten.
echo Stoppe POLITclarity-Backend...
taskkill /F /FI "WINDOWTITLE eq POLITclarity*" >nul 2>&1
for /f "tokens=2" %%a in ('tasklist /FI "IMAGENAME eq node.exe" /FO LIST ^| findstr /R "PID:"') do (
  wmic process where "ProcessID=%%a and CommandLine like '%%politclarity\\backend%%'" delete >nul 2>&1
)
echo Fertig.
