import { suggestCard } from "../lib/relations.js";
import { sb, q, local } from "../lib/api.js";
import { progressLine } from "../lib/projectkit.js";
import { h, icon, badge, catIcon, empty, fmtAgo, fmtDate, CATEGORIES, PROJECT_STATUS, EVENT_STATUS } from "../lib/ui.js";
import { newProject, newEvent } from "../lib/actions.js";
import { loadGroups, groupedList, newGroupDialog } from "../lib/groups.js";
import { openBaukasten } from "../lib/baukasten.js";

// Projekte und Schule gehören zusammen (Idee aus jrns Mindmap): Schulthemen (cc_school_links) erscheinen hier mit,
// Umschalter „Alle / Projekte / Schule“. Projekte mit dem Tag „schule“ zählen auch zur Schule.
const isSchoolProject = (p) => (p.tags || []).some((t) => /^schule$/i.test(t));
const daysTo = (d) => Math.ceil((new Date(d + "T12:00:00") - Date.now()) / 86400_000);

export default async function projectsView({ query }) {
  const [rows, mods, files, servers, school, tasks, events, store] = await Promise.all([
    q(sb.from("cc_projects").select("*").order("updated_at", { ascending: false })),
    q(sb.from("cc_modules").select("project_id")),
    q(sb.from("cc_files").select("project_id").eq("is_current", true).limit(50000)),
    q(sb.from("cc_servers").select("id,name,project_id")),
    q(sb.from("cc_school_links").select("id,fach,thema,url,halbjahr,klausur,beschreibung,created_at,updated_at")).catch(() => []),
    q(sb.from("cc_tasks").select("project_id,done").not("project_id", "is", null).limit(5000)).catch(() => []),
    q(sb.from("cc_events").select("id,name,event_date,location,status,project_id,metadata").order("event_date", { ascending: true, nullsFirst: false })).catch(() => []),
    loadGroups(),
  ]);
  const progress = tasks.reduce((m, t) => { const x = (m[t.project_id] ??= [0, 0]); x[1]++; if (t.done) x[0]++; return m; }, {});
  const count = (arr) => arr.reduce((m, r) => (m[r.project_id] = (m[r.project_id] || 0) + 1, m), {});
  const nMods = count(mods), nFiles = count(files);
  const srvBy = servers.reduce((m, s) => (s.project_id && (m[s.project_id] ??= []).push(s.name), m), {});
  // Events sind Projekte: verknüpfte stehen an ihrem Projekt, die anderen bekommen eine eigene Karte
  const evBy = events.reduce((m, e) => (e.project_id && rows.some((p) => p.id === e.project_id) && (m[e.project_id] ??= []).push(e), m), {});
  const loose = events.filter((e) => !(e.project_id && evBy[e.project_id]));
  const evFacts = (e) => [e.event_date ? fmtDate(e.event_date) : "Datum offen", e.metadata?.tickets?.sold !== undefined ? `${e.metadata.tickets.sold} Tickets` : null,
    e.event_date && daysTo(e.event_date.slice(0, 10)) >= 0 && !["done", "cancelled"].includes(e.status) ? `noch ${daysTo(e.event_date.slice(0, 10))} Tage` : null].filter(Boolean).join(" · ");
  const allTags = [...new Set(rows.flatMap((r) => r.tags || []))].sort();

  const st = { q: query.get("q") || "", cat: query.get("cat") || "", status: "", tag: "", server: "", sort: local.get("projSort", "updated"), view: local.get("projView", "grid") };
  const focus = query.get("gruppe") === "events" ? "Events" : query.get("bereich") === "schule" ? "Schule" : "";
  const list = h("div");
  const sel = (key, opts, label) => h("select.input", { "aria-label": label, style: { width: "auto", minWidth: "140px" }, onchange: (e) => { st[key] = e.target.value; draw(); } },
    h("option", { value: "" }, label), opts.map(([v, t]) => h("option", { value: v, selected: st[key] === v }, t)));

  const match = (text) => !st.q || text.toLowerCase().includes(st.q.toLowerCase());
  const projFilter = () => st.cat || st.status || st.tag || st.server;
  function filtered() {
    let r = rows.filter((p) => match([p.name, p.description, ...(p.tags || []), ...(evBy[p.id] || []).map((e) => e.name)].join(" "))
      && (!st.cat || p.category === st.cat) && (!st.status || p.status === st.status) && (!st.tag || (p.tags || []).includes(st.tag))
      && (!st.server || (st.server === "with" ? srvBy[p.id] : !srvBy[p.id])));
    const by = { updated: (a, b) => b.updated_at.localeCompare(a.updated_at), created: (a, b) => b.created_at.localeCompare(a.created_at), name: (a, b) => a.name.localeCompare(b.name, "de"), status: (a, b) => a.status.localeCompare(b.status) };
    // Schulthemen: nur wenn kein Projekt-Filter (Kategorie/Status/Tag/Server) gesetzt ist
    const sch = projFilter() ? [] : school.filter((x) => match(`${x.thema} ${x.fach} ${x.beschreibung || ""}`))
      .map((x) => ({ ...x, school: true, name: x.thema, status: "~" }));
    return [...r, ...sch].sort(by[st.sort]);
  }
  const filteredEvents = () => (projFilter() && st.cat !== "event" ? [] : loose.filter((e) => match(`${e.name} ${e.location || ""}`)));
  const klausur = (x) => { if (!x.klausur) return null; const d = daysTo(x.klausur); return d < 0 ? null : h("span.badge", { class: d <= 7 ? "b-bad" : d <= 21 ? "b-warn" : "b-ok" }, d === 0 ? "Klausur heute" : `Klausur in ${d} T.`); };
  const schoolIcon = (size = 38) => h("div.cat-icon", { style: { background: "color-mix(in srgb, var(--chart-5) 15%, transparent)", color: "var(--chart-5)", width: size + "px", height: size + "px" } }, icon("book"));
  const schoolCard = (x) => h("a.card.pcard", { href: x.url, target: "_blank", rel: "noopener noreferrer" },
    h("div.top", schoolIcon(), h("div", { style: { minWidth: 0, flex: 1 } }, h("h4.ellipsis", x.thema), h("div.faint", { style: { fontSize: "12px" } }, `Schule · ${x.fach}${x.halbjahr ? ` · ${x.halbjahr}` : ""}`)), klausur(x)),
    h("p", x.beschreibung || "Lernseite"),
    h("div.meta", h("span.tag", "Schule"), h("span", { style: { marginLeft: "auto" } }, fmtAgo(x.updated_at))));
  const bare = !rows.length && !school.length && !events.length;
  const card = (p) => h("a.card.pcard", { href: `#/projects/${p.id}` },
    h("div.top", catIcon(p.category), h("div", { style: { minWidth: 0, flex: 1 } }, h("h4.ellipsis", p.name), h("div.faint", { style: { fontSize: "12px" } }, CATEGORIES[p.category]?.[0] || p.category)), badge(PROJECT_STATUS, p.status)),
    h("p", p.description || "Keine Beschreibung"),
    (evBy[p.id] || []).map((e) => h("span.badge.b-pri", { style: { alignSelf: "flex-start", maxWidth: "100%" } }, `Event: ${evFacts(e)}`)),
    progressLine(progress[p.id]),
    (p.tags || []).length ? h("div.row.wrap", { style: { gap: "5px" } }, p.tags.slice(0, 4).map((t) => h("span.tag", t))) : null,
    h("div.meta", { style: { justifyContent: "flex-end" } }, h("span.row", { style: { gap: "4px" } }, icon("layers", ""), `${nMods[p.id] || 0} Module`), h("span", `${nFiles[p.id] || 0} Dateien`),
      srvBy[p.id] ? h("span", `${srvBy[p.id].length} Server`) : null, h("span", fmtAgo(p.updated_at))));
  const eventCard = (e) => h("a.card.pcard", { href: `#/events/${e.id}` },
    h("div.top", catIcon("event"), h("div", { style: { minWidth: 0, flex: 1 } }, h("h4.ellipsis", e.name), h("div.faint.ellipsis", { style: { fontSize: "12px" } }, e.location || "Event")), badge(EVENT_STATUS, e.status)),
    h("p", evFacts(e)));
  const item = (p) => p.school ? { ref: `school:${p.id}`, name: p.thema, auto: "Schule", card: () => schoolCard(p) }
    : { ref: `cc:${p.id}`, name: p.name, archived: p.status === "archived", card: () => card(p),
      auto: evBy[p.id] || p.category === "event" ? "Events" : isSchoolProject(p) ? "Schule" : CATEGORIES[p.category]?.[0] || "Sonstiges" };
  function draw() {
    const r = filtered(), ev = filteredEvents();
    if (bare) return list.replaceChildren(empty("folder", "Noch keine Projekte", "Lege ein Projekt an oder lass Claude eins über den Skill „jopml-project-integrator“ integrieren.", h("button.btn.primary", { onclick: () => newProject() }, icon("plus"), "Neues Projekt")));
    if (!r.length && !ev.length) return list.replaceChildren(empty("search", "Keine Treffer", "Filter anpassen oder zurücksetzen."));
    if (st.view === "grid") {
      const items = [...r.map(item), ...ev.map((e) => ({ ref: `ev:${e.id}`, name: e.name, auto: "Events", card: () => eventCard(e) }))];
      list.replaceChildren(groupedList(store, items, { open: !!(st.q || projFilter()), focus, redraw: draw, gridClass: "pgrid" }));
    } else {
      list.replaceChildren(h("div.card", h("div.table-wrap", h("table.table.responsive",
        h("thead", h("tr", ["Projekt", "Kategorie", "Status", "Module", "Dateien", "Server", "Erstellt", "Aktualisiert"].map((t, i) => h("th", { class: i >= 3 && i <= 5 ? "num" : "" }, t)))),
        h("tbody", ev.map((e) => h("tr.click", { onclick: () => (location.hash = `#/events/${e.id}`) },
          h("td", { "data-l": "Projekt" }, h("div.row", catIcon("event", 28), h("strong.ellipsis", e.name))), h("td", { "data-l": "Kategorie" }, "Event"), h("td", { "data-l": "Status" }, badge(EVENT_STATUS, e.status)),
          h("td.num", "–"), h("td.num", "–"), h("td.num", "–"), h("td", { "data-l": "Erstellt" }, "–"), h("td", { "data-l": "Aktualisiert" }, e.event_date ? fmtDate(e.event_date) : "–"))),
          r.map((p) => p.school ? h("tr.click", { onclick: () => window.open(p.url, "_blank", "noopener") },
          h("td", { "data-l": "Projekt" }, h("div.row", schoolIcon(28), h("strong.ellipsis", p.thema))),
          h("td", { "data-l": "Kategorie" }, `Schule · ${p.fach}`), h("td", { "data-l": "Status" }, klausur(p) || h("span.faint", p.halbjahr || "–")),
          h("td.num", "–"), h("td.num", "–"), h("td.num", "–"), h("td", { "data-l": "Erstellt" }, fmtDate(p.created_at)), h("td", { "data-l": "Aktualisiert" }, fmtAgo(p.updated_at)))
          : h("tr.click", { onclick: () => (location.hash = `#/projects/${p.id}`) },
          h("td", { "data-l": "Projekt" }, h("div.row", catIcon(p.category, 28), h("strong.ellipsis", p.name))),
          h("td", { "data-l": "Kategorie" }, CATEGORIES[p.category]?.[0] || p.category), h("td", { "data-l": "Status" }, badge(PROJECT_STATUS, p.status)),
          h("td.num", { "data-l": "Module" }, nMods[p.id] || 0), h("td.num", { "data-l": "Dateien" }, nFiles[p.id] || 0), h("td.num", { "data-l": "Server" }, srvBy[p.id]?.length || 0),
          h("td", { "data-l": "Erstellt" }, fmtDate(p.created_at)), h("td", { "data-l": "Aktualisiert" }, fmtAgo(p.updated_at)))))))));
    }
  }
  const viewSeg = h("div.seg", [["grid", "Karten"], ["table", "Tabelle"]].map(([k, t]) => h("button", { class: st.view === k ? "on" : "", onclick: (e) => {
    st.view = k; local.set("projView", k); viewSeg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === e.target)); draw(); } }, t)));
  draw();
  return h("div",
    h("div.page-head", h("div", h("h1", "Projekte"), h("p", `${rows.length} Projekte · ${events.length} Events · ${school.length} Schulthemen`)),
      h("div.actions", h("button.btn", { onclick: () => openBaukasten({ admin: true }) }, icon("layers"), "Baukasten"),
        h("button.btn", { onclick: () => newEvent() }, icon("calendar"), "Neues Event"),
        bare ? null : h("button.btn", { onclick: () => newGroupDialog(store, draw) }, icon("folder"), "Neue Kategorie"),
        bare ? null : h("button.btn.primary", { onclick: () => newProject() }, icon("plus"), "Neues Projekt"))),
    suggestCard(),
    // Ohne Projekte gibt es nichts zu filtern. Am Handy liegen Filter und Ansicht hinter „Filter“.
    bare ? null : h("div.row.wrap.proj-bar",
      h("div.search", { style: { maxWidth: "280px", cursor: "auto" } }, icon("search"), h("input", { value: st.q, placeholder: "Filtern …", "aria-label": "Projekte filtern", style: { border: 0, background: "none", outline: "none", flex: 1, minWidth: 0 }, oninput: (e) => { st.q = e.target.value; draw(); } })),
      h("details.proj-filter", { open: matchMedia("(min-width: 641px)").matches || !!(st.cat || st.status || st.tag || st.server) },
        h("summary.btn.sm", "Filter"),
        h("div.row.wrap.proj-bar-more",
          sel("cat", Object.entries(CATEGORIES).map(([k, v]) => [k, v[0]]), "Alle Kategorien"),
          sel("status", Object.entries(PROJECT_STATUS).map(([k, v]) => [k, v[0]]), "Alle Status"),
          allTags.length ? sel("tag", allTags.map((t) => [t, t]), "Alle Tags") : null,
          sel("server", [["with", "Mit Server"], ["without", "Ohne Server"]], "Server: alle"),
          h("select.input", { "aria-label": "Sortierung", style: { width: "auto" }, onchange: (e) => { st.sort = e.target.value; local.set("projSort", st.sort); draw(); } },
            [["updated", "Zuletzt aktualisiert"], ["created", "Neueste zuerst"], ["name", "Name A–Z"], ["status", "Status"]].map(([v, t]) => h("option", { value: v, selected: st.sort === v }, t))),
          viewSeg))),
    list);
}
