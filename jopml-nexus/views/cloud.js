// #/cloud – „Meine Cloud“: Dateien auf den eigenen Geräten (PC, Laptop). Für alle Nutzer, Admin und Konten.
// Der Server vermittelt nur (nx_pc_files.sql); gespeichert wird auf dem Gerät (agent/pc_files.py).
import { sb, q, rpc } from "../lib/api.js";
import { h, icon, clear, fmtBytes, fmtAgo, empty, toast, toastErr, modal, confirmDialog, formModal, copyText, meter, debounce, patch, liveUpdate } from "../lib/ui.js";
import { uploadToDevice, downloadFromDevice, partPath } from "../lib/pctransfer.js";
import { listTargets, pickTarget } from "../lib/targets.js";
import { SPEEDS, loadSpeed, saveSpeed, validSpeed, throttle, chunkFor } from "../lib/pcspeed.js";

const BUCKET = "cc-files";
const RAW = "https://jrn1401.github.io/jopml-nexus";
const fail = ({ data, error }) => { if (error) throw error; return data; };
const takeUp = throttle(() => loadSpeed().up), takeDown = throttle(() => loadSpeed().down);
// Herunterladen häppchenweise lesen: So bremst auch das Netz, nicht nur die Anzeige
async function slowGet(path) {
  const url = fail(await sb.storage.from(BUCKET).createSignedUrl(path, 600)).signedUrl;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Herunterladen fehlgeschlagen (${res.status})`);
  const reader = res.body.getReader(), parts = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return new Blob(parts);
    parts.push(value);
    await takeDown(value.length);
  }
}
export const io = {
  chunk: () => chunkFor(loadSpeed().up),
  rpc: async (fn, args) => fail(await sb.rpc(fn, args)),
  row: async (id) => fail(await sb.from("nx_pc_transfers").select("status,error,got,parts,result").eq("id", id).maybeSingle()),
  put: async (path, blob) => { await takeUp(blob.size); return fail(await sb.storage.from(BUCKET).upload(path, blob, { contentType: "application/octet-stream", upsert: false })); },
  sign: async (path) => fail(await sb.storage.from(BUCKET).createSignedUrl(path, 7 * 86400)).signedUrl,
  signUpload: async (path) => fail(await sb.storage.from(BUCKET).createSignedUploadUrl(path)).signedUrl,
  get: slowGet,
  remove: async (paths) => fail(await sb.storage.from(BUCKET).remove(paths)),
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
};

// Laufende Übertragungen überleben den Seitenwechsel: id → {name, label, fraction}
const running = new Map();
let redraw = () => {};
let lock = null;
const keepAwake = async () => { try { lock = running.size ? (lock && !lock.released ? lock : await navigator.wakeLock?.request("screen")) : (await lock?.release(), null); } catch { /* nicht überall erlaubt */ } };
document.addEventListener("visibilitychange", () => { if (!document.hidden && running.size) keepAwake(); });
window.addEventListener("beforeunload", (e) => { if (running.size) e.preventDefault(); });

// Die gewählte Datei merkt sich der Browser, bis sie angekommen ist: Nach Neuladen oder Schließen läuft sie von selbst weiter.
function store(mode, fn) {
  return new Promise((res, rej) => {
    const open = window.indexedDB.open("nx-cloud", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("uploads");
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("uploads", mode), r = fn(tx.objectStore("uploads"));
      tx.oncomplete = () => { open.result.close(); res(r.result); };
      tx.onerror = tx.onabort = () => { open.result.close(); rej(tx.error); };
    };
  });
}
const remember = (key, v) => store("readwrite", (s) => s.put(v, key)).catch(() => {});   // zu wenig Platz: dann nur „Fortsetzen“
const forget = (key) => store("readwrite", (s) => s.delete(key)).catch(() => {});

// Solange übertragen wird, lädt Nexus sich für Updates nicht neu (app.js)
const busy = () => { window.nxTransfers = running.size; if (!running.size) window.dispatchEvent(new Event("nx-transfers-done")); };

export async function upload(uid, device, file, saved) {
  const key = `${uid}:${device.id}:${file.name}:${file.size}`;
  if (running.has(key)) return;
  const job = { name: file.name, state: "Läuft", label: "Startet …", fraction: 0 };
  const run = async () => {
    running.set(key, job); busy(); keepAwake(); redraw();
    const park = saved ? !!saved.park : device.online === false;
    const entry = { uid, deviceId: device.id, deviceName: device.name, file, id: saved?.id, park };
    if (!saved) await remember(key, entry);
    try {
      const r = await uploadToDevice(io, { uid, deviceId: device.id, file, park, onStart: (t) => { job.id = t.id; remember(key, { ...entry, id: t.id }); }, onProgress: (p) => {
        job.fraction = p.fraction;
        const waiting = !p.parked && (p.sent - p.got >= 4 || (p.sent === p.chunks && !p.done));
        job.state = p.offline || waiting ? "Angehalten" : "Läuft";
        job.label = p.offline ? "keine Verbindung, versucht es weiter" : p.parked ? `${Math.round(p.fraction * 100)} % auf den Server (für „${device.name}“)` : waiting ? `wartet auf „${device.name}“` : `${Math.round(p.fraction * 100)} % auf „${device.name}“`;
        redraw();
      } });
      await forget(key);
      toast(r?.parked ? `„${file.name}“ liegt auf dem Nexus-Server und wandert auf „${device.name}“, sobald es an ist` : `Fertig: „${r?.path || file.name}“ liegt jetzt auf ${device.name}`, "ok", r?.parked ? 8000 : undefined);
    } catch (e) {
      if (e?.final || e?.code === "P0001") await forget(key);
      toast(`${file.name}: ${e.message || e}`, "err", 9000);
    }
    running.delete(key); busy(); keepAwake(); redraw(true);
  };
  // Nur ein Tab überträgt dieselbe Datei
  if (navigator.locks) await navigator.locks.request(`nx-up:${key}`, { ifAvailable: true }, (lock) => lock && run());
  else await run();
}

/** Beim Start von Nexus und beim Öffnen der Seite: angefangene Uploads selbst fortsetzen. */
export async function resumeUploads() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session || !window.indexedDB) return;
  const uid = session.user.id;
  const keys = await store("readonly", (s) => s.getAllKeys()).catch(() => []);
  for (const key of keys.filter((k) => String(k).startsWith(`${uid}:`))) {
    const v = await store("readonly", (s) => s.get(key)).catch(() => null);
    if (!v?.file || running.has(key)) continue;
    if (v.id) {
      let row;
      try { row = await io.row(v.id); } catch { continue; }   // gerade kein Netz: später
      if (row?.status !== "open") { await forget(key); continue; }
    }
    upload(uid, { id: v.deviceId, name: v.deviceName }, v.file, v);
  }
}

function preview(name, blob) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  const type = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm",
    mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", pdf: "application/pdf" }[ext] || "application/octet-stream";   // nie als HTML/SVG anzeigen
  const file = new window.File([blob], name.split("/").pop(), { type });
  const url = URL.createObjectURL(file);
  const media = type.startsWith("image/") ? h("img", { src: url, alt: name, style: { maxWidth: "100%", maxHeight: "60vh" } })
    : type.startsWith("video/") ? h("video", { src: url, controls: true, playsinline: true, style: { maxWidth: "100%", maxHeight: "60vh" } })
      : type.startsWith("audio/") ? h("audio", { src: url, controls: true }) : null;
  modal(file.name, h("div.stack", { style: { gap: "10px" } }, media,
    h("div.row.wrap", { style: { gap: "8px" } },
      h("a.btn.primary", { href: url, download: file.name }, icon("download"), "Auf diesem Gerät speichern"),
      navigator.canShare?.({ files: [file] }) ? h("button.btn", { onclick: () => navigator.share({ files: [file] }).catch(() => {}) }, icon("users"), "Teilen / Öffnen mit …") : null)),
  { wide: true, onClose: () => URL.revokeObjectURL(url) });
}

async function open(uid, device, f) {
  const job = { name: f.path, state: "Läuft", label: "Wird vom Gerät geholt …", fraction: 0 };
  const key = `down:${device.id}:${f.path}`;
  if (running.has(key)) return;
  running.set(key, job); busy(); redraw();
  try {
    preview(f.path, await downloadFromDevice(io, { uid, deviceId: device.id, path: f.path, onStart: (t) => { job.id = t.id; },
      onProgress: (p) => { job.fraction = p.fraction; job.label = `${Math.round(p.fraction * 100)} % geholt`; redraw(); } }));
  } catch (e) { toast(`${f.path}: ${e.message || e}`, "err", 9000); }
  running.delete(key); busy(); redraw(true);
}

// Stücke entfernen, die von abgebrochenen oder fertigen Übertragungen im Speicher liegen geblieben sind.
// „park“-Stücke (Gerät war aus) bleiben, bis das Gerät die ganze Datei geprüft gespeichert hat (Übertragung nicht mehr offen).
async function sweep(uid) {
  const list = async (path) => fail(await sb.storage.from(BUCKET).list(path, { limit: 1000 })) || [];
  for (const dir of ["pc", "park"]) {
    const dirs = await list(`u/${uid}/${dir}`);
    if (!dirs.length) continue;
    const rows = await q(sb.from("nx_pc_transfers").select("id,got").eq("status", "open").in("id", dirs.map((d) => d.name)));
    const got = new Map(rows.map((r) => [r.id, r.got]));
    for (const d of dirs) {
      if (dir === "park" && got.has(d.name)) continue;
      const parts = await list(`u/${uid}/${dir}/${d.name}`);
      const old = parts.filter((p) => !got.has(d.name) || Number(p.name) < got.get(d.name)).map((p) => `u/${uid}/${dir}/${d.name}/${p.name}`);
      if (old.length) await io.remove(old);
    }
  }
}

// Wartende Datei direkt vom Server holen, solange das Gerät sie noch nicht hat
async function openParked(uid, t) {
  const key = `park:${t.id}`;
  if (running.has(key)) return;
  const job = { id: t.id, name: t.name, state: "Läuft", label: "Wird vom Server geholt …", fraction: 0 };
  running.set(key, job); busy(); redraw();
  try {
    const parts = [];
    for (let i = 0; i < t.chunks; i++) {
      parts.push(await io.get(partPath(uid, t.id, i, "park")));
      job.fraction = (i + 1) / t.chunks; redraw();
    }
    preview(t.name, new Blob(parts));
  } catch (e) { toast(`${t.name}: ${e.message || e}`, "err", 9000); }
  running.delete(key); busy(); redraw(true);
}

// Welches System? Handys und iPads richten nichts ein → Vorauswahl Windows, umschaltbar.
function detectOs() {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "win";
  return /Macintosh/.test(ua) ? "mac" : /Linux|X11|CrOS/.test(ua) ? "linux" : "win";
}
// Ein Befehl für alles: Python (falls nötig), Dateien und Vault-Kopie
const UNIX = `curl -fsSL ${RAW}/tools/pc-dateien/install.sh -o ~/nexus-dateien.sh && bash ~/nexus-dateien.sh`;
// Der Befehl zum Einrichten enthält den Schlüssel gleich mit
const withKey = (s, key) => (s.id === "win" ? s.cmd.replace(/"$/, ` -Key ${key}"`) : `${s.cmd} --key ${key}`);
// Ohne $-Variablen: so läuft der Befehl in PowerShell und in der Eingabeaufforderung, auch bei Namen mit Leerzeichen
const WIN = `powershell -ExecutionPolicy Bypass -Command "cd ~; iwr -useb ${RAW}/tools/pc-dateien/install-windows.ps1 -OutFile nexus-setup.ps1; .\\nexus-setup.ps1"`;
const SYSTEMS = [
  { id: "win", name: "Windows", cmd: WIN, remove: WIN.replace(/nexus-setup\.ps1"$/, 'nexus-setup.ps1 -Uninstall"'),
    open: ["Drücke die Windows-Taste (unten links auf der Tastatur, mit dem Fenster-Zeichen).", "Tippe powershell und drücke Enter. Es öffnet sich ein blaues oder schwarzes Fenster."],
    paste: "Klicke mit der rechten Maustaste in das Fenster (oder Strg und V). Dann Enter drücken.",
    after: "Fehlt Python, holt der Befehl es selbst. Ohne Admin-Rechte.",
    help: "Meldet Windows, dass Skripte auf diesem Rechner gesperrt sind, oder schlägt der Virenschutz an: nicht abschalten. Auf Firmen- und Schulrechnern muss das die IT erlauben." },
  { id: "mac", name: "macOS", cmd: UNIX, remove: "bash ~/nexus-dateien.sh --uninstall",
    open: ["Drücke die Befehlstaste (⌘) und die Leertaste gleichzeitig.", "Tippe Terminal und drücke Enter. Es öffnet sich ein Fenster mit Text."],
    paste: "Drücke ⌘ und V, dann Enter.",
    after: "Fehlt Python, öffnet sich ein Fenster von Apple: „Installieren“ anklicken, warten, dann den Befehl noch einmal einfügen.",
    help: "Solange der Mac schläft, gilt er als „aus“." },
  { id: "linux", name: "Linux", cmd: UNIX, remove: "bash ~/nexus-dateien.sh --uninstall",
    open: ["Drücke Strg, Alt und T gleichzeitig (oder suche im Menü nach Terminal)."],
    paste: "Drücke Strg, Umschalt und V, dann Enter. Kein sudo davor.",
    after: "Fehlt Python, sagt dir das Programm, mit welchem Befehl du es nachinstallierst. Bei fast allen Linux-Systemen ist es schon da.",
    help: "Homelab oder Server ohne Anmeldung: danach einmal „loginctl enable-linger $(id -un)“ ausführen." },
];

// Zeigt, ob das Gerät sich seit dem Öffnen gemeldet hat und ob die Vault-Kopie da ist
function watchSetup(deviceId, box) {
  const since = Date.now();
  let seen = false;
  const timer = setInterval(async () => {
    if (!box.isConnected) { if (seen) clearInterval(timer); return; }
    seen = true;
    const d = (await rpc("nx_pc_overview").catch(() => null))?.devices.find((x) => x.id === deviceId);
    if (!d?.online || !d.last_seen || new Date(d.last_seen) < since) return;
    const vault = (await q(sb.from("nx_pc_files").select("path").eq("device_id", deviceId).like("path", "Creator Vault/%").limit(1)).catch(() => [])).length;
    box.className = "banner ok";
    box.textContent = vault ? "✓ Verbunden. Dateien und Vault-Kopie laufen." : "✓ Verbunden. Dateien laufen, die Vault-Kopie folgt in wenigen Minuten.";
    if (vault) clearInterval(timer);
  }, 3000);
}

function setupModal(name, key, oneTime, deviceId) {
  const row = (cmd) => h("div.row", { style: { gap: "6px", alignItems: "flex-start" } },
    h("pre.code", { style: { flex: "1", minWidth: 0, whiteSpace: "pre-wrap", wordBreak: "break-all", margin: 0 } }, cmd), h("button.btn.sm", { onclick: () => copyText(cmd) }, "Kopieren"));
  const body = h("div.stack", { style: { gap: "10px" } });
  const tabs = h("div.tabs");
  const show = (s) => {
    tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.id === s.id));
    clear(body, h("ol", { style: { paddingLeft: "20px", margin: 0, lineHeight: 1.6 } },
      s.open.map((x) => h("li", x)),
      h("li", "Kopiere diesen Befehl (der Schlüssel steckt schon drin):", row(withKey(s, key))),
      h("li", s.paste),
      h("li", "Fragt es nach einem Ordner, drücke einfach Enter."),
      h("li", "Geschafft, wenn dort „FERTIG!“ steht und oben in diesem Fenster „Verbunden“ erscheint.")),
      h("p.faint", { style: { margin: 0, fontSize: "12.5px" } }, `${s.after} ${s.help}`),
      h("details", h("summary", { style: { cursor: "pointer", fontSize: "12.5px" } }, "Später wieder entfernen (Dateien bleiben)"), row(s.remove)));
  };
  SYSTEMS.forEach((s) => tabs.append(h("button", { dataset: { id: s.id }, onclick: () => show(s) }, s.name)));
  show(SYSTEMS.find((s) => s.id === detectOs()));
  const status = h("div.banner", `Warte auf „${name}“ …`);
  modal(`${name} verbinden`, h("div.stack", { style: { gap: "10px" } }, status,
    h("p", { style: { margin: 0 } }, "Mach das auf dem Rechner, der die Dateien speichern soll. Am einfachsten öffnest du diese Seite gleich dort."),
    h("div.banner.warn", oneTime
      ? "Der Befehl gilt 30 Minuten und nur einmal. Zu spät? Beim Gerät auf „Neuer Befehl“ tippen."
      : "Der Befehl enthält den Geräte-Schlüssel und wird nur jetzt angezeigt. Gib ihn nicht weiter."),
    tabs, body), { wide: true, onClose: () => redraw(true) });
  watchSetup(deviceId, status);
}

