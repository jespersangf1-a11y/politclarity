' Startet das Backend im Hintergrund ohne sichtbares Fenster.
' Wird von start-background.bat aufgerufen.
Set objShell = WScript.CreateObject("WScript.Shell")
objShell.CurrentDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
objShell.Run "cmd /c npm run dev > backend.log 2>&1", 0, False
