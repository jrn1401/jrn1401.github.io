// „Verknüpft“: was zu einem Projekt oder Event gehört – einfügen (Knopf oder Link hierher ziehen),
// live anzeigen, trennen, zusammenführen (mit Vorschau und 30 Tage Rückgängig).
import { h, icon, modal, toast, toastErr, confirmDialog, fmtAgo, fmtEUR, fmtDate, fmtDateTime } from "./ui.js";
import { KINDS, itemKey, loadGraph, link, unlink, fullRow, merge, mergeUndo, recentMerges, explain } from "./items.js";
import { MERGEABLE, planMerge, direction, parseHref, suggestions, similar, words } from "./mergeplan.js";
import { eventPanel } from "./evpanel.js";

const SQL_HINT = "Verknüpfen und Zusammenführen geht, sobald die SQL-Datei „nx_relations“ in Supabase ausgeführt ist.";
const refresh = () => dispatchEvent(new Event("hashchange"));
const what = (x) => `${KINDS[x.kind].label}${x.kind.endsWith("_event") && x.event_date ? ` · ${fmtDate(x.event_date)}` : x.updated_at ? ` · geändert ${fmtAgo(x.updated_at)}` : ""}`;

async function connect(from, to) {
  try { await link(from, to); toast(`„${from.name}“ ist jetzt in „${to.name}“`); refresh(); return true; }
  catch (e) { toast(explain(e), "err"); return false; }
}

// Liste zum Auswählen mit Suche
function picker(title, list, onPick, hint) {
  const box = h("div.list", { style: { maxHeight: "50vh", overflow: "auto" } });
  const draw = (term = "") => {
    const hit = list.filter((x) => !term || x.name.toLowerCase().includes(term)).slice(0, 80);
    box.replaceChildren(...(hit.length ? hit.map((x) => h("button.list-item", { type: "button", style: { width: "100%", textAlign: "left" }, onclick: () => { m.close(); onPick(x); } },
      h("div.li-icon", icon(KINDS[x.kind].icon)), h("div.li-main", h("div.li-title", x.name), h("div.li-sub", what(x))))) : [h("div.faint", "Nichts gefunden.")]));
  };
  const m = modal(title, h("div.stack", hint ? h("p.muted", { style: { margin: 0 } }, hint) : null,
    h("input.input", { type: "search", placeholder: "Suchen …", "aria-label": "Suchen", oninput: (e) => draw(e.target.value.toLowerCase()) }), box));
  draw();
}

const show = (kind, key, v) => {
  if (v === null || v === "") return "–";
  if (key === "calc") return `${v.guests ?? "?"} Gäste, ${(v.tickets || []).length} Ticketarten`;
  if (key === "pinned") return v ? "ja" : "nein";
  if (key === "event_date") return fmtDateTime(v);
  if (key === "budget" || key === "ticket_price") return fmtEUR(v);
  const t = String(v);
  return t.length > 140 ? `${t.slice(0, 140)} …` : t;
};

// Zusammenführen: Vorschau je Feld, das Neuere ist vorausgewählt
export async function mergeDialog(kind, aId, bId) {
  let a, b;
  try { [a, b] = await Promise.all([fullRow(kind, aId), fullRow(kind, bId)]); } catch (e) { return toast(explain(e), "err"); }
  let flip = false;
  const body = h("div.stack");
  const m = modal("Zusammenführen", body, { wide: true });
  const draw = () => {
    const plan = planMerge(kind, flip ? b : a, flip ? a : b);
    const pick = Object.fromEntries(plan.rows.map((r) => [r.key, r.pick]));
    const choice = (r, side) => h("label.check", { style: { alignItems: "flex-start", flex: "1 1 220px", minWidth: 0 } },
      h("input", { type: "radio", name: `mg-${r.key}`, checked: r.pick === side, disabled: r.locked, onchange: () => { pick[r.key] = side; } }),
      h("span", { style: { minWidth: 0, overflowWrap: "anywhere" } }, show(kind, r.key, r[side]), h("small.faint", { style: { display: "block" } }, `„${plan[side].name}“ · ${r[`${side}At`] ? fmtDate(r[`${side}At`]) : "ohne Datum"}`)));
    const ok = h("button.btn.primary", { type: "button", onclick: async () => {
      ok.disabled = true;
      try {
        const res = await merge(kind, plan.keep, plan.drop, plan.rows.filter((r) => pick[r.key] === "drop").map((r) => r.key));
        m.close(); done(res);
      } catch (e) { ok.disabled = false; toast(explain(e), "err"); }
    } }, icon("check"), "Zusammenführen");
    body.replaceChildren(
      h("p.muted", { style: { margin: 0 } }, `„${plan.drop.name}“ geht in „${plan.keep.name}“ auf. Inhalte, Dateien und Einträge kommen mit. Vorher wird gesichert, 30 Tage lang kannst du es rückgängig machen.`),
      plan.rows.length ? h("div.stack", plan.rows.map((r) => h("div", h("b", r.label), r.locked ? h("span.faint", " kommt aus dem Abruf") : null,
        h("div.row.wrap", { style: { gap: "10px", marginTop: "4px" } }, choice(r, "keep"), choice(r, "drop"))))) : h("div.faint", "Alle Angaben sind gleich."),
      h("div.row.between.wrap", { style: { gap: "8px" } },
        h("button.btn.ghost", { type: "button", onclick: () => { flip = !flip; draw(); } }, icon("refresh"), "Den anderen behalten"), ok));
  };
  draw();
}