const noSetupSql = (e) => /does not exist|Could not find the function/.test(String(e?.message));
async function newCommand(d) {
  if (d.last_seen && !(await confirmDialog("Neuen Befehl erzeugen?", `Sobald du ihn auf „${d.name}“ ausführst, gilt der alte Schlüssel nicht mehr. Die Dateien bleiben.`, { ok: "Erzeugen", danger: false }))) return;
  try { setupModal(d.name, await rpc("nx_pc_setup_code", { p_device: d.id }), true, d.id); }
  catch (e) { toastErr(noSetupSql(e) ? new Error("Dafür fehlt noch die SQL-Datei cloud-setupcode-2026-12-22.sql.") : e); }
}

const addDevice = () => formModal("Gerät verbinden", [{ name: "name", label: "Name des Geräts", placeholder: "z. B. Gaming-PC oder Homelab", required: true, max: 80 }], async (v) => {
  const r = await rpc("nx_pc_device_create", { p_name: v.name });
  try { setupModal(v.name, await rpc("nx_pc_setup_code", { p_device: r.id }), true, r.id); }
  catch (e) { if (!noSetupSql(e)) throw e; setupModal(v.name, r.token, false, r.id); }
}, { submit: "Schlüssel erzeugen" });

// Tempo wählen: feste Stufen oder eigener Wert
function speedField(label, value, onchange) {
  const fixed = SPEEDS.some(([v]) => v === value);
  const own = h("input.input", { type: "number", min: 0.25, max: 1000, step: 0.25, value: fixed ? "" : value, hidden: fixed, "aria-label": `${label}: eigener Wert in MB/s`, placeholder: "MB/s", style: { width: "90px" },
    onchange: (e) => { const v = Number(e.target.value); if (v > 0 && validSpeed(v)) onchange(v); else toast("Zwischen 0,25 und 1000 MB/s", "info"); } });
  const sel = h("select.input", { style: { width: "auto" }, "aria-label": label, onchange: (e) => {
    own.hidden = e.target.value !== "own";
    if (own.hidden) onchange(Number(e.target.value)); else own.focus();
  } }, SPEEDS.map(([v, text]) => h("option", { value: String(v), selected: v === value }, text)), h("option", { value: "own", selected: !fixed }, "Eigener Wert"));
  return h("div.row.wrap", { style: { gap: "8px" } }, h("span", { style: { minWidth: "96px" } }, label), sel, own);
}

