// Teilen-Dialog, Teil „Mitarbeiten“ und „Als Kopie“: aus einem Projekt, Event oder Modul wird ein gemeinsames Modul
// (nx_boards). Gäste sehen nur, was dort drin steht – nie das Projekt selbst.
import { sb, q, rpc } from "./api.js";
import { h, icon, toast, toastErr, copyText, fmtDate, confirmDialog } from "./ui.js";
import { addBlockTo, boardError } from "./board.js";
import { newId } from "./appmods.js";

export const shareUrl = (token) => `${location.origin}${location.pathname}#/s/${token}`;
const MODE = {
  view: ["Ansehen", "Wer den Link hat, sieht den Inhalt, ändert aber nichts.", "Ansehen-Link erstellen"],
  edit: ["Mitarbeiten", "Wer den Link hat, trägt ein, hakt ab, füllt aus und kommentiert – mit seinem Namen, ohne Konto.", "Mitarbeiten-Link erstellen"],
  copy: ["Als Kopie", "Wer den Link hat, fügt sich eine eigene Kopie hinzu: nur den Aufbau, ohne deine Einträge.", "Kopie-Link erstellen"],
};

const title = (w, t) => String(w.title || t).slice(0, 60);
const fromWidget = (w) => {
  if (w?.type === "checklist") return { id: newId(), type: "list", title: title(w, "Checkliste"), items: (w.items || []).map((i) => ({ t: String(i?.text ?? i?.title ?? i), done: !!i?.done })) };
  if (w?.type === "table") {
    const cols = (w.columns || []).slice(0, 8).map(String);
    return cols.length ? { id: newId(), type: "table", title: title(w, "Tabelle"), cols, rows: (w.rows || []).slice(0, 200).map((r) => (Array.isArray(r) ? r : Object.values(r || {})).map((c) => String(c ?? ""))) } : null;
  }
  return null;
};
// Was lässt sich aus dem Element übernehmen? Nur Listen, Tabellen und Aufgabentitel – kein Geld, keine Gästeliste.
async function parts(kind, id) {
  try {
    if (kind === "nx_project") return ((await q(sb.from("nx_projects").select("metadata").eq("id", id).maybeSingle()))?.metadata?.widgets || []).map(fromWidget).filter(Boolean);
    if (kind === "project" || kind === "module") {
      const mods = await q(sb.from("cc_modules").select("config,position").eq(kind === "module" ? "id" : "project_id", id).order("position"));
      return mods.flatMap((m) => m.config?.widgets || []).map(fromWidget).filter(Boolean);
    }
    if (kind === "event" || kind === "nx_event") {
      const items = await q(sb.from(kind === "event" ? "cc_event_items" : "nx_event_items").select("title,done").eq("event_id", id).eq("kind", "task").limit(300));
      return items.length ? [{ id: newId(), type: "list", title: "Aufgaben", items: items.map((i) => ({ t: i.title, done: !!i.done })) }] : [];
    }
  } catch { /* ohne Vorlage weiter */ }
  return [];
}

export const findBoard = async (kind, id) => (kind === "board" ? { id } : (await rpc("nx_board_list")).own.find((b) => b.source_kind === kind && b.source_id === id) || null);

