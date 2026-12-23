# Nexus "Meine Cloud": diesen Windows-PC oder Laptop als Speicher einrichten.
#   powershell -ExecutionPolicy Bypass -File tools\pc-dateien\install-windows.ps1 [-Folder "D:\Nexus-Dateien"]
# Holt bei Bedarf Python, laedt agent/pc_files.py, legt den Schluessel nur fuer dein Konto lesbar ab und startet bei
# jeder Anmeldung unsichtbar. Kopiert auch den Creator Vault mit. Kein offener Port: nur ausgehende Verbindungen.
# Erneut ausfuehren = aktualisieren (ohne Rueckfragen). Entfernen: -Uninstall (deine Dateien bleiben)
param([string]$Key = '', [string]$Folder = '', [switch]$Uninstall)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}
trap {
  Write-Host ''
  Write-Host "NICHT FERTIG: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host 'Du kannst denselben Befehl einfach noch einmal ausfuehren. Meldet er zum zweiten Mal dasselbe, mach ein Foto davon und schick es an den Support in Nexus.'
  exit 1
}
$dir = Join-Path $env:USERPROFILE '.nexus-dateien'
if ($Uninstall) {
  Stop-ScheduledTask -TaskName 'Nexus-Dateien' -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName 'Nexus-Dateien' -Confirm:$false -ErrorAction SilentlyContinue
  foreach ($f in 'token', 'config.json', 'pc_files.py', 'dateien.log', 'dateien.log.1') { Remove-Item (Join-Path $dir $f) -Force -ErrorAction SilentlyContinue }
  Write-Host 'Entfernt. Deine Dateien bleiben im Ordner.'
  return
}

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

New-Item -ItemType Directory -Force -Path $dir | Out-Null
Write-Host '[1/4] Pruefe Python ...'
$found = Get-NexusPython
$py = $found.Exe; $pyArgs = $found.Args

Stop-ScheduledTask -TaskName 'Nexus-Dateien' -ErrorAction SilentlyContinue

Write-Host '[2/4] Schluessel und Ordner ...'
$tokFile = Join-Path $dir 'token'
$tok = $Key.Trim()
if (-not $tok -and -not (Test-Path $tokFile)) {
  $sec = Read-Host 'Schluessel aus Nexus > Meine Cloud > Geraet verbinden' -AsSecureString
  $tok = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)).Trim()
}
if ($tok -and $tok -notmatch '^nx[ps]_[0-9a-f]{48}$') { throw 'Der Schluessel hat das falsche Format. In Nexus beim Geraet auf "Neuer Befehl" tippen und den ganzen Befehl kopieren.' }
if (-not $tok -and -not (Test-Path $tokFile)) { throw 'Kein Schluessel eingegeben. In Nexus beim Geraet auf "Neuer Befehl" tippen.' }

$cfg = Join-Path $dir 'config.json'
if (-not $Folder -and (Test-Path $cfg)) { $Folder = (Get-Content $cfg -Raw -Encoding UTF8 | ConvertFrom-Json).folder }
if (-not $Folder) {
  $default = Join-Path $env:USERPROFILE 'Nexus-Dateien'
  $Folder = Read-Host "In welchem Ordner sollen die Dateien liegen? Enter = $default"
  if (-not $Folder) { $Folder = $default }
}
New-Item -ItemType Directory -Force -Path $Folder | Out-Null
$Folder = (Resolve-Path $Folder).Path
Set-Content -Path $cfg -Value (@{ folder = $Folder } | ConvertTo-Json) -Encoding UTF8

Write-Host '[3/4] Lade das Nexus-Programm und verbinde ...'
$agent = Join-Path $dir 'pc_files.py'
$local = ''
if ($PSScriptRoot -and (Split-Path $PSScriptRoot -Leaf) -eq 'pc-dateien') { $local = Join-Path $PSScriptRoot '..\..\agent\pc_files.py' }
if ($local -and (Test-Path $local)) { Copy-Item $local $agent -Force }
else {
  try { Invoke-WebRequest -UseBasicParsing -Uri 'https://jrn1401.github.io/jopml-nexus/agent/pc_files.py' -OutFile $agent }
  catch { throw 'Das Programm konnte nicht geladen werden. Ist das Internet an?' }
}

# Einmal-Code loest das Programm selbst ein; ein fertiges Token wird nur abgelegt
if ($tok -like 'nxs_*') {
  & $py @pyArgs $agent --claim $tok
  if ($LASTEXITCODE -ne 0) {
    if (-not (Test-Path $tokFile)) { throw 'Der Befehl ist abgelaufen oder schon benutzt. In Nexus auf "Neuer Befehl" tippen und den neuen ausfuehren.' }
    Write-Host 'Behalte die bisherige Verbindung dieses Rechners.'
  }
} elseif ($tok) { Set-Content -Path $tokFile -Value $tok -NoNewline -Encoding ascii }
if ($tok) { icacls $tokFile /inheritance:r /grant:r "$($env:USERNAME):(R,W)" | Out-Null }
Remove-Variable tok

& $py @pyArgs $agent --check
if ($LASTEXITCODE -ne 0) { throw 'Keine Verbindung zu Nexus. Internet pruefen; sonst in Nexus beim Geraet "Neuer Befehl" ausfuehren.' }

Write-Host '[4/4] Richte den automatischen Start ein ...'
$pyw = $py -replace 'py\.exe$', 'pyw.exe' -replace 'python\.exe$', 'pythonw.exe'
try {
  $action = New-ScheduledTaskAction -Execute $pyw -Argument (($pyArgs + @('-I', "`"$agent`"")) -join ' ')
  $trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
  $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
  Register-ScheduledTask -TaskName 'Nexus-Dateien' -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
  Start-ScheduledTask -TaskName 'Nexus-Dateien'
} catch { throw "Windows hat den automatischen Start nicht erlaubt ($($_.Exception.Message)). Auf Firmen- oder Schulrechnern kann das gesperrt sein." }
Write-Host ''
Write-Host 'FERTIG!' -ForegroundColor Green
Write-Host "Hochgeladene Dateien und die Kopie deines Creator Vault landen in: $Folder"
Write-Host 'In Nexus steht beim Geraet jetzt "An". Dieses Fenster kannst du schliessen.'