function localSpeed() {
  const v = loadSpeed();
  const set = (k) => (n) => { v[k] = n; saveSpeed(v); toast("Gespeichert – gilt sofort", "info"); };
  return h("details.card", { style: { marginBottom: "16px" } }, h("summary", { style: { padding: "12px 16px", cursor: "pointer" } }, "Tempo auf diesem Handy oder Rechner begrenzen"),
    h("div.card-body.stack", { style: { gap: "8px" } }, speedField("Hochladen", v.up, set("up")), speedField("Herunterladen", v.down, set("down")),
      h("div.faint", { style: { fontSize: "12px" } }, "Gilt nur für dieses Gerät. Das Speicher-Gerät stellst du unten bei „Tempo“ ein.")));
}

function deviceSpeed(d) {
  const v = { down: Number(d.limit_down), up: Number(d.limit_up) };
  const set = (k) => (n) => {
    v[k] = n;
    rpc("nx_pc_device_speed", { p_device: d.id, p_down: v.down, p_up: v.up }).then(() => { toast("Gespeichert – gilt nach wenigen Sekunden", "info"); redraw(true); }, toastErr);
  };
  modal(`Tempo für ${d.name}`, h("div.stack", { style: { gap: "8px" } }, speedField("Empfangen", v.down, set("down")), speedField("Senden", v.up, set("up")),
    h("div.faint", { style: { fontSize: "12px" } }, "Empfangen heißt: Dateien kommen auf diesem Gerät an. Senden heißt: du holst eine Datei von dort.")));
}

