# KI-Netz: Windows-PC als Rechenknoten einrichten (z. B. JARON-DESKTOP2).
#   powershell -ExecutionPolicy Bypass -File tools\ki-netz\install-windows.ps1
# Ohne Repo (Download aus Nexus › KI-Netz › PC hinzufügen): lädt agent/ki_worker.py von der Nexus-Seite nach ~\.ki-netz.
# Legt das Token nur für dein Konto lesbar ab und startet den Worker bei jeder Anmeldung unsichtbar.
# Kein offener Port: der Worker verbindet sich nur ausgehend mit Supabase und lokal mit Ollama (127.0.0.1).
# Mehrfach ausführbar (aktualisiert). Entfernen: dasselbe Skript mit -Entfernen.
param([switch]$Entfernen)
$ErrorActionPreference = 'Stop'
if ($Entfernen) {
  Stop-ScheduledTask -TaskName 'KI-Netz-Worker' -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName 'KI-Netz-Worker' -Confirm:$false -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 2
  $dir = Join-Path $env:USERPROFILE '.ki-netz'
  if (Test-Path $dir) { Remove-Item $dir -Recurse -Force }
  Write-Host 'Entfernt: Autostart, Programm und Schluessel. Ollama und deine Modelle bleiben.'
  Write-Host 'Den PC noch in Nexus beim KI-Netz loeschen (Papierkorb-Symbol).'
  return
}
$repo = ''
if ($PSScriptRoot -and (Split-Path $PSScriptRoot -Leaf) -eq 'ki-netz') { $repo = Join-Path $PSScriptRoot '..\..' }
$home_ = Join-Path $env:USERPROFILE '.ki-netz'
New-Item -ItemType Directory -Force -Path $home_ | Out-Null
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}
# Python suchen; fehlt es (oder ist es zu alt), ein eigenes nur fuer Nexus holen: ohne Admin-Rechte,
# vorhandene Installationen bleiben unberuehrt. Quelle: offizielles Paket der Python Software Foundation
# auf nuget.org, fest auf diese Version und Pruefsumme.
$PyVersion = '3.13.17'
$PySha256 = 'DCE409744B088F94C6E37BA41F8100C384C27E029E843237364C602D30D475E5'

function Test-Py([string]$exe, [string[]]$pre) {
  if (-not $exe -or $exe -like '*\WindowsApps\*') { return $false }   # der Platzhalter, der nur den Microsoft Store oeffnet
  try { $out = & $exe @pre -c 'import sys, ssl; print(int(sys.version_info >= (3, 9)))' 2>$null; return ("$out".Trim() -eq '1') } catch { return $false }
}

function Get-NexusPython {
  $root = Join-Path $env:USERPROFILE '.nexus-python'
  $own = Join-Path $root 'tools\python.exe'
  if (Test-Py $own @()) { return @{ Exe = $own; Args = @() } }
  $c = Get-Command py -ErrorAction SilentlyContinue
  if ($c -and (Test-Py $c.Source @('-3'))) { return @{ Exe = $c.Source; Args = @('-3') } }
  $c = Get-Command python -ErrorAction SilentlyContinue
  if ($c -and (Test-Py $c.Source @()) -and (Test-Path (Join-Path (Split-Path $c.Source) 'pythonw.exe'))) { return @{ Exe = $c.Source; Args = @() } }

  if (-not [Environment]::Is64BitOperatingSystem) { throw 'Dieses Windows ist 32-Bit. Bitte Python 3 selbst von python.org installieren und den Befehl wiederholen.' }
  Write-Host 'Python fehlt - ich hole ein eigenes nur fuer Nexus (etwa 15 MB, keine Admin-Rechte noetig) ...'
  $zip = Join-Path $env:TEMP 'nexus-python.zip'
  try { Invoke-WebRequest -UseBasicParsing -Uri "https://api.nuget.org/v3-flatcontainer/python/$PyVersion/python.$PyVersion.nupkg" -OutFile $zip }
  catch { throw 'Python konnte nicht geladen werden. Ist das Internet an? Danach den Befehl noch einmal ausfuehren.' }
  if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $PySha256) { Remove-Item $zip -Force; throw 'Die geladene Python-Datei ist nicht die erwartete (Pruefsumme falsch). Nichts wurde installiert. Bitte spaeter noch einmal versuchen.' }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $tmp = "$root.neu"
  Remove-Item $tmp, $root -Recurse -Force -ErrorAction SilentlyContinue
  [IO.Compression.ZipFile]::ExtractToDirectory($zip, $tmp)
  Rename-Item $tmp (Split-Path $root -Leaf)
  Remove-Item $zip -Force
  if (-not (Test-Py $own @())) { throw "Python wurde geladen, laesst sich aber nicht starten. Meist blockiert das der Virenschutz: dort den Ordner $root erlauben (nicht den Schutz abschalten) und den Befehl wiederholen." }
  return @{ Exe = $own; Args = @() }
}
$found = Get-NexusPython
$py = $found.Exe; $pyArgs = $found.Args

