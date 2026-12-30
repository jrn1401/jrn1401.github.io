# Nexus Screen Share fuer Windows: das Claude-Display als echter zweiter Bildschirm.
# Nimmt NUR den virtuellen Bildschirm auf (Virtual Display Driver), nie den Hauptbildschirm.
# Startet nie von selbst; am Display muss jedes Mal "Ja" getippt werden.
param([string]$Url)
Add-Type -AssemblyName System.Windows.Forms, System.Drawing, System.Net.Http
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class Nx {
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public struct DISPLAY_DEVICE {
    public int cb;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string DeviceName;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)] public string DeviceString;
    public int StateFlags;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)] public string DeviceID;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)] public string DeviceKey;
  }
  [DllImport("user32.dll", CharSet = CharSet.Unicode)]
  public static extern bool EnumDisplayDevices(string device, uint index, ref DISPLAY_DEVICE info, uint flags);
}
"@
[void][Nx]::SetProcessDPIAware()
$script:run = $false
$script:quit = $false

function Get-VirtualScreen {
  $i = 0
  while ($true) {
    $d = New-Object Nx+DISPLAY_DEVICE
    $d.cb = [Runtime.InteropServices.Marshal]::SizeOf($d)
    if (-not [Nx]::EnumDisplayDevices($null, $i, [ref]$d, 0)) { return $null }
    if ($d.DeviceString -match 'Virtual Display') {
      $s = [Windows.Forms.Screen]::AllScreens | Where-Object { $_.DeviceName -eq $d.DeviceName -and -not $_.Primary }
      if ($s) { return $s }
    }
    $i++
  }
}

function Wait-Events([int]$ms = 5) { [Windows.Forms.Application]::DoEvents(); Start-Sleep -Milliseconds $ms }

# Wartet auf eine der erwarteten Zeilen; andere Ausgaben des Geraets werden ueberlesen.
function Read-Line($port, [string[]]$wanted, [int]$seconds) {
  $end = (Get-Date).AddSeconds($seconds)
  while ((Get-Date) -lt $end -and $script:run) {
    $script:buffer += $port.ReadExisting()
    while ($script:buffer.Contains("`n")) {
      $i = $script:buffer.IndexOf("`n")
      $line = $script:buffer.Substring(0, $i).Trim()
      $script:buffer = $script:buffer.Substring($i + 1)
      if ($wanted -contains $line) { return $line }
    }
    Wait-Events 2
  }
  if ($script:run) { throw "Das Display antwortet nicht." }
  return $null
}

function Wait-Task($task) {
  while (-not $task.IsCompleted) { Wait-Events }
  if ($task.IsFaulted -or $task.IsCanceled) { throw "Display im WLAN nicht erreichbar (claude-display.local)." }
  return $task.Result
}

$jpegCodec = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
function Get-Frame($screen) {
  $b = $screen.Bounds
  $full = New-Object Drawing.Bitmap $b.Width, $b.Height
  $g = [Drawing.Graphics]::FromImage($full)
  $g.CopyFromScreen($b.Location, [Drawing.Point]::Empty, $b.Size)
  $m = [Windows.Forms.Cursor]::Position
  if ($b.Contains($m)) {
    [Windows.Forms.Cursors]::Default.Draw($g, (New-Object Drawing.Rectangle ($m.X - $b.X), ($m.Y - $b.Y), 32, 32))
  }
  $g.Dispose()
  $small = New-Object Drawing.Bitmap 480, 320
  $g = [Drawing.Graphics]::FromImage($small)
  $g.Clear([Drawing.Color]::Black)
  $f = [Math]::Min(480 / $b.Width, 320 / $b.Height)
  $w = [int]($b.Width * $f); $h = [int]($b.Height * $f)
  $g.DrawImage($full, [int]((480 - $w) / 2), [int]((320 - $h) / 2), $w, $h)
  $g.Dispose(); $full.Dispose()
  # Ueber 45 KB verliert das Geraet Daten: dann staerker verdichten.
  foreach ($q in 60, 45, 30, 15) {
    $params = New-Object Drawing.Imaging.EncoderParameters 1
    $params.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]$q)
    $stream = New-Object IO.MemoryStream
    $small.Save($stream, $jpegCodec, $params)
    if ($stream.Length -le 44000) { break }
  }
  $small.Dispose()
  return ,$stream.ToArray()
}

function Send-Usb {
  $dev = Get-CimInstance Win32_PnPEntity | Where-Object { $_.DeviceID -match 'VID_303A' -and $_.Name -match '\(COM\d+\)' } | Select-Object -First 1
  if (-not $dev) { throw "Kein Display per USB gefunden. Steckt das USB-C-Kabel?" }
  $name = [regex]::Match($dev.Name, 'COM\d+').Value
  $port = New-Object IO.Ports.SerialPort $name, 921600
  $port.DtrEnable = $false; $port.RtsEnable = $false; $port.WriteTimeout = 5000
  $port.Open()
  try {
    $script:buffer = ""
    $port.Write("NXHELLO`n")
    if ((Read-Line $port 'NXOK', 'NXNO' 35) -ne 'NXOK') { if ($script:run) { throw "Am Display abgelehnt." }; return }
    while ($script:run) {
      $screen = Get-VirtualScreen
      if (-not $screen) { break }
      $jpeg = Get-Frame $screen
      $head = [byte[]](78, 88, 70, 49) + [BitConverter]::GetBytes([uint32]$jpeg.Length)
      $port.Write($head, 0, 8)
      $port.Write($jpeg, 0, $jpeg.Length)
      if ((Read-Line $port 'K', 'NXEND' 5) -ne 'K') { break }
    }
  } finally { $port.Close() }
}

