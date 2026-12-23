#!/usr/bin/env python3
"""Nexus „Meine Cloud“: dieses Gerät (PC, Laptop) speichert die Dateien, die du in Nexus hochlädst.

Verbindet sich nur AUSGEHEND per HTTPS mit Supabase (kein offener Port, kein VPN). Arbeitet ausschließlich
in EINEM Ordner, der auf diesem Gerät festgelegt wird. Hochgeladenes wird nie ausgeführt. Gelöschtes landet
im Unterordner „.Papierkorb“. Nur Python-Standardbibliothek.

Start:    python3 agent/pc_files.py            (Token: NEXUS_PC_TOKEN oder ~/.nexus-dateien/token)
Ordner:   --folder PFAD, sonst ~/.nexus-dateien/config.json, sonst ~/Nexus-Dateien
Prüfen:   python3 agent/pc_files.py --check
Tests:    python3 -m unittest agent/test_pc_files.py
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

SUPABASE_URL = os.environ.get("NEXUS_SUPABASE_URL", "https://qeomooxbfpwvcprvmows.supabase.co").rstrip("/")
# Öffentlicher anon-Schlüssel wie in config.js – ohne gültiges Token gibt er nichts frei.
SUPABASE_ANON = os.environ.get("NEXUS_SUPABASE_KEY", (
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFlb21vb3hiZnB3dmNwcnZtb3dzIiwicm9sZSI6"
    "ImFub24iLCJpYXQiOjE3OTMwMzYyNjAsImV4cCI6MjEwODYxMjI2MH0.zMz_jQZKvLJlBrRFaZgGGdd_drllyoEyjTS7cnzGDGE"))
HOME = Path(os.environ.get("NEXUS_PC_HOME", Path.home() / ".nexus-dateien"))
TOKEN_RE = re.compile(r"^nxp_[0-9a-f]{48}$")
UUID_RE = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
TMP, TRASH = ".nexus-tmp", ".Papierkorb"
VAULT_DIR = "Creator Vault"
MAX_CHUNK = 8 * 1024 * 1024
TEXT_BYTES = 100_000
MAX_FILES = 5000
MIN_FREE = 512 * 1024 * 1024
RESERVED = re.compile(r"^(con|prn|aux|nul|com\d|lpt\d)(\.|$)", re.I)
SECRET = re.compile(r"(^\.env(\..*)?$|^\.npmrc$|^id_(rsa|ed25519|ecdsa)$|\.(pem|key|pfx|p12|kdbx)$|^credentials(\.json)?$)", re.I)


class TaskError(Exception):
    """Geht als Meldung an Nexus; der Auftrag ist damit beendet."""


def log(msg: str) -> None:
    line = f"{time.strftime('%Y-%m-%d %H:%M:%S')} {msg}"
    print(line, flush=True)
    try:
        f = HOME / "dateien.log"
        if f.exists() and f.stat().st_size > 1_000_000:
            f.replace(HOME / "dateien.log.1")
        with f.open("a", encoding="utf-8") as h:
            h.write(line + "\n")
    except OSError:
        pass


def safe_name(name: str) -> str:
    n = re.sub(r"^.*[/\\]", "", str(name or ""))
    n = re.sub(r'[\x00-\x1f\x7f<>:"|?*]', "_", n).strip()
    n = re.sub(r"^\.+|[. ]+$", "", n) or "datei"
    if RESERVED.match(n):
        n = "_" + n
    if len(n.encode("utf-8")) > 200:  # Linux/macOS: höchstens 255 Bytes je Name, mit Luft für „ (2)“
        stem, ext = os.path.splitext(n)
        ext = ext if len(ext.encode("utf-8")) <= 20 else ""
        n = stem.encode("utf-8")[:200 - len(ext.encode("utf-8"))].decode("utf-8", "ignore") + ext
    return n


def free_name(folder: Path, name: str) -> Path:
    """Gleicher Name: nie überschreiben, sondern „name (2).ext“."""
    p, stem, ext, i = folder / name, Path(name).stem, Path(name).suffix, 2
    while p.exists() or p.is_symlink():
        p, i = folder / f"{stem} ({i}){ext}", i + 1
    return p


class Throttle:
    """Höchsttempo in MB/s (0 = unbegrenzt); der Wert kommt aus Nexus und darf sich jederzeit ändern."""

    def __init__(self, mbs: float = 2.0):
        self.mbs, self.next = mbs, 0.0

    def take(self, n: int) -> None:
        if self.mbs <= 0:
            return
        now = time.monotonic()
        self.next = max(self.next, now - 0.3) + n / (self.mbs * 1048576)
        if self.next > now:
            time.sleep(self.next - now)


class SlowBody:
    """Sende-Daten häppchenweise hergeben."""

    def __init__(self, data: bytes, limit: Throttle):
        self.view, self.pos, self.limit = memoryview(data), 0, limit

    def read(self, n: int = -1) -> bytes:
        n = 65536 if n is None or n < 0 else min(n, 65536)
        block = bytes(self.view[self.pos:self.pos + n])
        self.pos += len(block)
        self.limit.take(len(block))
        return block


class Api:
    def __init__(self, token: str, url: str = SUPABASE_URL, key: str = SUPABASE_ANON, timeout: float = 120):
        if not TOKEN_RE.match(token or ""):
            raise SystemExit("Token fehlt oder hat das falsche Format (nxp_…). In Nexus › Meine Cloud › Gerät verbinden erzeugen.")
        if not url.startswith("https://") and not url.startswith("http://127.0.0.1"):
            raise SystemExit("Supabase-Adresse muss https sein")
        self.token, self.url, self.key, self.timeout = token, url, key, timeout
        self.receive, self.send = Throttle(), Throttle()

    def _open(self, req):
        try:
            return urllib.request.urlopen(req, timeout=self.timeout)
        except urllib.error.HTTPError as e:
            detail = ""
            try:
                detail = json.loads(e.read() or b"{}").get("message", "")
            except Exception:
                pass
            raise RuntimeError(f"HTTP {e.code} {detail}".strip()) from None

    def rpc(self, fn: str, **params):
        req = urllib.request.Request(f"{self.url}/rest/v1/rpc/{fn}", method="POST",
                                     data=json.dumps({"p_token": self.token, **params}).encode(),
                                     headers={"apikey": self.key, "Authorization": f"Bearer {self.key}",
                                              "Content-Type": "application/json", "User-Agent": "nexus-dateien/1"})
        with self._open(req) as r:
            raw = r.read()
        return json.loads(raw) if raw.strip() else None

    def _check_url(self, url: str) -> str:
        # Nur der eigene Speicher – nie eine beliebige Adresse aus der Datenbank abrufen
        if not isinstance(url, str) or not url.startswith(f"{self.url}/storage/v1/"):
            raise TaskError("Speicher-Adresse ungültig")
        return url

    def fetch(self, url: str, limit: int) -> bytes:
        with self._open(urllib.request.Request(self._check_url(url), headers={"apikey": self.key})) as r:
            blocks, total = [], 0
            while total <= limit:
                block = r.read(min(65536, limit + 1 - total))
                if not block:
                    break
                blocks.append(block)
                total += len(block)
                self.receive.take(len(block))
            data = b"".join(blocks)
        if len(data) > limit:
            raise TaskError("Stück ist größer als erlaubt")
        return data

    def put(self, url: str, data: bytes) -> None:
        req = urllib.request.Request(self._check_url(url), data=SlowBody(data, self.send), method="PUT", headers={
            "Content-Length": str(len(data)),
            "apikey": self.key, "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/octet-stream", "x-upsert": "true"})
        with self._open(req) as r:
            r.read()


class Store:
    """Alles im einen Ordner; Pfade von außen werden streng geprüft."""

    def __init__(self, folder: Path):
        folder.mkdir(parents=True, exist_ok=True)
        self.root = folder.resolve()
        (self.root / TMP).mkdir(exist_ok=True)

    def resolve(self, rel: str) -> Path:
        parts = str(rel or "").split("/")
        if not parts or any(not s or s.startswith(".") or "\\" in s or ":" in s or "\0" in s for s in parts):
            raise TaskError("Pfad ungültig")
        p = self.root.joinpath(*parts)
        if p.is_symlink() or not p.resolve().is_relative_to(self.root):
            raise TaskError("Pfad führt aus dem Ordner hinaus")
        if not p.is_file():
            raise TaskError("Datei gibt es auf dem Gerät nicht mehr")
        return p

    def scan(self) -> list[dict]:
        out = []
        for base, dirs, files in os.walk(self.root, followlinks=False):
            dirs[:] = sorted(d for d in dirs if not d.startswith(".") and not os.path.islink(os.path.join(base, d)))
            for f in sorted(files):
                p = Path(base) / f
                rel = p.relative_to(self.root).as_posix()
                if f.startswith(".") or p.is_symlink() or len(rel) > 400 or f.lower() in ("desktop.ini", "thumbs.db"):
                    continue
                try:
                    st = p.stat()
                    rel.encode("utf-8")
                except (OSError, UnicodeError):
                    continue
                out.append({"p": rel, "s": st.st_size, "m": int(st.st_mtime)})
                if len(out) >= MAX_FILES:
                    return out
        return out

    def free(self) -> int:
        return shutil.disk_usage(self.root).free


class Agent:
    def __init__(self, api: Api, store: Store):
        self.api, self.store = api, store
        self.stop = threading.Event()
        self.sent_listing: str | None = None
        self.moved = False
        self.listed_at = 0.0
        self.vault_due = 0.0

    # --- Aufträge ---
    def up(self, t: dict) -> None:
        tid, idx, cs, chunks, size = t["id"], int(t["idx"]), int(t["chunk_size"]), int(t["chunks"]), int(t["size"])
        if not UUID_RE.match(tid) or not 0 < cs <= MAX_CHUNK or not 0 <= idx < chunks or idx * cs > size:
            raise TaskError("Auftrag ungültig")
        part, done = self.store.root / TMP / f"{tid}.part", self.store.root / TMP / f"{tid}.done"
        if done.exists():  # schon fertig, nur die Rückmeldung ging verloren
            self.api.rpc("nx_pc_agent_ack", p_id=tid, p_idx=idx, p_result=json.loads(done.read_text(encoding="utf-8")))
            return
        if idx > 0 and not part.exists():
            raise TaskError("Teildatei fehlt auf dem Gerät – bitte erneut hochladen")
        if self.store.free() < size - idx * cs + MIN_FREE:
            raise TaskError("Auf dem Gerät ist zu wenig Platz frei")
        info = t.get("part") or {}
        data = self.api.fetch(info.get("url"), cs) if size else b""
        want = min(cs, size - idx * cs)
        if len(data) != want or (size and hashlib.sha256(data).hexdigest() != info.get("sha")):
            raise TaskError("Prüfsumme stimmt nicht – bitte erneut hochladen")
        with open(part, "r+b" if part.exists() else "wb") as f:
            f.seek(idx * cs)
            f.write(data)
            f.truncate()
        if idx + 1 < chunks:
            self.api.rpc("nx_pc_agent_ack", p_id=tid, p_idx=idx)
            return
        if part.stat().st_size != size:
            raise TaskError("Datei ist unvollständig – bitte erneut hochladen")
        digest = hashlib.sha256()
        with open(part, "rb") as f:
            for block in iter(lambda: f.read(1 << 20), b""):
                digest.update(block)
        final = free_name(self.store.root, safe_name(t["name"]))
        os.replace(part, final)
        result = {"path": final.name, "sha256": digest.hexdigest()}
        done.write_text(json.dumps(result), encoding="utf-8")
        if os.name == "nt":  # wie ein Download markieren: Windows warnt vor dem Ausführen
            try:
                with open(f"{final}:Zone.Identifier", "w", encoding="ascii") as z:
                    z.write("[ZoneTransfer]\r\nZoneId=3\r\n")
            except OSError:
                pass
        self.api.rpc("nx_pc_agent_ack", p_id=tid, p_idx=idx, p_result=result)
        log(f"Gespeichert: {final.name} ({size} Bytes)")

    def down(self, t: dict) -> None:
        p, idx, cs = self.store.resolve(t["name"]), int(t["idx"]), int(t["chunk_size"])
        if not 0 < cs <= MAX_CHUNK or idx < 0:
            raise TaskError("Auftrag ungültig")
        if p.stat().st_size != int(t["size"]):
            raise TaskError("Die Datei wurde inzwischen geändert – bitte erneut öffnen")
        with open(p, "rb") as f:
            f.seek(idx * cs)
            data = f.read(cs)
        self.api.put((t.get("part") or {}).get("url"), data)
        self.api.rpc("nx_pc_agent_ack", p_id=t["id"], p_idx=idx, p_sha=hashlib.sha256(data).hexdigest())

    def text(self, t: dict) -> None:
        p = self.store.resolve(t["name"])
        if SECRET.search(p.name):
            raise TaskError("Zugangsdaten-Dateien werden nicht an KIs gegeben")
        off = max(0, int((t.get("args") or {}).get("offset", 0)))
        size = p.stat().st_size
        with open(p, "rb") as f:
            f.seek(off)
            data = f.read(TEXT_BYTES)
        if b"\0" in data:
            raise TaskError("Keine Textdatei (Bild, Video, PDF, Archiv …) – nur Name und Größe sind sichtbar")
        text = None
        for cut in range(4):  # ein angeschnittenes Zeichen am Ende bleibt für die nächste Seite
            try:
                text = data[:len(data) - cut].decode("utf-8")
                data = data[:len(data) - cut]
                break
            except UnicodeDecodeError:
                continue
        if text is None:
            text = data.decode("utf-8", "replace")
        nxt = off + len(data)
        self.api.rpc("nx_pc_agent_ack", p_id=t["id"], p_result={"text": text, "offset": off, "next_offset": nxt, "size": size, "eof": nxt >= size})

    def delete(self, t: dict) -> None:
        p = self.store.resolve(t["name"])
        trash = self.store.root / TRASH
        trash.mkdir(exist_ok=True)
        os.replace(p, free_name(trash, p.name))
        self.api.rpc("nx_pc_agent_ack", p_id=t["id"], p_result={"trash": True})
        log(f"In den Papierkorb: {p.name}")

    # --- Vault-Kopie ---
    def mirror_vault(self) -> None:
        """Alle 5 Minuten: den Creator Vault als Markdown in „Creator Vault/“ ablegen. Server bleibt die Arbeitskopie."""
        if time.monotonic() < self.vault_due:
            return
        self.vault_due = time.monotonic() + 300
        try:
            folder = self.store.root / VAULT_DIR
            target = folder / "Creator Vault.md"
            have = target.read_bytes() if target.is_file() and not target.is_symlink() else b""
            known = hashlib.md5(have).hexdigest() if have else None
            r = self.api.rpc("nx_pc_agent_vault", p_hash=known) or {}
            text = r.get("text")
            if not isinstance(text, str):
                return
            (folder / "Verlauf").mkdir(parents=True, exist_ok=True)
            if folder.is_symlink() or target.is_symlink():
                return
            if have:  # vorheriger Stand (auch eigene Änderungen an der Datei) bleibt je Tag einmal erhalten
                old = folder / "Verlauf" / f"{time.strftime('%Y-%m-%d')}.md"
                if not old.exists():
                    old.write_bytes(have)
            tmp = self.store.root / TMP / "vault.md"
            tmp.write_bytes(text.encode("utf-8"))
            os.replace(tmp, target)
            log("Vault auf dem PC aktualisiert")
        except Exception as e:  # die Dateiübertragung darf daran nicht hängen
            log(f"Vault-Kopie nicht möglich: {e}")

    # --- Schleife ---
    def sync(self) -> list:
        files = None
        listing = None
        if time.monotonic() - self.listed_at > 5:
            files = self.store.scan()
            listing = json.dumps(files)
            self.listed_at = time.monotonic()
            if listing == self.sent_listing:
                files = None
        r = self.api.rpc("nx_pc_agent_sync", p_folder=str(self.store.root), p_free=self.store.free(), p_files=files) or {}
        if files is not None:
            self.sent_listing = listing
        limits = r.get("limits") or {}
        for key, limit in (("down", self.api.receive), ("up", self.api.send)):
            v = limits.get(key)
            if isinstance(v, (int, float)) and v >= 0:
                limit.mbs = v if v == 0 else max(0.25, v)
        return r.get("tasks") or []

    def once(self) -> int:
        tasks = self.sync()
        self.mirror_vault()
        self.moved = any(t.get("dir") in ("up", "down") for t in tasks)
        for t in tasks:
            fn = {"up": self.up, "down": self.down, "text": self.text, "delete": self.delete}.get(t.get("dir"))
            try:
                if not fn:
                    raise TaskError("Unbekannter Auftrag – bitte das Programm auf dem Gerät aktualisieren")
                fn(t)
                if t.get("dir") in ("up", "delete"):
                    self.listed_at = 0.0  # Liste gleich neu melden
            except TaskError as e:
                log(f"Auftrag {str(t.get('id'))[:8]}: {e}")
                self.api.rpc("nx_pc_agent_ack", p_id=t["id"], p_error=str(e))
        self.cleanup_tmp()
        return len(tasks)

    def cleanup_tmp(self) -> None:
        for f in (self.store.root / TMP).iterdir():
            try:
                if time.time() - f.stat().st_mtime > 8 * 86400:
                    f.unlink()
            except OSError:
                pass

    def loop(self) -> None:
        backoff = 0
        busy_until = 0.0
        while not self.stop.is_set():
            try:
                if self.once():
                    busy_until = time.monotonic() + 30
                # Mitten in einer Übertragung gleich das nächste Stück holen
                backoff, wait = 0, 0.1 if self.moved else 1 if time.monotonic() < busy_until else 8
            except Exception as e:
                backoff = min(backoff + 1, 5)
                wait = 5 * 2 ** backoff
                log(f"Verbindung gestört ({e}) – neuer Versuch in {wait} s")
            self.stop.wait(wait)


def claim(code: str, url: str = SUPABASE_URL, key: str = SUPABASE_ANON) -> None:
    """Einmal-Code aus dem Einrichtungs-Befehl gegen das Geräte-Token tauschen und nur für dieses Konto ablegen."""
    if not re.match(r"^nxs_[0-9a-f]{48}$", code or ""):
        raise SystemExit("Code hat das falsche Format")
    req = urllib.request.Request(f"{url}/rest/v1/rpc/nx_pc_claim", method="POST", data=json.dumps({"p_code": code}).encode(),
                                 headers={"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            token = json.loads(r.read())["token"]
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("message", "")
        except Exception:
            msg = ""
        raise SystemExit(msg or f"Einrichten fehlgeschlagen (HTTP {e.code})") from None
    except urllib.error.URLError as e:
        raise SystemExit(f"Keine Verbindung: {e.reason}") from None
    f = HOME / "token"
    fd = os.open(f, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="ascii") as h:
        h.write(token)
    if os.name == "posix":
        os.chmod(f, 0o600)


def read_token() -> str:
    t = os.environ.get("NEXUS_PC_TOKEN", "").strip()
    f = HOME / "token"
    if not t and f.exists():
        if os.name == "posix" and f.stat().st_mode & 0o077:
            raise SystemExit(f"{f} ist für andere lesbar – bitte chmod 600")
        t = f.read_text().strip()
    return t


def folder_setting(arg: str | None) -> Path:
    if arg:
        return Path(arg).expanduser()
    f = HOME / "config.json"
    if f.exists():
        try:
            return Path(json.loads(f.read_text(encoding="utf-8-sig"))["folder"]).expanduser()
        except (ValueError, KeyError):
            raise SystemExit(f"{f} ist kaputt – löschen oder neu einrichten")
    return Path.home() / "Nexus-Dateien"


def main(argv=None) -> None:
    ap = argparse.ArgumentParser(description="Nexus „Meine Cloud“: Dateien auf diesem Gerät speichern")
    ap.add_argument("--folder", help="Ordner für die Dateien")
    ap.add_argument("--check", action="store_true", help="einmal verbinden und beenden")
    ap.add_argument("--claim", metavar="CODE", help="Einmal-Code aus dem Einrichtungs-Befehl einlösen")
    a = ap.parse_args(argv)
    HOME.mkdir(parents=True, exist_ok=True)
    if a.claim:
        claim(a.claim)
        return
    api = Api(read_token())
    agent = Agent(api, Store(folder_setting(a.folder)))
    if a.check:
        agent.sync()
        print(f"Verbunden. Ordner: {agent.store.root}")
        return
    log(f"Gestartet, Ordner {agent.store.root}")
    try:
        agent.loop()
    except KeyboardInterrupt:
        agent.stop.set()


if __name__ == "__main__":
    main()
