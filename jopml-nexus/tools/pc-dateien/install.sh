#!/usr/bin/env bash
# Nexus „Meine Cloud“: diesen Linux-Rechner oder Mac (Intel und Apple-Chip) als Speicher einrichten. Ohne sudo.
#   bash install.sh [--key CODE] [--folder PFAD]     einrichten, aktualisieren oder Ordner ändern
#   bash install.sh --uninstall         Autostart und Schlüssel entfernen (deine Dateien bleiben)
# Kein offener Port: das Programm verbindet sich nur ausgehend. Startet nach jeder Anmeldung von selbst.
set -euo pipefail

DIR="$HOME/.nexus-dateien"
RAW="https://jrn1401.github.io/jopml-nexus"
LABEL="io.github.jrn1401.nexus-dateien"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
UNIT="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user/nexus-dateien.service"
DESKTOP="${XDG_CONFIG_HOME:-$HOME/.config}/autostart/nexus-dateien.desktop"
OS="$(uname -s)"
FOLDER=""
KEY=""
UNINSTALL=0

die() { echo "Fehler: $*" >&2; exit 1; }
while [ $# -gt 0 ]; do
  case "$1" in
    --key) [ $# -ge 2 ] || die "--key braucht den Schlüssel"; KEY="$2"; shift 2 ;;
    --folder) [ $# -ge 2 ] || die "--folder braucht einen Pfad"; FOLDER="$2"; shift 2 ;;
    --uninstall) UNINSTALL=1; shift ;;
    *) die "Unbekannte Option: $1" ;;
  esac
done
case "$OS" in Linux|Darwin) ;; *) die "Nur Linux und macOS (für Windows: install-windows.ps1)" ;; esac
[ "$(id -u)" != 0 ] || die "Bitte ohne sudo ausführen"

have_systemd() { command -v systemctl >/dev/null 2>&1 && systemctl --user show-environment >/dev/null 2>&1; }

stop_agent() {
  if [ "$OS" = Darwin ]; then
    launchctl bootout "gui/$(id -u)/$LABEL" >/dev/null 2>&1 || true
  else
    if have_systemd; then systemctl --user disable --now nexus-dateien.service >/dev/null 2>&1 || true; fi
    # Ohne systemd gestartet: nur den eigenen Prozess beenden (Nummer in agent.pid, Befehl geprüft)
    if [ -f "$DIR/agent.pid" ]; then
      pid="$(cat "$DIR/agent.pid")"
      if ps -p "$pid" -o args= 2>/dev/null | grep -qF "$DIR/pc_files.py"; then kill "$pid" || true; fi
      rm -f "$DIR/agent.pid"
    fi
  fi
}

if [ "$UNINSTALL" = 1 ]; then
  stop_agent
  rm -f "$PLIST" "$UNIT" "$DESKTOP"
  if have_systemd; then systemctl --user daemon-reload || true; fi
  rm -f "$DIR/token" "$DIR/config.json" "$DIR/pc_files.py" "$DIR/dateien.log" "$DIR/dateien.log.1"
  rmdir "$DIR" 2>/dev/null || true
  echo "Entfernt. Deine Dateien bleiben im Ordner. Das Gerät kannst du in Nexus › Meine Cloud löschen."
  exit 0
fi

echo "[1/3] Prüfe Python …"
PY="$(command -v python3 || true)"
if [ -z "$PY" ] || ! "$PY" -c 'import sys; sys.exit(sys.version_info < (3, 9))' >/dev/null 2>&1; then
  if [ "$OS" = Darwin ]; then
    # Apples eigenes Werkzeugpaket bringt Python mit; macOS zeigt dafür ein Fenster
    xcode-select --install >/dev/null 2>&1 || true
    die "Python fehlt noch. Ein Fenster von Apple sollte offen sein: auf „Installieren“ klicken, warten bis es fertig ist, dann denselben Befehl noch einmal ausführen."
  fi
  die "Python 3.9 oder neuer fehlt. Einmal installieren (fragt nach deinem Passwort): Ubuntu/Debian „sudo apt install python3“, Fedora „sudo dnf install python3“. Dann denselben Befehl noch einmal ausführen."
fi

mkdir -p "$DIR"; chmod 700 "$DIR"
TOK="$KEY"
if [ -z "$TOK" ] && [ ! -s "$DIR/token" ]; then
  printf 'Schlüssel aus Nexus › Meine Cloud › Gerät verbinden: '
  read -rs TOK || true; echo
fi
TOK="$(printf %s "$TOK" | tr -d '[:space:]')"
if [ -n "$TOK" ]; then
  printf %s "$TOK" | grep -Eq '^nx[ps]_[0-9a-f]{48}$' || die "Der Schlüssel hat das falsche Format"
elif [ ! -s "$DIR/token" ]; then
  die "Kein Schlüssel eingegeben"
fi

DEFAULT="$HOME/Nexus-Dateien"
if [ -f "$DIR/config.json" ]; then
  DEFAULT="$("$PY" -I -c 'import json,sys; print(json.load(open(sys.argv[1], encoding="utf-8-sig"))["folder"])' "$DIR/config.json" 2>/dev/null || echo "$DEFAULT")"