$tokFile = Join-Path $home_ 'token'
if ($env:KI_NETZ_SETUP_TOKEN) {
  # Aus der Mitmach-Datei: neuer Token ersetzt einen alten
  if ($env:KI_NETZ_SETUP_TOKEN -notmatch '^nxw_[0-9a-f]{48}$') { throw 'Token hat das falsche Format' }
  Set-Content -Path $tokFile -Value $env:KI_NETZ_SETUP_TOKEN -NoNewline -Encoding ascii
  Remove-Item Env:KI_NETZ_SETUP_TOKEN
  icacls $tokFile /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null
} else {
  $frage = 'Token aus Nexus > KI-Netz > Meinen PC verbinden (nxw_...)'
  if (Test-Path $tokFile) { $frage = 'Neues Token einfuegen (Enter = bisheriges behalten)' }
  $sec = Read-Host $frage -AsSecureString
  $tok = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
  if (-not $tok -and (Test-Path $tokFile)) { $tok = (Get-Content $tokFile -Raw).Trim() }
  if ($tok -notmatch '^nxw_[0-9a-f]{48}$') { throw 'Token hat das falsche Format' }
  if (Test-Path $tokFile) { icacls $tokFile /grant:r "$($env:USERNAME):(R,W,D)" | Out-Null }
  Set-Content -Path $tokFile -Value $tok -NoNewline -Encoding ascii
  Remove-Variable tok
  # Nur das eigene Konto darf lesen
  icacls $tokFile /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null
}

$worker = ''
if ($repo) { $worker = Join-Path $repo 'agent\ki_worker.py' }
if (-not $worker -or -not (Test-Path $worker)) {
  $worker = Join-Path $home_ 'ki_worker.py'
  Invoke-WebRequest -UseBasicParsing -Uri 'https://jrn1401.github.io/jopml-nexus/agent/ki_worker.py' -OutFile $worker
  # Gaming-Modus: Spiel läuft → keine KI-Aufgaben, Modelle werden entladen (liegt neben dem Worker).
  Invoke-WebRequest -UseBasicParsing -Uri 'https://jrn1401.github.io/jopml-nexus/agent/gaming_guard.py' -OutFile (Join-Path $home_ 'gaming_guard.py')
}
# Ollama (rechnet die KI-Modelle) mitbringen, falls es fehlt: Benutzer-Installation ohne Admin-Rechte.
function Add-OllamaPath {
  $dir = Join-Path $env:LOCALAPPDATA 'Programs\Ollama'
  if (-not (Get-Command ollama -ErrorAction SilentlyContinue) -and (Test-Path (Join-Path $dir 'ollama.exe'))) { $env:Path = "$env:Path;$dir" }
}
function Test-Ollama { try { $null = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:11434/api/tags' -TimeoutSec 3; return $true } catch { return $false } }
Add-OllamaPath
if (-not (Get-Command ollama -ErrorAction SilentlyContinue) -and -not (Test-Ollama)) {
  $ja = (Read-Host 'Ollama fehlt (damit rechnet dein PC die KI). Jetzt installieren? [J/n]') -notmatch '^[nN]'
  if ($ja -and (Get-Command winget -ErrorAction SilentlyContinue)) {
    winget install --exact --id Ollama.Ollama --accept-source-agreements --accept-package-agreements
    Add-OllamaPath
  }
  if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    Start-Process 'https://ollama.com/download'
    throw 'Bitte Ollama von der geoeffneten Seite installieren und danach noch einmal starten.'
  }
}
if (-not (Test-Ollama)) {
  Start-Process ollama -ArgumentList 'serve' -WindowStyle Hidden
  foreach ($i in 1..20) { Start-Sleep -Seconds 1; if (Test-Ollama) { break } }
  if (-not (Test-Ollama)) { throw 'Ollama antwortet nicht. Ollama einmal ueber das Startmenue oeffnen und noch einmal starten.' }
}
if ((Get-Command ollama -ErrorAction SilentlyContinue) -and @(ollama list).Count -le 1) {
  if ((Read-Host 'Noch kein Modell da. qwen3.5:4b laden (etwa 3 GB)? [J/n]') -notmatch '^[nN]') { ollama pull qwen3.5:4b }
}

# Was soll dieser PC für das KI-Netz bereitstellen? (jederzeit änderbar in .ki-netz\modelle.txt)
$angebot = Join-Path $home_ 'modelle.txt'
if (-not (Test-Path $angebot) -and (Get-Command ollama -ErrorAction SilentlyContinue)) {
  ollama list
  $wahl = Read-Host 'Welche Modelle anbieten? Namen mit Komma trennen, leer = alle'
  if ($wahl.Trim()) { $wahl.Split(',') | ForEach-Object { $_.Trim() } | Set-Content -Path $angebot -Encoding utf8 }
}
& $py @pyArgs $worker --check
$action = New-ScheduledTaskAction -Execute ($py -replace 'py.exe$', 'pyw.exe' -replace 'python.exe$', 'pythonw.exe') -Argument (($pyArgs + @('-I', "`"$worker`"")) -join ' ')
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
Stop-ScheduledTask -TaskName 'KI-Netz-Worker' -ErrorAction SilentlyContinue
Register-ScheduledTask -TaskName 'KI-Netz-Worker' -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName 'KI-Netz-Worker'
Write-Host 'Fertig: Der Worker startet bei jeder Anmeldung. In Nexus steht dein PC jetzt auf Verbunden.'
Write-Host 'Stoppen: Stop-ScheduledTask KI-Netz-Worker   Entfernen: dieses Skript mit -Entfernen'
