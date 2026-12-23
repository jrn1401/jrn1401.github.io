// „Mitmach-Datei“ für Windows: eine .cmd, die den PC ins KI-Netz bringt und sich danach selbst löscht. Ohne DOM.
// Nur ASCII und keine Klammern in den echo-Texten innerhalb der Befehle – cmd.exe verschluckt sich sonst.
export function joinFile(name, token, raw) {
  if (!/^nxw_[0-9a-f]{48}$/.test(token)) throw new Error("Token ungültig");
  const safe = String(name).replace(/[^A-Za-z0-9 _.-]/g, "").slice(0, 60) || "PC";
  return [
    "@echo off",
    `echo KI-Netz: dieser PC wird als "${safe}" angemeldet.`,
    `set "KI_NETZ_SETUP_TOKEN=${token}"`,
    `powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; iwr -UseBasicParsing '${raw}/install-windows.ps1' -OutFile $env:TEMP\\ki-netz.ps1; & $env:TEMP\\ki-netz.ps1"`,
    "if errorlevel 1 (echo Einrichtung fehlgeschlagen, bitte die Meldung oben lesen. & pause & exit /b 1)",
    "echo Fertig. Diese Datei wird jetzt geloescht.",
    "pause",
    '(goto) 2>nul & del "%~f0"',
  ].join("\r\n") + "\r\n";
}