fi
if [ -z "$FOLDER" ] && [ -f "$DIR/config.json" ]; then FOLDER="$DEFAULT"; fi   # schon eingerichtet: nicht nachfragen
if [ -z "$FOLDER" ]; then
  printf 'Ordner für die Dateien (Enter = %s): ' "$DEFAULT"
  read -r FOLDER || true
  [ -n "$FOLDER" ] || FOLDER="$DEFAULT"
fi
case "$FOLDER" in "~") FOLDER="$HOME" ;; "~/"*) FOLDER="$HOME/${FOLDER#??}" ;; esac
mkdir -p "$FOLDER"; FOLDER="$(cd "$FOLDER" && pwd -P)"
if [ "$OS" = Darwin ]; then
  case "$FOLDER/" in "$HOME/Desktop/"*|"$HOME/Documents/"*|"$HOME/Downloads/"*|/Volumes/*)
    echo "Hinweis: macOS kann Hintergrundprogrammen diesen Ordner sperren. Wenn keine Dateien ankommen, nimm $HOME/Nexus-Dateien." ;;
  esac
fi

echo "[2/3] Lade das Nexus-Programm und verbinde …"
stop_agent
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$HERE/../../agent/pc_files.py" ]; then cp "$HERE/../../agent/pc_files.py" "$DIR/pc_files.py"
else curl -fsSL "$RAW/agent/pc_files.py" -o "$DIR/pc_files.py" || die "Download fehlgeschlagen. Ist das Internet an? Dann denselben Befehl noch einmal ausführen."; fi
case "$TOK" in
  nxs_*) "$PY" -I "$DIR/pc_files.py" --claim "$TOK" || { [ -s "$DIR/token" ] || die "Einrichten fehlgeschlagen"; echo "Behalte die bisherige Verbindung dieses Rechners."; } ;;
  nxp_*) (umask 077; printf %s "$TOK" > "$DIR/token"); chmod 600 "$DIR/token" ;;
esac
unset TOK KEY
"$PY" -I -c 'import json,sys; open(sys.argv[1], "w", encoding="utf-8").write(json.dumps({"folder": sys.argv[2]}))' "$DIR/config.json" "$FOLDER"

if ! "$PY" -I "$DIR/pc_files.py" --check; then
  [ "$OS" = Darwin ] && echo "Bei einem Zertifikatsfehler (Python von python.org): „Install Certificates.command“ im Python-Ordner ausführen." >&2
  die "Verbindung fehlgeschlagen – Schlüssel und Internet prüfen"
fi

echo "[3/3] Richte den automatischen Start ein …"
if [ "$OS" = Darwin ]; then
  mkdir -p "$(dirname "$PLIST")"
  "$PY" -I -c 'import plistlib,sys; out,label,py,agent=sys.argv[1:]; plistlib.dump({"Label": label, "ProgramArguments": [py, "-I", agent], "RunAtLoad": True, "KeepAlive": True, "ThrottleInterval": 60}, open(out, "wb"))' \
    "$PLIST" "$LABEL" "$PY" "$DIR/pc_files.py"
  launchctl bootstrap "gui/$(id -u)" "$PLIST" || die "Autostart konnte nicht eingerichtet werden (bitte in einem Terminal am Mac selbst ausführen)"
  START="Startet nach jeder Anmeldung. Solange der Mac schläft, ist er „aus“."
elif have_systemd; then
  mkdir -p "$(dirname "$UNIT")"
  esc() { printf %s "$1" | sed 's/\\/\\\\/g; s/"/\\"/g; s/%/%%/g; s/\$/$$/g'; }
  cat > "$UNIT" <<UNITEOF
[Unit]
Description=Nexus Meine Cloud (Dateien auf diesem Rechner)

[Service]
ExecStart="$(esc "$PY")" -I "$(esc "$DIR/pc_files.py")"
Restart=always
RestartSec=30

[Install]
WantedBy=default.target
UNITEOF
  systemctl --user daemon-reload
  systemctl --user enable --now nexus-dateien.service
  START="Startet nach jeder Anmeldung. Auch ohne Anmeldung (Server): „loginctl enable-linger $(id -un)“."
else
  mkdir -p "$(dirname "$DESKTOP")"
  printf '[Desktop Entry]\nType=Application\nName=Nexus Meine Cloud\nExec="%s" -I "%s"\nTerminal=false\n' "$PY" "$DIR/pc_files.py" > "$DESKTOP"
  nohup "$PY" -I "$DIR/pc_files.py" >/dev/null 2>&1 &
  echo $! > "$DIR/agent.pid"
  START="Kein systemd gefunden: startet über den Autostart der Arbeitsoberfläche."
fi
echo "FERTIG! Hochgeladene Dateien und die Kopie deines Creator Vault landen in: $FOLDER"
echo "In Nexus steht beim Gerät jetzt „An“. Dieses Fenster kannst du schließen."
echo "$START"
echo "Entfernen: bash \"$0\" --uninstall"
