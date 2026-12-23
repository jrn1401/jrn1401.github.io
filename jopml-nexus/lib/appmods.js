// Module der Handy-App: was ist hinzugefügt, was liegt unten in der Leiste, welche eigenen Module gibt es.
// Gehört zum Konto (privater Speicher cc-files, u/<uid>/_app/), damit alle Geräte gleich aussehen;
// ohne Netz gilt die letzte bekannte Fassung aus dem Gerät. Bewusst ohne DOM und ohne Importe (testbar).

export const BAR_MAX = 3;
export const SIZE_MAX = 300_000;   // Zeichen – eigene Module sind Text, kein Dateispeicher

// Fertige Module. fixed = gehört immer dazu (kann aber aus der Leiste raus).
export const CATALOG = [
  { id: "bell", label: "Mitteilungen", icon: "bell", text: "Meldungen und fällige Aufgaben", fixed: true },
  { id: "chat", label: "KI", icon: "chat", text: "Chat, der deine Projekte und Termine kennt" },
  { id: "share", label: "Geteilt", icon: "share", text: "Deine geteilten Links mit QR-Code" },
  { id: "grades", label: "Noten", icon: "grad", text: "Notenrechner: Bundesland, Stufe und Fächer wählen, Schnitt und Abi-Hochrechnung", setup: "Beim ersten Öffnen: Bundesland, Stufe, Fächer" },
  { id: "cloud", label: "Meine Cloud", icon: "cloud", text: "Dateien vom Handy auf deinem eigenen PC oder Laptop speichern", setup: "Beim ersten Öffnen: ein Gerät verbinden" },
];
export const BLOCKS = [["list", "Liste", "list"], ["counter", "Zähler", "hash"], ["note", "Notiz", "note"], ["link", "Links", "link"], ["table", "Tabelle", "table"]];
export const ICONS = ["spark", "list", "note", "hash", "link", "table", "star", "heart", "bolt", "book", "cart", "dumbbell"];

export const newId = () => Math.random().toString(36).slice(2, 10);
const str = (v, max) => String(v ?? "").slice(0, max);
const arr = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);

