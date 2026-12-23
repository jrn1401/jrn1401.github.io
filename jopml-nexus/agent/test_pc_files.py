"""Tests für agent/pc_files.py (ohne Netz): python3 -m unittest agent/test_pc_files.py"""
import hashlib
import tempfile
import time
import unittest
from pathlib import Path

import importlib.util
spec = importlib.util.spec_from_file_location("pc_files", Path(__file__).with_name("pc_files.py"))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

TID = "11111111-1111-1111-1111-111111111111"


class FakeApi:
    def __init__(self, parts=()):
        self.parts, self.acks, self.puts = list(parts), [], []

    def fetch(self, url, limit):
        return self.parts[int(url)]

    def put(self, url, data):
        self.puts.append(data)

    def rpc(self, fn, **kw):
        self.acks.append(kw)


def up(idx, data, size, chunks, name="a.bin", cs=4):
    return {"id": TID, "idx": idx, "chunk_size": cs, "chunks": chunks, "size": size, "name": name,
            "part": {"url": str(idx), "sha": hashlib.sha256(data).hexdigest()}}


class Tests(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.store = m.Store(Path(self.dir.name) / "f")
        m.HOME = Path(self.dir.name)

    def tearDown(self):
        self.dir.cleanup()

    def test_names(self):
        self.assertEqual(m.safe_name("..\\..\\evil.exe"), "evil.exe")
        self.assertEqual(m.safe_name("../.."), "datei")
        self.assertEqual(m.safe_name("con.txt"), "_con.txt")
        self.assertEqual(m.safe_name("a<b>|?.txt. "), "a_b___.txt")

    def test_long_unicode_name_fits_filesystem(self):
        n = m.safe_name("ü" * 300 + "😀.mp4")
        self.assertTrue(n.endswith(".mp4"))
        self.assertLessEqual(len(n.encode()), 200)
        (self.store.root / n).write_text("x")

    def test_paths_stay_inside(self):
        (self.store.root / "ok.txt").write_text("x")
        outside = Path(self.dir.name) / "geheim.txt"
        outside.write_text("x")
        (self.store.root / "link.txt").symlink_to(outside)
        self.assertTrue(self.store.resolve("ok.txt").is_file())
        for bad in ("../geheim.txt", "/etc/passwd", "C:/x", "a\\b", ".nexus-tmp/x", "link.txt", "fehlt.txt"):
            with self.assertRaises(m.TaskError, msg=bad):
                self.store.resolve(bad)
        self.assertEqual([f["p"] for f in self.store.scan()], ["ok.txt"])

    def test_upload_resume_and_checksum(self):
        (self.store.root / "a.bin").write_text("alt")
        api = FakeApi([b"abcd", b"ef"])
        a = m.Agent(api, self.store)
        a.up(up(0, b"abcd", 6, 2))
        a = m.Agent(api, self.store)  # Neustart mitten in der Übertragung
        a.up(up(0, b"abcd", 6, 2))    # Stück doppelt: schadet nicht
        a.up(up(1, b"ef", 6, 2))
        self.assertEqual((self.store.root / "a (2).bin").read_bytes(), b"abcdef")
        self.assertEqual((self.store.root / "a.bin").read_text(), "alt")
        self.assertEqual(api.acks[-1]["p_result"]["sha256"], hashlib.sha256(b"abcdef").hexdigest())
        a.up(up(1, b"ef", 6, 2))      # Rückmeldung ging verloren: keine zweite Kopie
        self.assertFalse((self.store.root / "a (3).bin").exists())

    def test_wrong_checksum_and_missing_part(self):
        a = m.Agent(FakeApi([b"abcd", b"ef"]), self.store)
        with self.assertRaises(m.TaskError):
            a.up(up(0, b"XXXX", 4, 1))
        with self.assertRaises(m.TaskError):
            a.up(up(1, b"ef", 6, 2))

    def test_text_delete_and_secrets(self):
        (self.store.root / "n.txt").write_text("Grüße", encoding="utf-8")
        (self.store.root / "bild.bin").write_bytes(b"\0\1")
        (self.store.root / "server.pem").write_text("x")
        api = FakeApi()
        a = m.Agent(api, self.store)
        a.text({"id": TID, "name": "n.txt", "args": {}})
        self.assertEqual(api.acks[-1]["p_result"]["text"], "Grüße")
        for n in ("bild.bin", "server.pem"):
            with self.assertRaises(m.TaskError):
                a.text({"id": TID, "name": n, "args": {}})
        a.delete({"id": TID, "name": "n.txt"})
        self.assertTrue((self.store.root / ".Papierkorb" / "n.txt").exists())

    def test_only_own_storage_urls(self):
        api = m.Api("nxp_" + "a" * 48, url="https://x.supabase.co", key="k")
        with self.assertRaises(m.TaskError):
            api.fetch("https://boese.example/storage/v1/x", 10)

    def test_throttle_and_slow_body(self):
        t = m.Throttle(1)
        start = time.monotonic()
        body = m.SlowBody(b"x" * (1 << 20), t)
        self.assertEqual(sum(len(b) for b in iter(lambda: body.read(1 << 16), b"")), 1 << 20)
        self.assertGreater(time.monotonic() - start, 0.6)
        t.mbs = 0  # unbegrenzt wirkt sofort
        start = time.monotonic()
        t.take(1 << 30)
        self.assertLess(time.monotonic() - start, 0.1)



class VaultMirrorTest(unittest.TestCase):
    def test_writes_keeps_old_and_survives_errors(self):
        class Api:
            text, fail = "# Creator Vault\n\n## Stand\n", False

            def rpc(self, fn, **p):
                if self.fail:
                    raise RuntimeError("HTTP 404")
                h = hashlib.md5(self.text.encode()).hexdigest()
                return {"hash": h} if p.get("p_hash") == h else {"hash": h, "text": self.text}

        with tempfile.TemporaryDirectory() as d:
            api = Api()
            a = m.Agent(api, m.Store(Path(d)))
            (Path(d) / m.TMP).mkdir(exist_ok=True)
            target = Path(d) / "Creator Vault" / "Creator Vault.md"
            a.mirror_vault()
            self.assertEqual(target.read_bytes().decode(), api.text)
            target.write_text("selbst geändert", encoding="utf-8")
            a.vault_due = 0.0
            a.mirror_vault()
            self.assertEqual(target.read_bytes().decode(), api.text)
            old = list((target.parent / "Verlauf").iterdir())
            self.assertEqual(old[0].read_text(encoding="utf-8"), "selbst geändert")
            api.fail, a.vault_due = True, 0.0
            a.mirror_vault()
            self.assertTrue(target.is_file())

if __name__ == "__main__":
    unittest.main()
