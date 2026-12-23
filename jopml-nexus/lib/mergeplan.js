// Rechnen zum Verknüpfen und Zusammenführen, ohne DOM und ohne Server (mit node getestet).
// „Das Neueste gewinnt“: je Feld zählt die Änderungszeit (Spalte changed), sonst updated_at.
export const MERGEABLE = ["cc_project", "nx_project", "cc_event", "nx_event"];

export const FIELDS = {
  cc_project: [["name", "Name"], ["description", "Beschreibung"], ["category", "Kategorie"], ["status", "Status"], ["project_type", "Projektart"], ["pinned", "Angeheftet"]],
  nx_project: [["name", "Name"], ["description", "Beschreibung"], ["url", "Adresse"], ["status", "Status"], ["pinned", "Angeheftet"], ["kind", "Art"]],
  cc_event: [["name", "Name"], ["description", "Beschreibung"], ["location", "Ort"], ["event_date", "Datum"], ["status", "Status"], ["budget", "Kosten"], ["expected_guests", "Gäste"], ["calc", "Kalkulation"]],
  nx_event: [["name", "Name"], ["description", "Beschreibung"], ["location", "Ort"], ["event_date", "Datum"], ["status", "Status"], ["capacity", "Plätze"], ["ticket_price", "Ticketpreis"], ["budget", "Kosten"], ["calc", "Kalkulation"]],
};

export const fieldValue = (kind, row, key) => (key === "calc" && kind === "cc_event" ? row?.metadata?.calc : row?.[key]) ?? null;
export const changedAt = (row, key) => row?.changed?.[key] || row?.updated_at || null;
const isEmpty = (v) => v === null || v === "" || v === false || (typeof v === "object" && !Object.keys(v).length);
const same = (a, b) => (isEmpty(a) && isEmpty(b)) || JSON.stringify(a) === JSON.stringify(b);

// Kommt ein Eintrag aus einem Abruf (Eventfrog, Netlify …)? Dann bleibt er bestehen.
export const isLive = (kind, row) => (kind === "nx_project" ? !!row?.connection_id : kind === "cc_event" ? !!row?.metadata?.eventfrog_id : false);

// a = Vorschlag zum Behalten. Ist nur b eine Live-Quelle, wird getauscht.
export function planMerge(kind, a, b) {
  let keep = a, drop = b;
  if (!isLive(kind, a) && isLive(kind, b)) { keep = b; drop = a; }
  const rows = [];
  for (const [key, label] of FIELDS[kind] || []) {
    const k = fieldValue(kind, keep, key), d = fieldValue(kind, drop, key);
    if (same(k, d)) continue;
    const kAt = changedAt(keep, key), dAt = changedAt(drop, key);
    let pick, locked = false;
    // Beim Abruf-Projekt überschreibt der nächste Abruf diese Felder ohnehin
    if (kind === "nx_project" && isLive(kind, keep) && ["name", "description", "url", "status", "kind"].includes(key) && !isEmpty(k)) { pick = "keep"; locked = true; }
    else if (isEmpty(k)) pick = "drop";
    else if (isEmpty(d)) pick = "keep";
    else pick = Date.parse(dAt || 0) > Date.parse(kAt || 0) ? "drop" : "keep";
    rows.push({ key, label, keep: k, drop: d, keepAt: kAt, dropAt: dAt, pick, locked });
  }
  return { keep, drop, rows };
}

const STOP = new Set(["projekt", "project", "event", "party", "planung", "eventplanung", "website", "seite", "neue", "neues", "test", "nexus", "meine", "mein", "und", "für", "the", "vol"]);
export const words = (t) => [...new Set(String(t || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").match(/[a-z0-9ß]{3,}/g) || [])].filter((w) => !STOP.has(w) && !/^\d+$/.test(w));

// Ein Tippfehler in langen Wörtern zählt nicht („Raveanation“ / „Ravenation“)
function near(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 6 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (a[i] === b[i]) i++;
  return [[1, 0], [0, 1], [1, 1]].some(([x, y]) => a.slice(i + x) === b.slice(i + y));
}

// Ähnlich = gleicher Name oder die meisten Kennwörter des kürzeren Namens kommen im anderen vor
export function similar(a, b) {
  const n = (t) => String(t || "").trim().toLowerCase();
  if (n(a) && n(a) === n(b)) return true;
  const x = words(a), y = words(b);
  if (!x.length || !y.length) return false;
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  return s.filter((w) => l.some((v) => near(w, v))).length / s.length >= 0.6;
}

const EVENT = (k) => k.endsWith("_event"), PROJECT = (k) => k.endsWith("_project");
export const pairKey = (a, b) => [`${a.kind}:${a.id}`, `${b.kind}:${b.id}`].sort().join("|");

// items: [{kind,id,name,pinned,status}], links: [{from_kind,from_id,to_kind,to_id}]
// Vorschläge: gleiche Art → zusammenführen, Event + Projekt → verknüpfen. Angeheftete zuerst.
export function suggestions(items, links, hidden = []) {
  const linked = new Set(links.map((l) => pairKey({ kind: l.from_kind, id: l.from_id }, { kind: l.to_kind, id: l.to_id })));
  const no = new Set(hidden);
  const list = items.filter((x) => (PROJECT(x.kind) || EVENT(x.kind)) && x.status !== "archived" && x.status !== "cancelled");
  const out = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j], key = pairKey(a, b);
    if (linked.has(key) || no.has(key) || !similar(a.name, b.name)) continue;
    if (a.kind === b.kind) out.push({ type: "merge", a, b, key });
    else if (EVENT(a.kind) !== EVENT(b.kind)) out.push({ type: "link", ...(EVENT(a.kind) ? { a, b } : { a: b, b: a }), key });
  }
  return out.sort((x, y) => (y.a.pinned || y.b.pinned ? 1 : 0) - (x.a.pinned || x.b.pinned ? 1 : 0)).slice(0, 6);
}

// Was liegt worin? Ein Projekt nimmt alles auf, ein Event nimmt alles außer Projekten auf.
export function direction(current, picked) {
  if (PROJECT(current.kind)) return { from: picked, to: current };
  if (PROJECT(picked.kind)) return { from: current, to: picked };
  return { from: picked, to: current };
}

// Adresse eines gezogenen Links in der App → {kind?, id}
export function parseHref(href) {
  const m = /#\/(projects|p|events)\/([0-9a-f-]{36})/i.exec(String(href || ""));
  return m ? { kinds: m[1] === "projects" ? ["cc_project"] : m[1] === "p" ? ["nx_project"] : ["cc_event", "nx_event"], id: m[2] } : null;
}
