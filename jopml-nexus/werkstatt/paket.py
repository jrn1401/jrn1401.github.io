"""Packt das Micro:bit-Paket: python3 werkstatt/paket.py (nach dem Neubau der .hex-Dateien)."""
import pathlib, zipfile
R = pathlib.Path(__file__).parent
NAMEN = ["selbsttest", "fernbedienung", "timer", "reaktion", "laermampel", "wasserwaage", "kabelklavier", "alarmanlage", "sternefaenger"]
liste = ", ".join(f"{i + 1}={n}" for i, n in enumerate(NAMEN))
ps1 = f"""$namen = {",".join(f"'{n}'" for n in NAMEN)}
Write-Host 'Micro:bit per USB anstecken.'
Write-Host '{liste}'
$i = [int](Read-Host 'Nummer') - 1
if ($i -lt 0 -or $i -ge $namen.Count) {{ Write-Host 'Unbekannte Nummer.'; exit 1 }}
$lw = (Get-Volume -FileSystemLabel MICROBIT -ErrorAction SilentlyContinue).DriveLetter
if (-not $lw) {{ Write-Host 'Kein Laufwerk MICROBIT gefunden.'; exit 1 }}
Copy-Item "$PSScriptRoot\\hex\\$($namen[$i]).hex" "$($lw):\\"
Write-Host 'Fertig. Warten, bis die gelbe Lampe nicht mehr blinkt.'
"""
bat = "@echo off\r\npowershell -NoProfile -ExecutionPolicy Bypass -File \"%~dp0start.ps1\"\r\npause\r\n"
sh = f"""#!/bin/sh
cd "$(dirname "$0")" || exit 1
echo "Micro:bit per USB anstecken."
echo "{liste}"
printf "Nummer: "; read i
set -- {" ".join(NAMEN)}
case "$i" in [1-9]) shift $((i - 1));; *) echo "Unbekannte Nummer."; exit 1;; esac
[ -d /Volumes/MICROBIT ] || {{ echo "Kein Laufwerk MICROBIT gefunden."; exit 1; }}
cp -X "hex/$1.hex" /Volumes/MICROBIT/ && echo "Fertig. Warten, bis die gelbe Lampe nicht mehr blinkt."
"""
anleitung = f"""Nexus Micro:bit-Paket

Am einfachsten: Micro:bit anstecken und eine Datei aus dem Ordner hex auf das Laufwerk MICROBIT ziehen.

Mit Menü:
  Windows: Doppelklick auf START-Windows.bat
  Mac: Terminal öffnen, "sh " tippen, START-Mac.command ins Fenster ziehen, Enter.

Programme: {liste}
Der Ordner quelltext enthält den Python-Code zum Ändern (Editor: https://python.microbit.org).
"""
def put(z, name, data, mode=0o644):
    info = zipfile.ZipInfo(f"nexus-microbit/{name}", (2026, 12, 30, 12, 0, 0))
    info.external_attr = (0o100000 | mode) << 16
    info.compress_type = zipfile.ZIP_DEFLATED
    z.writestr(info, data)
with zipfile.ZipFile(R / "nexus-microbit-paket.zip", "w") as z:
    put(z, "ANLEITUNG.txt", anleitung.replace("\n", "\r\n").encode("utf-8-sig"))
    put(z, "START-Windows.bat", bat)
    put(z, "start.ps1", ps1.replace("\n", "\r\n").encode("utf-8-sig"))
    put(z, "START-Mac.command", sh, 0o755)
    for n in NAMEN:
        put(z, f"hex/{n}.hex", (R / "microbit" / f"{n}.hex").read_bytes())
        put(z, f"quelltext/{n}.py", (R / "src" / f"{n}.py").read_bytes())