// Nur Web-, Mail- und Telefon-Links – nie javascript:, data: o. Ä. Ohne Schema wird https angenommen.
export function safeUrl(input) {
  let s = String(input || "").trim();
  if (!s || /\s/.test(s)) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`;
  try { const u = new URL(s); return ["https:", "http:", "mailto:", "tel:"].includes(u.protocol) ? u.href : null; } catch { return null; }
}

export function newBlock(type, id = newId()) {
  const title = (BLOCKS.find((b) => b[0] === type) || BLOCKS[0])[1];
  const base = { id, type, title };
  if (type === "counter") return { ...base, value: 0, step: 1 };
  if (type === "note") return { ...base, text: "" };
  if (type === "table") return { ...base, cols: ["Spalte 1", "Spalte 2"], rows: [["", ""]] };
  return { ...base, type: type === "link" ? "link" : "list", items: [] };
}

// Gespeicherte Daten können alt oder kaputt sein: immer in eine gültige Form bringen
function block(b) {
  const base = { id: str(b?.id, 20) || newId(), type: b?.type, title: str(b?.title, 60) };
  if (b?.type === "counter") return { ...base, value: Number(b.value) || 0, step: Number(b.step) || 1 };
  if (b?.type === "note") return { ...base, text: str(b.text, 20000) };
  if (b?.type === "link") return { ...base, items: arr(b.items, 100).map((i) => ({ t: str(i?.t, 80), url: safeUrl(i?.url) })).filter((i) => i.url) };
  if (b?.type === "table") {
    const cols = arr(b.cols, 8).map((c) => str(c, 40));
    return { ...base, cols: cols.length ? cols : ["Spalte 1"], rows: arr(b.rows, 200).map((r) => (cols.length ? cols : [""]).map((_, i) => str(r?.[i], 200))) };
  }
  if (b?.type === "list") return { ...base, items: arr(b.items, 300).map((i) => ({ t: str(i?.t, 200), done: !!i?.done })) };
  return null;
}
export const customModule = (m) => ({ id: str(m?.id, 20), name: str(m?.name, 40) || "Modul", icon: ICONS.includes(m?.icon) ? m.icon : "spark", at: Number(m?.at) || 0, blocks: arr(m?.blocks, 20).map(block).filter(Boolean) });

export function normalize(c) {
  const custom = arr(c?.custom, 40).filter((m) => /^u_[a-z0-9]+$/.test(m?.id)).map(customModule);
  const known = new Set([...CATALOG.map((m) => m.id), ...custom.map((m) => m.id)]);
  const installed = [...new Set([...CATALOG.filter((m) => m.fixed).map((m) => m.id), ...arr(c?.installed, 60)])].filter((id) => known.has(id));
  const bar = [...new Set(arr(c?.bar, 10))].filter((id) => installed.includes(id)).slice(0, BAR_MAX);
  const gone = Object.fromEntries(Object.entries(c?.gone || {}).slice(-100));
  return { v: 1, at: Number(c?.at) || 0, installed, bar, custom, gone };
}

// Erster Start eines Kontos: niemand verliert etwas. Noten nur, wenn schon welche da sind;
// „Meine Cloud“ ist beim Admin gleich dabei, alle anderen holen sie aus der Bibliothek.
export function defaults({ hasGrades = false, admin = false } = {}) {
  return normalize({ at: 0, installed: ["bell", "chat", "share", ...(hasGrades ? ["grades"] : []), ...(admin ? ["cloud"] : [])], bar: hasGrades ? ["grades", "bell", "chat"] : ["bell", "share", "chat"] });
}

export const info = (c, id) => {
  const m = CATALOG.find((x) => x.id === id) || c.custom.find((x) => x.id === id);
  return m ? { id, label: m.label || m.name, icon: m.icon, custom: !m.label } : null;
};

export function install(c, id) {
  if (!c.installed.includes(id)) c.installed.push(id);
  delete c.gone[id];
  if (c.bar.length < BAR_MAX && !c.bar.includes(id)) c.bar.push(id);
  return c;
}
// Entfernen blendet nur aus; die Daten (Noten, Dateien, eigene Bausteine) bleiben
export function uninstall(c, id) {
  if (CATALOG.find((m) => m.id === id)?.fixed) return c;
  c.installed = c.installed.filter((x) => x !== id);
  c.bar = c.bar.filter((x) => x !== id);
  return c;
}
export function deleteCustom(c, id, now = Date.now()) {
  uninstall(c, id);
  c.custom = c.custom.filter((m) => m.id !== id);
  c.gone[id] = now;
  return c;
}
export function toggleBar(c, id) {
  if (c.bar.includes(id)) c.bar = c.bar.filter((x) => x !== id);
  else if (c.bar.length < BAR_MAX && c.installed.includes(id)) c.bar.push(id);
  else return false;
  return true;
}
export function moveBar(c, id, dir) {
  const i = c.bar.indexOf(id), j = i + dir;
  if (i < 0 || j < 0 || j >= c.bar.length) return c;
  [c.bar[i], c.bar[j]] = [c.bar[j], c.bar[i]];
  return c;
}

// Zwei Geräte haben geändert: Aufbau (hinzugefügt/Leiste) vom neueren, eigene Module einzeln nach Alter
export function merge(a, b) {
  const top = a.at >= b.at ? a : b;
  const gone = { ...a.gone, ...b.gone };
  const byId = new Map();
  for (const m of [...a.custom, ...b.custom]) if (!byId.has(m.id) || byId.get(m.id).at < m.at) byId.set(m.id, m);
  const custom = [...byId.values()].filter((m) => !(gone[m.id] >= m.at));
  return normalize({ at: top.at, installed: top.installed, bar: top.bar, custom, gone });
}

// ---------- Speichern: Gerät sofort, Konto kurz danach ----------
const NAME = /^modules-\d{13,}-[a-z0-9]+\.json$/;
export function createStore({ sb, uid, local, key = `nxm:mods:${uid}` }) {
  const bucket = () => sb.storage.from("cc-files");
  const dir = `u/${uid}/_app`;
  const fail = ({ data, error }) => { if (error) throw error; return data; };
  const read = () => { try { const v = JSON.parse(local.getItem(key) || "null"); return v?.data ? v : null; } catch { return null; } };
  let cache = read(), seen = null, saving = Promise.resolve();
  const write = (data, dirty) => { cache = { data, dirty }; try { local.setItem(key, JSON.stringify(cache)); } catch { /* privat/voll */ } };
  const files = async () => (fail(await bucket().list(dir, { limit: 50 })) || []).map((f) => f.name).filter((n) => NAME.test(n)).sort().reverse();
  const download = async (name) => normalize(JSON.parse(await fail(await bucket().download(`${dir}/${name}`)).text()));

  // true = beim Speichern kam etwas von einem anderen Gerät dazu (Ansicht neu zeichnen)
  async function push() {
    if (!cache?.dirty) return false;
    const names = await files();
    // Seit dem letzten Laden kam von einem anderen Gerät etwas dazu → zusammenführen statt überschreiben
    const merged = !!names[0] && names[0] !== seen;
    // in dasselbe Objekt schreiben: die App arbeitet damit weiter
    if (merged) write(Object.assign(cache.data, merge(cache.data, await download(names[0]))), true);
    const sent = cache.data, text = JSON.stringify(sent);
    if (text.length > SIZE_MAX) throw new Error("Deine eigenen Module sind zu groß zum Speichern. Bitte etwas kürzen.");
    const name = `modules-${Date.now()}-${newId()}.json`;
    fail(await bucket().upload(`${dir}/${name}`, new Blob([text], { type: "application/json" }), { contentType: "application/json", upsert: false }));
    seen = name;
    if (JSON.stringify(cache.data) === text) write(sent, false);
    if (names.length) await bucket().remove(names.map((n) => `${dir}/${n}`));
    return merged;
  }
  const flush = () => (saving = saving.catch(() => {}).then(push));

  return {
    get data() { return cache?.data || null; },
    get dirty() { return !!cache?.dirty; },
    // first() liefert die Startauswahl, wenn das Konto noch nichts gespeichert hat.
    // Wirft nur, wenn weder Konto noch Gerät etwas hergeben (dann nichts speichern, nur anzeigen).
    async load(first) {
      try {
        const names = await files();
        if (!names.length) { if (!cache) write(await first(), true); else write(cache.data, true); seen = null; await flush(); return cache.data; }
        if (cache?.dirty) { await flush(); return cache.data; }
        seen = names[0];
        write(await download(names[0]), false);
      } catch (e) { if (!cache) throw e; }
      return cache.data;
    },
    save(data) { write(data, true); return flush(); },
  };
}
