// Eine Datenschicht für alles, was man verknüpfen kann: Admin-Daten (cc_*) und eigene (nx_*) sehen gleich aus.
// Die Tabellen bleiben getrennt; was man nicht sehen darf, liefert der Server einfach nicht.
import { sb, q, rpc } from "./api.js";

export const KINDS = {
  cc_project: { label: "Projekt", icon: "folder", table: "cc_projects", cols: "id,name,status,pinned,updated_at", href: (x) => `#/projects/${x.id}` },
  nx_project: { label: "Projekt", icon: "folder", table: "nx_projects", cols: "id,name,status,pinned,updated_at,connection_id", href: (x) => `#/p/${x.id}` },
  cc_event: { label: "Event", icon: "calendar", table: "cc_events", cols: "id,name,status,updated_at,event_date,project_id,nx_project_id:metadata->>nx_project_id", href: (x) => `#/events/${x.id}` },
  nx_event: { label: "Event", icon: "calendar", table: "nx_events", cols: "id,name,status,updated_at,event_date,nx_project_id", href: (x) => `#/events/${x.id}` },
  drawing: { label: "Zeichnung", icon: "draw", table: "nx_drawings", cols: "id,name:title,updated_at", href: () => "draw/" },
  site: { label: "Website", icon: "globe", table: "nx_sites", cols: "id,name:title,slug,updated_at", href: (x) => `w.html?s=${encodeURIComponent(x.slug)}` },
  file: { label: "Datei", icon: "file", table: "nx_files", cols: "id,name:file_name,updated_at:uploaded_at", href: () => "#/files" },
  link: { label: "Kurzlink", icon: "link", table: "nx_links", cols: "id,name:label,slug,updated_at:created_at", href: () => "#/links" },
};
export const itemKey = (kind, id) => `${kind}:${id}`;

// Alle Dinge als Map „art:id“ → Eintrag
export async function loadItems() {
  const map = new Map();
  await Promise.all(Object.entries(KINDS).map(async ([kind, k]) => {
    let query = sb.from(k.table).select(k.cols).limit(500);
    if (kind === "drawing") query = query.is("deleted_at", null);
    const rows = await q(query).catch(() => []);
    for (const r of rows) map.set(itemKey(kind, r.id), { ...r, kind, name: r.name || r.slug || "ohne Namen" });
  }));
  return map;
}

// Schon vorhandene Verknüpfungen aus den Daten selbst (Event im Projekt, Ticket-Abruf am Event)
export function fixedLinks(items) {
  const out = [], add = (fk, fid, tk, tid) => { if (items.has(itemKey(fk, fid)) && items.has(itemKey(tk, tid))) out.push({ from_kind: fk, from_id: fid, to_kind: tk, to_id: tid, fixed: true }); };
  for (const x of items.values()) {
    if (x.kind === "cc_event") { add("cc_event", x.id, "cc_project", x.project_id); add("nx_project", x.nx_project_id, "cc_event", x.id); }
    if (x.kind === "nx_event") add("nx_event", x.id, "nx_project", x.nx_project_id);
  }
  return out;
}

// { items, links, missing } – missing: die SQL-Datei nx_relations wurde noch nicht ausgeführt
export async function loadGraph() {
  const [items, rel] = await Promise.all([loadItems(), sb.from("nx_relations").select("id,from_kind,from_id,to_kind,to_id").limit(1000)]);
  const own = rel.error ? [] : (rel.data || []).filter((l) => items.has(itemKey(l.from_kind, l.from_id)) && items.has(itemKey(l.to_kind, l.to_id)));
  return { items, links: [...fixedLinks(items), ...own], missing: !!rel.error };
}

const FRIENDLY = { relation_cycle: "Das würde einen Kreis ergeben: Das Ziel liegt schon in diesem Eintrag.", relation_self: "Ein Eintrag kann nicht in sich selbst liegen.",
  duplicate: "Ist schon verknüpft.", stale: "Inzwischen wurde etwas geändert (vielleicht auf einem anderen Gerät). Bitte die Vorschau neu öffnen.",
  not_found: "Der Eintrag wurde inzwischen gelöscht.", live_drop: "Der Eintrag aus dem Abruf muss bestehen bleiben.", gone: "Der Eintrag wurde inzwischen gelöscht." };
export const explain = (e) => { const m = String(e?.message || e); return Object.entries(FRIENDLY).find(([k]) => m.includes(k))?.[1] || (/nx_merge|nx_relations|schema cache/i.test(m) ? "Dafür muss zuerst die SQL-Datei „nx_relations“ in Supabase ausgeführt werden." : m); };

export const link = (from, to) => q(sb.from("nx_relations").insert({ from_kind: from.kind, from_id: from.id, to_kind: to.kind, to_id: to.id }));
export const unlink = (id) => q(sb.from("nx_relations").delete().eq("id", id));

export const fullRow = (kind, id) => q(sb.from(KINDS[kind].table).select("*").eq("id", id).single());
export const merge = (kind, keep, drop, take) => rpc("nx_merge", { p_kind: kind, p_keep: keep.id, p_drop: drop.id, p_take: take, p_expect: { keep: keep.updated_at, drop: drop.updated_at } });
export const mergeUndo = (id) => rpc("nx_merge_undo", { p_id: id });
export async function recentMerges(kind, keepId) {
  const { data } = await sb.from("nx_merge_log").select("id,drop_name,keep_name,at").eq("kind", kind).eq("keep_id", keepId).is("undone_at", null).order("at", { ascending: false }).limit(5);
  return data || [];
}