function done(res) {
  const kept = modal("Zusammengeführt", h("div.stack",
    h("p", { style: { margin: 0 } }, `„${res.removed}“ ist jetzt Teil von „${res.kept}“.`),
    h("div.row.wrap", { style: { justifyContent: "flex-end", gap: "8px" } },
      h("button.btn", { type: "button", onclick: async () => { if (await undo(res.merge_id)) kept.close(); } }, icon("refresh"), "Rückgängig"),
      h("button.btn.primary", { type: "button", onclick: () => kept.close() }, "Fertig"))), { onClose: refresh });
}

async function undo(id) {
  try {
    const r = await mergeUndo(id);
    toast(`„${r.restored}“ ist wieder da${r.kept_newer ? ` · ${r.kept_newer} später geänderte Angabe(n) blieben` : ""}`); refresh(); return true;
  } catch (e) { toast(explain(e), "err"); return false; }
}

// Kachel eines eingefügten Eintrags – Zahlen kommen immer live aus dem Eintrag selbst
const tile = (x) => (x.kind === "cc_event" || x.kind === "nx_event" ? eventPanel(x.id, { admin: x.kind === "cc_event", href: KINDS[x.kind].href(x) }) : null);

// Karte „Verknüpft“ für eine Projekt- oder Eventseite
export function linkBox(kind, id) {
  const box = h("div.relations", { style: { marginBottom: "16px" } });
  draw().catch(() => box.remove());
  async function draw() {
    const { items, links, missing } = await loadGraph();
    const self = items.get(itemKey(kind, id));
    if (!self) return box.remove();
    const other = (l, side) => items.get(itemKey(l[`${side}_kind`], l[`${side}_id`]));
    const inside = links.filter((l) => l.to_kind === kind && l.to_id === id).map((l) => ({ l, x: other(l, "from"), rel: "enthält" }));
    const within = links.filter((l) => l.from_kind === kind && l.from_id === id).map((l) => ({ l, x: other(l, "to"), rel: "liegt in" }));
    const taken = new Set([itemKey(kind, id), ...[...inside, ...within].map((r) => itemKey(r.x.kind, r.x.id))]);
    const free = [...items.values()].filter((x) => !taken.has(itemKey(x.kind, x.id))).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")));
    const add = (x) => { const d = direction(self, x); connect(d.from, d.to); };
    const merges = MERGEABLE.includes(kind) && !missing ? await recentMerges(kind, id) : [];

    const rows = [...inside, ...within].map(({ l, x, rel }) => h("div.list-item",
      h("div.li-icon", icon(KINDS[x.kind].icon)),
      h("div.li-main", h("a.li-title", { href: KINDS[x.kind].href(x), style: { color: "inherit" } }, x.name), h("div.li-sub", `${rel} · ${what(x)}`)),
      x.kind === kind && !missing ? h("button.btn.sm", { type: "button", onclick: () => mergeDialog(kind, id, x.id) }, "Zusammenführen") : null,
      l.fixed ? h("span.tag", { title: "Kommt aus den Daten selbst" }, "fest")
        : h("button.icon-btn", { type: "button", title: "Trennen", "aria-label": `${x.name} trennen`, onclick: async () => {
          if (!(await confirmDialog("Verknüpfung trennen?", `„${x.name}“ bleibt bestehen, nur die Verknüpfung fällt weg.`, { ok: "Trennen", danger: false }))) return;
          try { await unlink(l.id); refresh(); } catch (e) { toastErr(e); }
        } }, icon("x"))));

    box.replaceChildren(
      h("section.card", h("div.card-head", h("h3.row", { style: { gap: "8px" } }, icon("link"), "Verknüpft"),
        missing ? null : h("div.row.wrap", { style: { gap: "6px" } },
          h("button.btn.sm.primary", { type: "button", onclick: () => picker(kind.endsWith("_project") ? "In dieses Projekt einfügen" : "Verknüpfen", free, add, kind.endsWith("_event") ? "Wählst du ein Projekt, kommt das Event dort hinein." : "") }, icon("plus"), kind.endsWith("_project") ? "Einfügen" : "In Projekt einfügen"),
          MERGEABLE.includes(kind) ? h("button.btn.sm", { type: "button", onclick: () => picker("Zusammenführen mit …", [...items.values()].filter((x) => x.kind === kind && x.id !== id), (x) => mergeDialog(kind, id, x.id)) }, "Zusammenführen") : null)),
        h("div.card-body", rows.length ? h("div.list", rows) : h("div.faint", missing ? SQL_HINT : "Noch nichts. Knopf oben, oder ziehe einen Projekt- oder Event-Link hierher."),
          missing && rows.length ? h("div.faint", { style: { fontSize: "12.5px", marginTop: "8px" } }, SQL_HINT) : null,
          merges.map((x) => h("div.row.between.wrap.faint", { style: { gap: "8px", fontSize: "12.5px", marginTop: "8px" } }, h("span", `Zusammengeführt: „${x.drop_name}“ ${fmtAgo(x.at)}`),
            h("button.btn.sm.ghost", { type: "button", onclick: () => undo(x.id) }, "Rückgängig"))))),
      // Live-Kacheln nur für selbst eingefügte Events; feste zeigt die Seite schon
      ...inside.filter((r) => !r.l.fixed).map((r) => { const t = tile(r.x); return t ? h("div", { style: { marginTop: "16px" } }, t) : null; }).filter(Boolean));

    box.ondragover = (e) => { if (!missing) e.preventDefault(); };
    box.ondrop = (e) => {
      e.preventDefault();
      const p = parseHref(e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain"));
      const x = p && p.kinds.map((k) => items.get(itemKey(k, p.id))).find(Boolean);
      if (!x || taken.has(itemKey(x.kind, x.id))) return toast("Diesen Link kann ich hier nicht einfügen.", "info");
      add(x);
    };
  }
  return box;
}

// Vorschläge auf der Projektseite: doppelt wirkende Einträge (angeheftete zuerst)
export function suggestCard() {
  const box = h("div");
  const KEY = "cc:rel-hidden";
  const hidden = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const hide = (k) => { try { localStorage.setItem(KEY, JSON.stringify([...hidden(), k].slice(-200))); } catch { /* privat */ } draw(); };
  async function draw() {
    const { items, links, missing } = await loadGraph();
    const list = missing ? [] : suggestions([...items.values()], links, hidden());
    if (!list.length) return box.replaceChildren();
    box.replaceChildren(h("section.card", { style: { marginBottom: "16px" } }, h("div.card-head", h("h3.row", { style: { gap: "8px" } }, icon("sparkles"), "Gehört das zusammen?")),
      h("div.card-body", h("div.list", list.map((s) => h("div.list-item", { style: { flexWrap: "wrap" } },
        h("div.li-main", h("div.li-title", { style: { whiteSpace: "normal" } }, `„${s.a.name}“ und „${s.b.name}“`), h("div.li-sub", s.type === "merge" ? `zwei ${KINDS[s.a.kind].label === "Event" ? "Events" : "Projekte"} mit ähnlichem Namen` : "Event und Projekt mit ähnlichem Namen")),
        h("button.btn.sm.primary", { type: "button", onclick: () => (s.type === "merge" ? mergeDialog(s.a.kind, s.a.id, s.b.id) : connect(s.a, s.b)) }, s.type === "merge" ? "Ansehen" : "Verknüpfen"),
        h("button.btn.sm.ghost", { type: "button", onclick: () => hide(s.key) }, "Nicht zeigen")))))));
  }
  draw().catch(() => {});
  return box;
}

// Aus dem Chat: „Füg das Event ins Projekt ein“ – die genannten Einträge sind vorausgewählt, verknüpft wird erst per Knopf
export async function linkFromText(text) {
  const { items, missing } = await loadGraph().catch(() => ({ items: new Map(), missing: true }));
  if (missing) return toast(SQL_HINT, "info");
  const all = [...items.values()];
  const named = (x) => words(x.name).filter((w) => words(text).some((v) => v.startsWith(w) || w.startsWith(v))).length + (similar(x.name, text) ? 1 : 0);
  const select = (label, list) => {
    const sorted = [...list].sort((a, b) => named(b) - named(a) || String(b.updated_at || "").localeCompare(String(a.updated_at || "")));
    return [sorted, h("select.input", { "aria-label": label }, sorted.map((x) => h("option", { value: itemKey(x.kind, x.id) }, `${x.name} (${KINDS[x.kind].label})`)))];
  };
  const [events, ev] = select("Was einfügen", all.filter((x) => !x.kind.endsWith("_project") || named(x)).sort((a, b) => Number(b.kind.endsWith("_event")) - Number(a.kind.endsWith("_event"))));
  const [projects, pr] = select("In welches Projekt", all.filter((x) => x.kind.endsWith("_project")));
  if (!events.length || !projects.length) return toast("Dafür braucht es ein Projekt und etwas zum Einfügen.", "info");
  const m = modal("Verknüpfen", h("div.stack", h("label", "Das hier"), ev, h("label", "in dieses Projekt"), pr,
    h("p.muted", { style: { margin: 0 } }, "Im Projekt erscheint danach eine Live-Kachel, die immer mit den aktuellen Zahlen rechnet.")),
  { foot: [h("button.btn.primary", { type: "button", onclick: async () => {
    const from = items.get(ev.value), to = items.get(pr.value);
    if (await connect(from, to)) { m.close(); location.hash = KINDS[to.kind].href(to); }
  } }, icon("check"), "Einfügen")] });
}
