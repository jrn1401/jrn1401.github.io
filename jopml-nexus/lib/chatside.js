// Seitenleiste des Chats: neues Gespräch, gespeicherte Gespräche, Projekte zum Mitarbeiten.
import { sb, q, projects, local } from "./api.js";
import { h, icon, confirmDialog } from "./ui.js";
import { listChats, newChat, removeChat } from "./chats.js";
import { pullChats, dropChat } from "./chatsync.js";

const open = (id) => { const next = `#/?c=${id}`; if (location.hash !== next) location.hash = next; };

async function projectList(admin) {
  const list = admin ? (await projects()).filter((p) => p.status !== "archived")
    : await q(sb.from("nx_projects").select("id,name,updated_at").order("updated_at", { ascending: false }).limit(8));
  return [...list].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))).slice(0, 8);
}

export async function chatSide({ uid, admin, current, focus, busy, sync = false }) {
  const mine = await projectList(admin).catch(() => []);
  const chats = h("div.chat-side-list");
  const draw = () => chats.replaceChildren(...listChats(uid, local).map((c) => h("div.chat-side-row", { class: c.id === current ? "on" : "" },
    h("button.chat-side-item", { type: "button", title: c.title, onclick: () => open(c.id) }, c.title),
    h("button.icon-btn.sm", { type: "button", title: "Gespräch löschen", "aria-label": `Gespräch „${c.title}“ löschen`, onclick: async () => {
      if (busy() || !(await confirmDialog("Gespräch löschen?", "Der Verlauf in diesem Browser wird entfernt. Was im Vault steht, bleibt.", { ok: "Löschen" }))) return;
      removeChat(uid, c.id, local); dropChat(c.id);
      if (c.id === current) open(newChat(uid, local).id); else draw();
    } }, icon("x")))));
  draw();
  if (sync) pullChats(uid).then((n) => { if (n) draw(); });
  const body = h("div.chat-side-body",
    h("button.btn.sm.primary", { type: "button", onclick: () => { if (!busy()) open(newChat(uid, local).id); } }, icon("plus"), "Neues Gespräch"),
    h("b.chat-side-head", "Gespräche"), chats,
    mine.length ? [h("b.chat-side-head", "Projekte"), h("div.chat-side-list", mine.map((p) => h("div.chat-side-row", { class: focus?.id === p.id ? "on" : "" },
      h("button.chat-side-item", { type: "button", title: `Im Chat an „${p.name}“ arbeiten`, onclick: () => {
        try { sessionStorage.setItem(`chat:name:${p.id}`, p.name); } catch { /* privat */ }
        location.hash = `#/?fokus=project:${p.id}`;
      } }, icon("folder"), p.name))))] : null,
    h("a.chat-side-all", { href: "#/projects" }, "Alle Projekte"));
  const wide = window.matchMedia?.("(min-width: 900px)").matches;
  return { node: h("details.chat-side", { open: wide }, h("summary", icon("sidebar"), "Gespräche und Projekte"), body), refresh: draw };
}
