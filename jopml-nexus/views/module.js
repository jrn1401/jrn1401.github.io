// Gemeinsame Module (#/module): anlegen, füllen, teilen. Dazu die eigenen Module aus der Handy-App.
import { sb, q, rpc } from "../lib/api.js";
import { h, icon, toast, toastErr, empty, fmtAgo, formModal, confirmDialog, naNote } from "../lib/ui.js";
import { boardElement, boardError, boardsReady, loadBoard, sharedBoard, addBlockTo, ALL_BLOCKS } from "../lib/board.js";
import { createStore, defaults, customModule, deleteCustom, newId } from "../lib/appmods.js";
import { moduleView, moduleDialog } from "../lib/appblocks.js";

const card = (href, title, sub, ic = "users") => h("a.card.card-pad.row", { href, style: { gap: "12px" } }, h("div.li-icon", icon(ic)), h("div.li-main", h("div.li-title", title), h("div.li-sub", sub)), icon("chevronR"));
const grid = (items) => h("div.grid", { style: { gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))" } }, items);

const sharedGrid = (list) => grid(list.map((s) => card(`#/module/g-${s.share_id}`, s.name, [s.from ? `von ${s.from}` : null, s.copy ? "Vorlage zum Kopieren" : s.permission === "edit" ? "mitarbeiten" : "nur ansehen", fmtAgo(s.updated_at)].filter(Boolean).join(" · "))));
/** Abschnitt für „Mit mir geteilt“; null, wenn es nichts gibt oder die Datenbank-Teile noch fehlen. */
export async function sharedBoards() {
  const list = (await rpc("nx_board_list").catch(() => null))?.shared || [];
  return list.length ? h("div.stack", { style: { gap: "10px", margin: "14px 0" } }, h("h3", "Gemeinsame Module"), sharedGrid(list)) : null;
}

const back = () => h("div.crumb", h("a", { href: "#/module" }, "Module"), icon("chevronR"));
const reload = () => dispatchEvent(new Event("hashchange"));

async function ownBoard(id) {
  const data = await loadBoard({ board: id });
  const share = async () => (await import("../lib/share.js")).openShareDialog("board", id, data.name);
  return h("div", back(),
    h("div.page-head", h("div", h("h1", data.name), h("p", "Du siehst alles, auch die Antworten. Änderungen anderer kannst du unten zurücknehmen.")),
      h("div.actions", h("button.btn.primary", { onclick: share }, icon("users"), "Teilen"),
        h("button.btn", { onclick: () => formModal("Umbenennen", [{ name: "name", label: "Name", value: data.name, required: true, max: 60 }], async (v) => {
          const now = await loadBoard({ board: id });
          await rpc("nx_board_save", { p_id: id, p_name: v.name, p_icon: now.icon, p_data: { blocks: now.blocks }, p_version: now.version }); reload();
        }) }, icon("edit"), "Umbenennen"),
        h("button.btn.ghost", { onclick: async () => {
          if (!(await confirmDialog("Modul löschen?", "Inhalt, Verlauf und alle Links zu diesem Modul werden gelöscht.", { ok: "Löschen" }))) return;
          try { await q(sb.from("nx_boards").delete().eq("id", id)); location.hash = "#/module"; } catch (e) { toastErr(e); }
        } }, icon("trash"), "Löschen"))),
    boardElement({ board: id }, data, { onGone: reload }));
}

async function store(user) {
  const uid = user?.id || (await sb.auth.getUser()).data.user?.id;
  const s = createStore({ sb, uid, local: localStorage });
  await s.load(async () => defaults({ admin: !!user?.admin }));
  return s;
}
// Eigene Module der Handy-App, hier genauso bearbeitbar
async function privateModule(id, user) {
  const s = await store(user);
  const c = s.data, mod = c.custom.find((m) => m.id === id);
  if (!mod) return h("div", back(), h("div.card", empty("box", "Modul nicht gefunden", "Es wurde vielleicht in der Handy-App gelöscht.")));
  const host = h("div.stack.appmod");
  let timer = null;
  const persist = () => { mod.at = c.at = Date.now(); clearTimeout(timer); timer = setTimeout(() => s.save(c).catch(toastErr), 700); };
  const ic = (name) => icon(name === "spark" ? "sparkles" : name);
  const draw = () => host.replaceChildren(moduleView(mod, ic, { changed: persist, redraw: draw, edit: () => moduleDialog(mod, ic, () => { persist(); draw(); }) }));
  draw();
  const shareTogether = async (btn) => {
    btn.disabled = true;
    try {
      const b = await rpc("nx_board_save", { p_id: null, p_name: mod.name, p_icon: mod.icon, p_data: { blocks: customModule(mod).blocks } });
      toast("Gemeinsames Modul angelegt. Dein privates bleibt, wie es ist."); location.hash = `#/module/${b.id}`;
    } catch (e) { toast(boardError(e), "err"); btn.disabled = false; }
  };
  return h("div", back(),
    h("div.page-head", h("div", h("h1", mod.name), h("p", "Privat. Erscheint genauso in der Handy-App.")),
      h("div.actions", h("button.btn.primary", { onclick: (e) => shareTogether(e.currentTarget) }, icon("users"), "Gemeinsam nutzen und teilen"),
        h("button.btn.ghost", { onclick: async () => { if (!(await confirmDialog("Modul löschen?", "Es verschwindet auch aus der Handy-App.", { ok: "Löschen" }))) return; deleteCustom(c, mod.id); c.at = Date.now(); try { await s.save(c); location.hash = "#/module"; } catch (e) { toastErr(e); } } }, icon("trash"), "Löschen"))),
    host);
}

export default async function modulesView({ args = [], user } = {}) {
  const id = args[0] || location.hash.match(/^#\/module\/([\w-]+)/)?.[1];
  const ready = await boardsReady();
  if (id?.startsWith("u_")) return privateModule(id, user);
  if (id?.startsWith("g-")) {
    const ref = { share: id.slice(2) };
    try { const data = await rpc("nx_board_open", { p_share: ref.share }); return h("div", back(), await sharedBoard(ref, data, { onGone: reload })); }
    catch (e) { return h("div", back(), h("div.card", empty("lock", "Nicht verfügbar", boardError(e)))); }
  }
  if (id && ready) return ownBoard(id);

  const [list, mine] = await Promise.all([ready ? rpc("nx_board_list") : { own: [], shared: [] }, store(user).catch(() => null)]);
  const custom = mine?.data.custom || [];
  const create = () => formModal("Neues Modul", [
    { name: "name", label: "Name", required: true, max: 60, placeholder: "z. B. Bandprobe, Einkauf, Anmeldung" },
    { name: "type", label: "Erster Baustein", type: "select", value: "list", options: ALL_BLOCKS.map(([v, t]) => [v, t]) },
  ], async (v) => {
    if (ready) { const b = await rpc("nx_board_save", { p_id: null, p_name: v.name, p_icon: "spark", p_data: { blocks: [addBlockTo(v.type)] } }); location.hash = `#/module/${b.id}`; return; }
    if (!mine) throw new Error("Speichern ist gerade nicht möglich.");
    if (v.type === "form") throw new Error("Formulare gehen erst nach dem nächsten Datenbank-Update.");
    const c = mine.data, m = { id: `u_${newId()}`, name: v.name.slice(0, 40), icon: "spark", at: Date.now(), blocks: [addBlockTo(v.type)] };
    c.custom.push(m); c.installed.push(m.id); c.at = m.at; await mine.save(c); location.hash = `#/module/${m.id}`;
  }, { submit: "Anlegen" });
  return h("div",
    h("div.page-head", h("div", h("h1", "Module"), h("p", "Listen, Tabellen und Formulare. Allein oder mit anderen über einen Link.")),
      h("div.actions", h("button.btn.primary", { onclick: create }, icon("plus"), "Modul"))),
    ready ? null : h("div", { style: { marginBottom: "12px" } }, naNote("Gemeinsame Module und Mitmach-Links kommen mit dem nächsten Datenbank-Update. Deine privaten Module gehen schon.")),
    h("div.stack", { style: { gap: "14px" } },
      list.own.length ? [h("h3", "Gemeinsame Module"), grid(list.own.map((b) => card(`#/module/${b.id}`, b.name, `${b.shares ? `${b.shares} Freigabe(n)` : "noch nicht geteilt"} · ${fmtAgo(b.updated_at)}`)))] : null,
      list.shared.length ? [h("h3", "Mit mir geteilt"), sharedGrid(list.shared)] : null,
      custom.length ? [h("h3", "Nur für mich"), grid(custom.map((m) => card(`#/module/${m.id}`, m.name, `${m.blocks.length} Baustein(e) · auch in der Handy-App`, "box")))] : null,
      !list.own.length && !list.shared.length && !custom.length ? h("div.card", empty("users", "Noch kein Modul", "Leg zum Beispiel eine Einkaufsliste oder eine Anmeldung an.", h("button.btn.sm", { onclick: create }, icon("plus"), "Modul anlegen"))) : null));
}