export function collabPanel(kind, itemId, name, mode) {
  const box = h("div.stack", { style: { gap: "12px" } }, h("div.spinner"));
  const [label, desc, button] = MODE[mode];

  async function creator() {
    const found = await parts(kind, itemId);
    const empty = [["list", "Aufgabenliste", !found.some((p) => p.type === "list")], ["table", "Tabelle", false], ["form", "Formular (z. B. Anmeldung)", false], ["note", "Notiz", false]];
    const picks = [
      ...found.map((p) => ({ label: `Übernehmen: ${p.title} (${p.type === "list" ? `${p.items.length} Einträge` : `${p.rows.length} Zeilen`})`, on: true, make: () => p })),
      ...empty.map(([type, text, on]) => ({ label: `Leer: ${text}`, on, make: () => ({ ...addBlockTo(type), title: text.replace(/ \(.*/, "") }) })),
    ];
    box.replaceChildren(
      h("p.muted", { style: { margin: 0 } }, "Dafür entsteht ein gemeinsames Modul neben deinem Element. Nur was du hier anhakst, ist zu sehen. Geld und Gästeliste werden nie übernommen."),
      h("div.stack", { style: { gap: "4px" } }, picks.map((p) => h("label.row", { style: { gap: "8px" } }, h("input", { type: "checkbox", checked: p.on, onchange: (e) => { p.on = e.target.checked; } }), p.label))),
      h("div.row", h("button.btn.primary", { onclick: async (e) => {
        const btn = e.currentTarget; btn.disabled = true;
        try {
          await rpc("nx_board_save", { p_id: null, p_name: String(name || "Gemeinsam").slice(0, 60), p_icon: "spark", p_data: { blocks: picks.filter((p) => p.on).map((p) => p.make()) }, p_source_kind: kind, p_source_id: itemId });
          await draw();
        } catch (er) { toast(boardError(er), "err"); btn.disabled = false; }
      } }, icon("check"), "Gemeinsames Modul anlegen")));
  }

  async function links(board) {
    const all = await q(sb.from("cc_shares").select("id,token,email,permission,allow_copy,expires_at,open_count").eq("item_kind", "board").eq("item_id", board.id).is("revoked_at", null).order("created_at", { ascending: false }));
    const rows = all.filter((s) => (s.allow_copy ? "copy" : s.permission === "edit" ? "edit" : "view") === mode);
    const days = h("select.input", { "aria-label": "Gültigkeit" }, [["", "Läuft nicht ab"], ["1", "1 Tag"], ["7", "7 Tage"], ["30", "30 Tage"], ["90", "90 Tage"]].map(([v, t]) => h("option", { value: v }, t)));
    days.value = "90";
    const mail = h("input.input", { type: "email", maxlength: 200, placeholder: "Nur für diese E-Mail (leer = Link)", "aria-label": "E-Mail der Person" });
    const create = async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        const email = mail.value.trim();
        const r = await rpc("nx_board_share", { p_board: board.id, p_mode: mode, p_days: days.value ? Number(days.value) : null, p_email: email || null });
        if (r.token) { copyText(shareUrl(r.token)); toast("Link erstellt und kopiert"); } else toast("Geteilt. Die Person sieht es nach der Anmeldung unter „Mit mir geteilt“.");
        await draw();
      } catch (er) { toast(boardError(er), "err"); btn.disabled = false; }
    };
    box.replaceChildren(
      h("p.muted", { style: { margin: 0 } }, desc),
      h("div.row.wrap", { style: { gap: "8px" } }, mail, days),
      h("div.row.wrap", { style: { gap: "8px" } }, h("button.btn.primary", { onclick: create }, icon("link"), button),
        kind === "board" ? null : h("a.btn", { href: `#/module/${board.id}`, onclick: () => document.querySelector(".overlay")?.remove() }, icon("edit"), "Modul öffnen")),
      h("div.list", rows.length ? rows.map((s) => h("div.list-item",
        h("div.li-icon", icon(s.email ? "users" : "link")),
        h("div.li-main", h("div.li-title", s.email || `${label}-Link`), h("div.li-sub", [s.expires_at ? `bis ${fmtDate(s.expires_at)}` : "läuft nicht ab", `${s.open_count || 0}× geöffnet`].join(" · "))),
        h("div.row", { style: { gap: "4px" } }, s.token ? h("button.btn.sm", { onclick: () => copyText(shareUrl(s.token)) }, icon("copy"), "Kopieren") : null,
          h("button.icon-btn", { title: "Freigabe beenden", "aria-label": "Freigabe beenden", onclick: async () => {
            if (!(await confirmDialog("Freigabe beenden?", "Danach hat niemand mehr über diese Freigabe Zugriff.", { ok: "Beenden" }))) return;
            try { await q(sb.from("cc_shares").update({ revoked_at: new Date().toISOString() }).eq("id", s.id)); toast("Freigabe beendet"); await draw(); } catch (er) { toastErr(er); }
          } }, icon("x"))))) : h("div.faint", { style: { fontSize: "13px" } }, "Noch keine Freigabe.")));
  }

  async function draw() {
    try { const b = await findBoard(kind, itemId); if (b) await links(b); else await creator(); }
    catch (e) { box.replaceChildren(h("div.banner.bad", boardError(e))); }
  }
  draw();
  return box;
}

/** Reiterleiste „Ansehen / Mitarbeiten / Als Kopie“ um den vorhandenen Ansehen-Teil (view = null: alles über das Modul). */
export function shareModes(kind, itemId, name, view) {
  const body = h("div");
  const nav = h("div.row.wrap", { role: "tablist", "aria-label": "Art des Teilens", style: { gap: "6px" } });
  const show = (mode) => {
    nav.replaceChildren(...Object.entries(MODE).map(([k, [t]]) => h("button.chip", { type: "button", role: "tab", "aria-selected": String(k === mode), class: k === mode ? "on" : "", onclick: () => show(k) }, t)));
    body.replaceChildren(mode === "view" && view ? view : collabPanel(kind, itemId, name, mode));
  };
  show("view");
  return h("div.stack", { style: { gap: "14px" } }, nav, body);
}

/** Karte auf Projekt- und Eventseiten: führt zum gemeinsamen Modul, falls es eines gibt. */
export function boardCard(kind, id) {
  const box = h("div", { dataset: { keep: `board-${id}` } });
  findBoard(kind, id).then((b) => {
    if (b) box.replaceChildren(h("a.card.card-pad.row", { href: `#/module/${b.id}`, style: { gap: "10px", marginBottom: "16px" } }, h("div.li-icon", icon("users")),
      h("div.li-main", h("div.li-title", `Gemeinsames Modul: ${b.name}`), h("div.li-sub", `${b.shares} Freigabe(n) · Eingetragenes ansehen und rückgängig machen`)), icon("chevronR")));
  }).catch(() => {});
  return box;
}
