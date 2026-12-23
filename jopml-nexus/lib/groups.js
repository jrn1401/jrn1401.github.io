// Eigene Kategorien für Projekte: anlegen, umbenennen, zuordnen, einklappen.
// Gespeichert in nx_project_groups; solange die Tabelle fehlt, nur auf diesem Gerät.
import { sb, q, local } from "./api.js";
import { h, icon, formModal, toast, toastErr, confirmDialog } from "./ui.js";
import { groupItems, ARCHIVE } from "./grouping.js";

const KEY = "groups";
const missing = (e) => /42P01|PGRST205|does not exist|schema cache/i.test(`${e?.code} ${e?.message}`);

let cached = null;
/** Für Dialoge: sofort da, wenn die Projektliste die Kategorien schon geladen hat. */
export const cachedGroups = () => cached || loadGroups();

export async function loadGroups() {
  cached = fetchGroups();
  return cached;
}

async function fetchGroups() {
  const mine = local.get(KEY, []);
  try {
    let rows = await q(sb.from("nx_project_groups").select("id,name,members").order("position").order("created_at"));
    // Erste Anmeldung nach dem Einrichten: was auf diesem Gerät angelegt wurde, hochladen
    if (!rows.length && mine.length) rows = await q(sb.from("nx_project_groups").insert(mine.map((g, i) => ({ id: g.id, name: g.name, members: g.members, position: i }))).select("id,name,members"));
    local.set(KEY, []);
    return { list: rows, remote: true };
  } catch (e) {
    if (!missing(e)) console.warn("Kategorien:", e.message);
    return { list: mine, remote: false };
  }
}

const save = (store) => { if (!store.remote) local.set(KEY, store.list); };

export async function createGroup(store, name) {
  const clean = String(name || "").trim().slice(0, 60);
  if (!clean) return null;
  const same = store.list.find((g) => g.name.toLowerCase() === clean.toLowerCase());
  if (same) return same;
  const row = { id: crypto.randomUUID(), name: clean, members: [] };
  if (store.remote) await q(sb.from("nx_project_groups").insert({ ...row, position: store.list.length }));
  store.list.push(row); save(store);
  return row;
}

export async function renameGroup(store, id, name) {
  const g = store.list.find((x) => x.id === id), clean = String(name || "").trim().slice(0, 60);
  if (!g || !clean) return;
  if (store.remote) await q(sb.from("nx_project_groups").update({ name: clean }).eq("id", id));
  g.name = clean; save(store);
}

export async function removeGroup(store, id) {
  if (store.remote) await q(sb.from("nx_project_groups").delete().eq("id", id));
  store.list = store.list.filter((x) => x.id !== id); save(store);
}

/** Projekt in genau eine Kategorie legen (groupId null = wieder automatisch). */
export async function assignGroup(store, ref, groupId) {
  for (const g of store.list) {
    const has = g.members.includes(ref), want = g.id === groupId;
    if (has === want) continue;
    const members = want ? [...g.members, ref] : g.members.filter((r) => r !== ref);
    if (store.remote) await q(sb.from("nx_project_groups").update({ members }).eq("id", g.id));
    g.members = members;
  }
  save(store);
}

export function newGroupDialog(store, done) {
  formModal("Neue Kategorie", [{ name: "name", label: "Name", required: true, max: 60 }],
    async (v) => { done(await createGroup(store, v.name)); }, { submit: "Anlegen" });
}

function moveDialog(store, item, done) {
  const cur = store.list.find((g) => g.members.includes(item.ref))?.id || "";
  formModal(`Kategorie für „${item.name}“`, [
    { name: "group", label: "Kategorie", type: "select", value: cur, options: [["", `Automatisch (${item.auto})`], ...store.list.map((g) => [g.id, g.name])] },
    { name: "neu", label: "Oder neue Kategorie", max: 60 },
  ], async (v) => {
    const id = v.neu ? (await createGroup(store, v.neu)).id : v.group || null;
    await assignGroup(store, item.ref, id); toast("Gespeichert"); done();
  });
}

/**
 * Projekte nach Kategorien, einklappbar. items: [{ref, name, auto, archived, card: () => Node}]
 * open: alles aufklappen (beim Suchen); redraw: nach Änderungen neu zeichnen.
 */
export function groupedList(store, items, { open = false, focus = "", redraw, gridClass = "ws-grid" } = {}) {
  const closed = new Set(local.get("groups:closed", [`auto:${ARCHIVE}`]));
  const wrap = (it) => h("div.grp-item", it.card(), it.archived ? null : h("button.icon-btn.sm.grp-move", { type: "button", title: "In Kategorie verschieben", "aria-label": `Kategorie für ${it.name}`, onclick: () => moveDialog(store, it, redraw) }, icon("folder")));
  const groups = groupItems(items, store.list).filter((g) => g.items.length || (g.own && !open));
  return h("div.grp-list", groups.map((g) => {
    let isOpen = open || g.name === focus || !closed.has(g.key);
    const body = h("div.grid", { class: gridClass });
    const fill = () => body.replaceChildren(...(g.items.length ? g.items.map(wrap) : [h("p.faint", "Noch leer. Lege ein Projekt über das Ordner-Zeichen auf seiner Karte hierher.")]));
    const chev = h("span.grp-chev", icon("chevronR"));
    const toggle = h("button.grp-toggle", { type: "button", "aria-expanded": String(isOpen), onclick: () => {
      isOpen = !isOpen; toggle.setAttribute("aria-expanded", String(isOpen)); body.hidden = !isOpen;
      if (isOpen) { closed.delete(g.key); if (!body.childNodes.length) fill(); } else closed.add(g.key);
      local.set("groups:closed", [...closed]);
    } }, chev, h("span", g.name), h("span.faint", String(g.items.length)));
    if (isOpen) fill(); else body.hidden = true;
    return h("section.grp", { dataset: { group: g.name } },
      h("div.grp-head", h("h2", toggle), g.own ? [
        h("button.icon-btn.sm", { type: "button", title: "Umbenennen", "aria-label": `Kategorie ${g.name} umbenennen`, onclick: () => formModal("Kategorie umbenennen", [{ name: "name", label: "Name", required: true, value: g.name, max: 60 }],
          async (v) => { await renameGroup(store, g.key, v.name); redraw(); }) }, icon("edit")),
        h("button.icon-btn.sm", { type: "button", title: "Kategorie löschen", "aria-label": `Kategorie ${g.name} löschen`, onclick: async () => {
          if (!(await confirmDialog("Kategorie löschen?", "Die Projekte bleiben erhalten und werden wieder automatisch einsortiert.", { ok: "Löschen" }))) return;
          try { await removeGroup(store, g.key); redraw(); } catch (e) { toastErr(e); } } }, icon("trash")),
      ] : null),
      body);
  }));
}

/** Beim Anlegen vorschlagen: solange niemand selbst gewählt hat, folgt die Auswahl dem Namen. */
export function suggestOnName(form, field, pick) {
  const name = form.querySelector('[name="name"]'), sel = form.querySelector(`[name="${field}"]`);
  if (!name || !sel) return;
  const start = sel.value;
  let chosen = false;
  sel.addEventListener("change", () => { chosen = true; });
  name.addEventListener("input", () => { if (!chosen) sel.value = pick(name.value) || start; });
}
