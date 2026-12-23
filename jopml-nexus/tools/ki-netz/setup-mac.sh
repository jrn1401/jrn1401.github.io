#!/usr/bin/env bash
# KI-Netz: diesen Mac als Rechner verbinden. Ohne sudo, kein offener Port (das Programm verbindet sich nur ausgehend).
#   bash setup-mac.sh              einrichten oder aktualisieren (fragt nach dem Token aus Nexus)
#   bash setup-mac.sh --entfernen  Autostart, Programm und Schlüssel entfernen (Ollama und Modelle bleiben)
set -euo pipefail

DIR="$HOME/.ki-netz"
RAW="https://jrn1401.github.io/jopml-nexus"
LABEL="io.github.jrn1401.nexus-ki"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
MODEL="${KI_NETZ_MODEL:-qwen3.5:4b}"

die() { echo "Fehler: $*" >&2; exit 1; }
ask() { read -r -p "$1 [J/n] " a; [[ ! "$a" =~ ^[nN] ]]; }
[ "$(uname -s)" = Darwin ] || die "Nur für macOS (Linux: setup-linux.sh, Windows: install-windows.ps1)"
[ "$(id -u)" != 0 ] || die "Bitte ohne sudo ausführen"
stop_agent() { launchctl bootout "gui/$(id -u)/$LABEL" >/dev/null 2>&1 || true; }

if [ "${1:-}" = "--entfernen" ]; then
  stop_agent
  rm -f "$PLIST" "$DIR/token" "$DIR/ki_worker.py" "$DIR/gaming_guard.py" "$DIR/modelle.txt" "$DIR/ki.log"
  rmdir "$DIR" 2>/dev/null || true
  echo "Entfernt. Den Mac noch in Nexus beim KI-Netz löschen."
  exit 0
fi

echo "[1/4] Prüfe Python …"
PY="$(command -v python3 || true)"
if [ -z "$PY" ] || ! "$PY" -c 'import sys; sys.exit(sys.version_info < (3, 9))' >/dev/null 2>&1; then
  xcode-select --install >/dev/null 2>&1 || true
  die "Python fehlt noch. Im Fenster von Apple auf „Installieren“ klicken, warten, dann denselben Befehl noch einmal ausführen."
fi

echo "[2/4] Prüfe Ollama …"
OLLAMA="$(command -v ollama || true)"
[ -n "$OLLAMA" ] || { [ -x /Applications/Ollama.app/Contents/Resources/ollama ] && OLLAMA=/Applications/Ollama.app/Contents/Resources/ollama; }
if [ -z "$OLLAMA" ]; then
  open "https://ollama.com/download/mac" || true
  die "Ollama fehlt (damit rechnet dein Mac die KI). Von der geöffneten Seite laden, nach „Programme“ ziehen, einmal öffnen, dann denselben Befehl noch einmal ausführen."
fi
if ! curl -fsS -m 3 http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
  open -a Ollama || true
  for _ in $(seq 1 20); do sleep 1; curl -fsS -m 3 http://127.0.0.1:11434/api/tags >/dev/null 2>&1 && break; done
fi
if [ "$("$OLLAMA" list 2>/dev/null | wc -l | tr -d ' ')" -le 1 ] && ask "Noch kein Modell da. $MODEL laden (etwa 3 GB)?"; then "$OLLAMA" pull "$MODEL"; fi

echo "[3/4] Lade das Nexus-Programm und verbinde …"
mkdir -p "$DIR"; chmod 700 "$DIR"
if [ -s "$DIR/token" ]; then printf 'Neues Token einfügen (Enter = bisheriges behalten): '; else printf 'Token aus Nexus › KI-Netz › Meinen PC verbinden: '; fi
read -rs TOK || true; echo
TOK="$(printf %s "$TOK" | tr -d '[:space:]')"
if [ -n "$TOK" ]; then
  printf %s "$TOK" | grep -Eq '^nxw_[0-9a-f]{48}$' || die "Das Token hat das falsche Format"
  (umask 077; printf %s "$TOK" > "$DIR/token"); chmod 600 "$DIR/token"
elif [ ! -s "$DIR/token" ]; then die "Kein Token eingegeben"; fi
unset TOK
stop_agent
for f in ki_worker.py gaming_guard.py; do
  curl -fsSL "$RAW/agent/$f" -o "$DIR/$f" || die "Download fehlgeschlagen. Ist das Internet an? Dann denselben Befehl noch einmal ausführen."
done
KI_NETZ_HOME="$DIR" "$PY" -I "$DIR/ki_worker.py" --check || die "Verbindung fehlgeschlagen – Token und Internet prüfen"

echo "[4/4] Richte den automatischen Start ein …"
mkdir -p "$(dirname "$PLIST")"
"$PY" -I -c 'import plistlib,sys; out,label,py,agent,home,log=sys.argv[1:]; plistlib.dump({"Label": label, "ProgramArguments": [py, "-I", agent], "EnvironmentVariables": {"KI_NETZ_HOME": home}, "RunAtLoad": True, "KeepAlive": True, "ThrottleInterval": 60, "StandardErrorPath": log}, open(out, "wb"))' \
  "$PLIST" "$LABEL" "$PY" "$DIR/ki_worker.py" "$DIR" "$DIR/ki.log"
launchctl bootstrap "gui/$(id -u)" "$PLIST" || die "Autostart konnte nicht eingerichtet werden (bitte im Terminal am Mac selbst ausführen)"
echo "FERTIG! In Nexus steht dein Mac jetzt auf „Verbunden“. Solange er schläft, ist er „Aus“."
echo "Entfernen: bash \"$0\" --entfernen"