export default async function cloudView() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user || user.is_anonymous) return h("div", h("div.page-head", h("div", h("h1", "Meine Cloud"))), h("div.card", empty("lock", "Nur mit Google-Konto", "Melde dich mit Google an, um eigene Geräte zu verbinden.")));
  const uid = user.id;
  const st = { q: "", device: null };
  let o, files = [], recent = [], info = null, parked = [];
  try { o = await rpc("nx_pc_overview"); }
  catch (e) {
    if (!/does not exist|Could not find the function/.test(String(e.message))) throw e;
    return h("div", h("div.page-head", h("div", h("h1", "Meine Cloud"))), h("div.card", empty("server", "Noch nicht eingerichtet", "Die Datenbank-Erweiterung nx_pc_files.sql fehlt noch.")));
  }
  const shortcut = h("div");
  const vaultNote = h("p.faint", { hidden: true, style: { fontSize: "13px" } }, "Dein Creator Vault wird automatisch mit auf dein Gerät kopiert (Ordner „Creator Vault“, alle 5 Minuten). Steht beim Gerät „noch keine Vault-Kopie“, führe dort „Neuer Befehl“ aus.");
  const devicesBox = h("div.grid", { style: { gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", marginBottom: "16px" } });
  const jobsBox = h("div"), listBox = h("div"), usage = h("span.faint", { style: { fontSize: "12px" } });
  const input = h("input", { type: "file", multiple: true, hidden: true, onchange: async (e) => {
    const picked = [...e.target.files]; e.target.value = "";
    const d = o.devices.find((x) => x.id === st.device);
    if (!d) return toast("Verbinde zuerst ein Gerät", "info");
    if (!d.online) toast(info ? `${d.name} ist aus. Die Datei liegt erstmal auf dem Nexus-Server und wandert später auf das Gerät.` : `${d.name} ist gerade aus. Der Upload wartet, bis es läuft – lass diese Seite offen.`, "info", 9000);
    for (const f of picked) await upload(uid, info ? d : { ...d, online: true }, f);   // nacheinander; ohne Ziele-SQL wartet der Upload
  } });
  const target = h("select.input", { style: { width: "auto" }, "aria-label": "Speichern auf", onchange: (e) => { st.device = e.target.value; drawShortcut(); } });
  const upBtn = h("button.btn.primary", { onclick: () => (st.device === "server" ? (location.hash = "#/dateien") : input.click()) }, icon("upload"), "Hochladen");

  function drawDevices() {
    const targets = listTargets(o, info), choices = targets.filter((t) => t.kind === "device" || info);
    st.device = choices.some((t) => t.id === st.device) ? st.device : pickTarget(targets)?.id;
    clear(target, choices.map((t) => h("option", { value: t.id, selected: t.id === st.device }, `${t.name}${t.online ? "" : " (aus)"}`)));
    const mainBtn = (id) => (!info ? null : info.main === id ? h("span.badge.b-pri", "Hauptziel")
      : h("button.btn.ghost.sm", { onclick: () => rpc("nx_pc_main_set", { p_device: id === "server" ? null : id }).then(() => { st.device = null; redraw(true); }, toastErr) }, "Als Hauptziel"));
    target.hidden = upBtn.hidden = !o.devices.length;
    vaultNote.hidden = !o.devices.length;
    clear(devicesBox, o.devices.map((d) => h("div.card", h("div.card-body",
      h("div.row", { style: { justifyContent: "space-between", gap: "8px" } }, h("strong.ellipsis", d.name),
        h("span.badge", { class: d.online ? "b-ok" : "b-idle" }, d.online ? "An" : d.last_seen ? `Aus · ${fmtAgo(d.last_seen)}` : "Noch nie verbunden")),
      h("div.faint.ellipsis", { title: d.folder || "", style: { fontSize: "12px" } }, d.folder || "Ordner wird beim Einrichten gewählt"),
      meter(100 * d.used_bytes / (d.max_gb * 1073741824)),
      d.last_seen ? h("div.faint", { style: { fontSize: "12px" } }, files.some((f) => f.device_id === d.id && f.path.startsWith("Creator Vault/")) ? "✓ Vault-Kopie auf dem Gerät" : "Noch keine Vault-Kopie auf dem Gerät") : null,
      h("div.row.wrap", { style: { justifyContent: "space-between", fontSize: "12px", gap: "6px" } },
        h("span.faint", `${fmtBytes(d.used_bytes)} von ${d.max_gb} GB${d.free_bytes == null ? "" : ` · ${fmtBytes(d.free_bytes)} frei`}`),
        h("span.row.wrap", { style: { gap: "2px" } }, mainBtn(d.id),
          h("button.btn.ghost.sm", { onclick: () => formModal("Platzgrenze", [{ name: "gb", label: "Höchstens (GB)", type: "number", value: d.max_gb, min: 1 }],
            async (v) => { await rpc("nx_pc_device_set", { p_device: d.id, p_max_gb: Number(v.gb) }); redraw(true); }) }, "Grenze"),
          d.limit_down == null ? null : h("button.btn.ghost.sm", { onclick: () => deviceSpeed(d) }, "Tempo"),
          h("button.btn.ghost.sm", { title: "Befehl zum Einrichten erneut anzeigen", onclick: () => newCommand(d) }, "Neuer Befehl"),
          h("button.icon-btn", { title: "Gerät entfernen", "aria-label": `${d.name} entfernen`, onclick: async () => {
            if (await confirmDialog("Gerät entfernen?", `${d.name} wird getrennt. Die Dateien bleiben auf dem Gerät.`, { ok: "Entfernen" }))
              rpc("nx_pc_device_revoke", { p_device: d.id }).then(() => redraw(true), toastErr);
          } }, icon("trash")))))))) ;
    const srv = targets.find((t) => t.kind === "server");
    if (info && o.devices.length) devicesBox.append(h("div.card", h("div.card-body",
      h("div.row", { style: { justifyContent: "space-between", gap: "8px" } }, h("strong", "Nexus-Server"), h("span.badge.b-ok", "An")),
      h("div.faint", { style: { fontSize: "12px" } }, "Zwischenablage, wenn deine Geräte aus sind"),
      srv.limit === null ? null : meter(100 * srv.used / Math.max(1, srv.limit)),
      h("div.row.wrap", { style: { justifyContent: "space-between", fontSize: "12px", gap: "6px" } },
        h("span.faint", srv.limit === null ? `${fmtBytes(srv.used)} belegt` : `${fmtBytes(srv.used)} von ${fmtBytes(srv.limit)}${srv.used >= srv.limit ? " · voll" : ""}`),
        h("span.row.wrap", { style: { gap: "2px" } }, mainBtn("server"), h("a.btn.ghost.sm", { href: "#/dateien" }, "Dateien"))))));
    usage.textContent = o.month_limit_mb < 0 ? `Diesen Monat übertragen: ${fmtBytes(o.month_bytes)}` : `Diesen Monat übertragen: ${fmtBytes(o.month_bytes)} von ${fmtBytes(o.month_limit_mb * 1048576)}`;
  }

  // Jede Datei zeigt eindeutig: Läuft, Angehalten, Fertig oder Fehlgeschlagen
  function drawJobs() {
    const badge = { "Auf dem Server": "b-pri", "Läuft": "b-pri", "Angehalten": "b-warn", "Fertig": "b-ok", "Fehlgeschlagen": "b-bad" };
    const dev = (id) => o.devices.find((d) => d.id === id)?.name || "Gerät";
    const item = (name, state, label, fraction, ...actions) => h("div", { style: { marginBottom: "10px" } },
      h("div.row", { style: { justifyContent: "space-between", gap: "8px" } }, h("span.ellipsis", name),
        h("span.row", { style: { gap: "4px" } }, h("span.badge", { class: badge[state] }, state), ...actions)),
      h("div.faint", { style: { fontSize: "12px" } }, label),
      fraction === null ? null : meter(fraction * 100, [101, 101]));
    const stop = (id, name) => h("button.icon-btn", { title: "Verwerfen", "aria-label": `${name} verwerfen`, onclick: () => rpc("nx_pc_cancel", { p_id: id }).then(() => redraw(true), toastErr) }, icon("x"));
    const here = new Set([...running.values()].map((j) => j.id));
    const rows = [...running.values()].map((j) => item(j.name, j.state, j.label, j.fraction, j.id ? stop(j.id, j.name) : null));
    for (const t of recent) {
      if (here.has(t.id) || t.parked && t.status === "open") continue;
      const pct = Math.round((100 * t.got) / Math.max(1, t.chunks));
      if (t.status === "done") rows.push(item(t.name, "Fertig", `liegt auf „${dev(t.device_id)}“ (${fmtAgo(t.updated_at)})`, null));
      else if (t.status === "failed") rows.push(item(t.name, "Fehlgeschlagen", t.error || "Bitte noch einmal hochladen", null));
      else if (Date.now() - new Date(t.updated_at) > 30_000) {
        rows.push(item(t.name, "Angehalten", `bei ${pct} % stehen geblieben – tippe auf „Fortsetzen“ und wähle dieselbe Datei`, t.got / Math.max(1, t.chunks),
          h("button.btn.sm", { onclick: () => { st.device = t.device_id; target.value = t.device_id; input.click(); } }, "Fortsetzen"), stop(t.id, t.name)));
      }
    }
    for (const t of parked) {
      if (here.has(t.id)) continue;
      const complete = t.sent >= t.chunks, gone = !o.devices.some((d) => d.id === t.device_id), others = o.devices.filter((d) => d.id !== t.device_id);
      const label = !complete ? `erst ${Math.round((100 * t.sent) / t.chunks)} % auf dem Server – tippe auf „Fortsetzen“ und wähle dieselbe Datei`
        : gone ? "Das Zielgerät wurde entfernt. Wähle ein anderes oder lade die Datei herunter."
          : `${fmtBytes(t.size)} – wandert auf „${dev(t.device_id)}“, sobald es an ist${t.error ? ` · letzter Versuch: ${t.error}` : ""}`;
      rows.push(item(t.name, complete ? "Auf dem Server" : "Angehalten", label, null,
        complete ? h("button.icon-btn", { title: "Herunterladen", "aria-label": `${t.name} herunterladen`, onclick: () => openParked(uid, t) }, icon("download"))
          : h("button.btn.sm", { onclick: () => { st.device = t.device_id; target.value = t.device_id; input.click(); } }, "Fortsetzen"),
        complete && others.length ? h("select.input", { style: { width: "auto" }, "aria-label": `${t.name} auf anderes Gerät`, onchange: (e) => rpc("nx_pc_retarget", { p_id: t.id, p_device: e.target.value }).then(() => redraw(true), toastErr) },
          h("option", { value: "" }, "Anderes Gerät …"), others.map((d) => h("option", { value: d.id }, d.name))) : null,
        h("button.icon-btn", { title: "Verwerfen", "aria-label": `${t.name} verwerfen`, onclick: async () => {
          if (await confirmDialog("Datei verwerfen?", `„${t.name}“ liegt nur auf dem Server und wird gelöscht.`, { ok: "Verwerfen" })) rpc("nx_pc_cancel", { p_id: t.id }).then(() => redraw(true), toastErr);
        } }, icon("x"))));
    }
    patch(jobsBox, rows.length ? h("div.card", { style: { marginBottom: "16px" } }, h("div.card-body", rows,
      running.size ? h("div.faint", { style: { fontSize: "12px" } }, "Lass Nexus dabei offen. Sperrt das Handy den Bildschirm, hält die Übertragung an und läuft danach von selbst weiter.") : null)) : null);
  }

  // Am Rechner: liegt die Datei schon auf dem Speicher-Gerät, ist der Ordner der kurze Weg
  function drawShortcut() {
    const d = o.devices.find((x) => x.id === st.device);
    const desktop = !/Android|iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
    clear(shortcut, desktop && d?.folder ? h("div.na-note", { style: { marginBottom: "12px" } }, icon("folder"),
      h("div", `Liegt die Datei schon auf „${d.name}“? Dann lade sie nicht hoch, sondern lege sie in den Ordner ${d.folder} – sie steht nach ein paar Sekunden in der Liste. `,
        h("button.btn.ghost.sm", { onclick: () => copyText(d.folder) }, "Pfad kopieren"))) : null);
  }

  function drawFiles() {
    const names = Object.fromEntries(o.devices.map((d) => [d.id, d]));
    const rows = files.filter((f) => names[f.device_id] && (!st.q || f.path.toLowerCase().includes(st.q)));
    clear(listBox, !o.devices.length ? h("div.card", empty("server", "Noch kein Gerät verbunden",
      "Verbinde deinen PC oder Laptop. Danach lädst du vom Handy hoch, und die Datei liegt auf diesem Gerät.", h("button.btn.primary", { onclick: addDevice }, icon("plus"), "Gerät verbinden")))
      : !rows.length ? h("div.card", empty("file", st.q ? "Keine Treffer" : "Noch keine Dateien", st.q ? "" : "Lade etwas hoch oder lege Dateien am PC in den Ordner."))
        : h("div.card", h("div.table-wrap", h("table.table.responsive", h("thead", h("tr", h("th", "Datei"), h("th", "Gerät"), h("th", "Größe"), h("th", "Geändert"), h("th", ""))),
          h("tbody", rows.slice(0, 300).map((f) => { const d = names[f.device_id]; return h("tr",
            h("td", { "data-l": "Datei", style: { wordBreak: "break-all" } }, f.path),
            h("td", { "data-l": "Gerät" }, h("span.badge", { class: d.online ? "b-ok" : "b-idle" }, `${d.name} · ${d.online ? "an" : "aus"}`)),
            h("td", { "data-l": "Größe" }, fmtBytes(f.size)), h("td", { "data-l": "Geändert" }, fmtAgo(f.mtime)),
            h("td", { "data-l": "" }, h("div.row", { style: { gap: "2px", justifyContent: "flex-end" } },
              h("button.icon-btn", { title: d.online ? "Öffnen / herunterladen" : "Gerät ist aus", "aria-label": `${f.path} öffnen`,
                onclick: () => (d.online ? open(uid, d, f) : toast(`${d.name} ist aus. Die Datei ist erst abrufbar, wenn es läuft.`, "info", 6000)) }, icon("download")),
              h("button.icon-btn", { "aria-label": `${f.path} löschen`, onclick: async () => {
                if (!(await confirmDialog("Datei löschen?", `„${f.path}“ kommt auf ${d.name} in den Ordner „.Papierkorb“.`, { ok: "Löschen" }))) return;
                rpc("nx_pc_delete", { p_device: d.id, p_path: f.path }).then(() => toast(d.online ? "Wird gelöscht" : "Wird gelöscht, sobald das Gerät läuft"), toastErr);
              } }, icon("trash"))))); }))))));
  }

  let last = "", loadedAt = 0, uploading = false;
  async function refresh() {
    loadedAt = Date.now();
    const cols = "id,name,got,chunks,device_id,updated_at,status,error";
    info = await rpc("nx_pc_targets").catch(() => null);   // fehlt die Ziele-SQL, bleibt alles wie bisher
    parked = info ? await q(sb.from("nx_pc_transfers").select(`${cols},sent,size`).eq("dir", "up").eq("status", "open").eq("parked", true).order("created_at")) : [];
    [o, files, recent] = await Promise.all([rpc("nx_pc_overview"), q(sb.from("nx_pc_files").select("device_id,path,size,mtime").order("mtime", { ascending: false }).limit(1000)),
      q(sb.from("nx_pc_transfers").select(info ? `${cols},parked` : cols).eq("dir", "up").in("status", ["open", "done", "failed"]).order("created_at", { ascending: false }).limit(5))]);
    const now = JSON.stringify([o.devices.map((d) => [d.id, d.online, d.used_bytes, d.files, d.max_gb, d.folder, d.limit_down, d.limit_up]), o.month_bytes, files, info]);
    if (now !== last) { last = now; drawDevices(); drawShortcut(); drawFiles(); }
    uploading = recent.some((t) => t.status === "open" && !t.parked);
    drawJobs();
  }
  redraw = (reload) => { if (!jobsBox.isConnected) return; drawJobs(); if (reload) refresh().catch(toastErr); };
  await refresh();
  resumeUploads().catch(() => {});
  sweep(uid).catch(() => {});
  liveUpdate(jobsBox, () => { if (uploading || running.size || Date.now() - loadedAt >= 30_000) return refresh(); }, 6000);

  return h("div",
    h("div.page-head", h("div", h("h1", "Meine Cloud"), h("p", "Dateien auf deinen eigenen Geräten, erreichbar solange sie laufen")),
      h("div.actions", o.devices.length ? h("button.btn", { onclick: addDevice }, icon("plus"), "Gerät verbinden") : null, target, upBtn, input)),
    jobsBox, shortcut, localSpeed(), devicesBox, vaultNote,
    h("div.row.wrap", { style: { gap: "8px", marginBottom: "12px", justifyContent: "space-between" } },
      h("div.search", { style: { maxWidth: "320px", cursor: "auto" } }, icon("search"), h("input", { placeholder: "Dateiname …", "aria-label": "Dateien durchsuchen",
        style: { border: 0, background: "none", outline: "none", flex: 1, minWidth: 0 }, oninput: debounce((e) => { st.q = e.target.value.trim().toLowerCase(); drawFiles(); }, 200) })), usage),
    listBox,
    h("p.faint", { style: { fontSize: "12px", marginTop: "14px" } },
      "Beim Übertragen laufen kleine Stücke verschlüsselt (HTTPS) über den Nexus-Speicher und werden gleich wieder gelöscht. Sonst stehen dort dauerhaft nur Dateiname und Größe. Ist das Gerät aus, bleibt die Datei als Zwischenablage dort, bis es sie geprüft gespeichert hat. ",
      "Ein Handy kann selbst kein Speicher-Gerät sein: Das Betriebssystem hält die App im Hintergrund an. Vom Handy aus kannst du alles hochladen, ansehen und herunterladen. ",
      "Homelab oder kleiner Server: wie einen Linux-PC verbinden. iCloud Drive oder OneDrive: am PC oder Mac beim Einrichten einen Ordner darin wählen. ",
      "Verbundene KIs (Reiter „KI verbinden“) sehen die Dateiliste und können Textdateien lesen, solange das Gerät läuft."));
}
