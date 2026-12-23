// Knappe Konto-Übersicht für den Chat: was der angemeldete Nutzer gerade hat. Nur Namen und Zahlen,
// gelesen mit seinen eigenen Rechten (RLS plus owner_id). Schlüssel, Token und Datei-Inhalte kommen nie hinein.
const NONE = "nichts angelegt";
const clean = (s, n = 60) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const day = (x) => (x ? new Date(x).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" }) : "");
// null = nicht lesbar (dann nichts behaupten), [] = wirklich leer
const line = (label, list, show = 8) => (list === null || list === undefined ? null
  : `${label}: ${list.length ? `${list.slice(0, show).join("; ")}${list.length > show ? ` (+${list.length - show} weitere)` : ""}` : NONE}`);

/** brief: für den Cloud-Assistenten, der Projekte, Events und Aufgaben schon vom Server bekommt. */
export function formatOverview(d, { brief = false, max = 1500 } = {}) {
  const names = (rows, f) => (rows === null || rows === undefined ? null : rows.map(f).filter(Boolean));
  const lines = [
    line("Eigene Module", d.modules === null ? null : (d.modules || []).map((m) => clean(m, 40)), 12),
    brief ? null : line("Projekte", names(d.projects, (p) => {
      const mods = (p.metadata?.widgets || []).map((w) => clean(w.title || w.type, 24)).filter(Boolean);
      return clean(p.name) + (mods.length ? ` [Module: ${mods.slice(0, 5).join(", ")}]` : "");
    })),
    brief ? null : line("Events", names(d.events, (e) => `${clean(e.name)}${e.event_date ? ` (${day(e.event_date)})` : ""}`), 6),
    brief ? null : line("Offene Aufgaben", names(d.tasks, (t) => `${clean(t.title)}${t.due ? ` (bis ${day(t.due)})` : ""}`), 6),
    line("Dateien auf dem Server", names(d.files, (f) => clean(f.file_name, 40)), 6),
    line("Verbundene KIs", names(d.links, (l) => `${clean(l.label || l.last_client || "KI", 30)}${l.last_used_at ? ` (zuletzt ${day(l.last_used_at)})` : " (noch nie benutzt)"}`)),
    line("Verbundene Dienste", names(d.connections, (c) => clean(c.provider, 20))),
  ].filter(Boolean);
  return lines.join("\n").slice(0, max);
}

export async function loadOverview(sb, uid, { admin = false, now = Date.now() } = {}) {
  const rows = async (p) => { try { const { data, error } = await p; return error ? null : data; } catch { return null; } };
  const own = (table, cols) => sb.from(table).select(cols).eq("owner_id", uid);
  const [projects, events, tasks, files, links, connections, boards, app, ccProjects] = await Promise.all([
    rows(own("nx_projects", "name,metadata").order("updated_at", { ascending: false }).limit(30)),
    rows(own("nx_events", "name,event_date").neq("status", "cancelled").order("event_date").limit(12)),
    rows(own("nx_tasks", "title,due").eq("done", false).order("due", { ascending: true, nullsFirst: false }).limit(20)),
    rows(own("nx_files", "file_name").order("uploaded_at", { ascending: false }).limit(30)),
    rows(sb.rpc("nx_mcp_links_list")),
    rows(own("cc_connections", "provider").limit(20)),
    rows(sb.rpc("nx_board_list")),
    appModules(sb, uid),
    admin ? rows(sb.from("cc_projects").select("name,cc_modules(name,enabled)").order("updated_at", { ascending: false }).limit(8)) : null,
  ]);
  const modules = [
    ...(boards?.own || []).map((b) => b.name), ...(boards?.shared || []).map((b) => `${b.name} (geteilt mit dir)`), ...(app || []),
    ...(ccProjects || []).filter((p) => p.cc_modules?.length).map((p) => `${p.name}: ${p.cc_modules.filter((m) => m.enabled !== false).map((m) => m.name).slice(0, 5).join(", ")}`),
  ];
  return {
    modules: boards === null && app === null ? null : modules,
    projects, events, tasks, files, connections,
    links: links && links.filter((l) => !l.revoked_at && (!l.expires_at || Date.parse(l.expires_at) > now)),
  };
}

// Selbst gebaute Module der Handy-App: nur lesen (createStore würde beim ersten Mal schreiben)
async function appModules(sb, uid) {
  try {
    const bucket = sb.storage.from("cc-files"), dir = `u/${uid}/_app`;
    const { data, error } = await bucket.list(dir, { limit: 50 });
    if (error) return null;
    const newest = (data || []).map((f) => f.name).filter((n) => /^modules-.*\.json$/.test(n)).sort().pop();
    if (!newest) return [];
    const file = await bucket.download(`${dir}/${newest}`);
    return file.error ? null : (JSON.parse(await file.data.text()).custom || []).map((m) => m.name).filter(Boolean);
  } catch { return null; }
}