function Send-Wlan {
  $http = New-Object Net.Http.HttpClient
  $http.Timeout = [TimeSpan]::FromSeconds(35)
  $base = "http://claude-display.local/spiegel"
  $token = $null
  try {
    $res = Wait-Task ($http.PostAsync("$base/start", (New-Object Net.Http.StringContent "")))
    if (-not $res.IsSuccessStatusCode) { throw "Am Display abgelehnt." }
    $json = Wait-Task ($res.Content.ReadAsStringAsync())
    $token = [uri]::EscapeDataString(($json | ConvertFrom-Json).token)
    while ($script:run) {
      $screen = Get-VirtualScreen
      if (-not $screen) { break }
      $body = New-Object Net.Http.ByteArrayContent (,(Get-Frame $screen))
      $body.Headers.ContentType = [Net.Http.Headers.MediaTypeHeaderValue]::Parse("text/plain")
      if (-not (Wait-Task ($http.PostAsync("$base/bild?t=$token", $body))).IsSuccessStatusCode) { break }
    }
  } finally {
    if ($token) { try { [void]$http.PostAsync("$base/ende?t=$token", (New-Object Net.Http.StringContent "")).Wait(2000) } catch {} }
    $http.Dispose()
  }
}

# Nur eine laufende Fassung.
$mutex = New-Object Threading.Mutex $false, 'NexusScreenShare'
if (-not $mutex.WaitOne(0)) {
  [void][Windows.Forms.MessageBox]::Show("Nexus Screen Share läuft schon. Rechtsklick auf das Symbol neben der Uhr.", "Nexus Screen Share")
  exit
}
# Damit die Start-Knöpfe in Nexus das Programm öffnen können (nur für dieses Benutzerkonto).
$key = 'HKCU:\Software\Classes\nexus-screenshare'
New-Item "$key\shell\open\command" -Force | Out-Null
Set-ItemProperty $key '(Default)' 'URL:Nexus Screen Share'
Set-ItemProperty $key 'URL Protocol' ''
Set-ItemProperty "$key\shell\open\command" '(Default)' "powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$PSCommandPath`" `"%1`""

$icon = New-Object Windows.Forms.NotifyIcon
$icon.Icon = [Drawing.SystemIcons]::Application
$icon.Text = "Nexus Screen Share"
$menu = New-Object Windows.Forms.ContextMenuStrip
$usb = $menu.Items.Add("Start USB-C")
$wlan = $menu.Items.Add("Start WLAN")
$stop = $menu.Items.Add("Stopp")
$exit = $menu.Items.Add("Beenden")
$icon.ContextMenuStrip = $menu
$icon.Visible = $true
$stop.Enabled = $false

function Show-Message($text) { [void][Windows.Forms.MessageBox]::Show($text, "Nexus Screen Share") }

# Die Klicks merken sich nur den Wunsch; gesendet wird in der Schleife unten.
$script:want = $null
if ($Url -cmatch '^nexus-screenshare://start/?\?via=usb$') { $script:want = 'Send-Usb' }
if ($Url -cmatch '^nexus-screenshare://start/?\?via=wlan$') { $script:want = 'Send-Wlan' }
$usb.add_Click({ $script:want = 'Send-Usb' })
$wlan.add_Click({ $script:want = 'Send-Wlan' })
$stop.add_Click({ $script:run = $false })
$exit.add_Click({ $script:run = $false; $script:quit = $true })
$icon.ShowBalloonTip(4000, "Nexus Screen Share", "Rechtsklick auf das Symbol, dann Start.", 'Info')

while (-not $script:quit) {
  if ($script:want) {
    $job = $script:want; $script:want = $null
    if (-not (Get-VirtualScreen)) {
      Show-Message "Kein zweiter (virtueller) Bildschirm gefunden.`n`nInstalliere einmal den 'Virtual Display Driver' (braucht deine Zustimmung als Administrator) und stelle 1 virtuellen Bildschirm ein. Waehle in Windows unter Anzeige 'Erweitern'."
    } else {
      $script:run = $true
      $usb.Enabled = $wlan.Enabled = $false; $stop.Enabled = $true
      try { & $job } catch { Show-Message $_.Exception.Message }
      $script:run = $false
      $usb.Enabled = $wlan.Enabled = $true; $stop.Enabled = $false
    }
  }
  Wait-Events 50
}
$icon.Visible = $false
$icon.Dispose()
