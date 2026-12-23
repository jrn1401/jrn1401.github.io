// Gemeinsame Module: anzeigen und mitarbeiten. Alles von anderen wird nur als Text eingesetzt (h() erzeugt Textknoten),
// jede Änderung geht einzeln an den Server (nx_board_act), der Rechte, Grenzen und gleichzeitiges Ändern prüft.
import { rpc, sb } from "./api.js";
import { h, icon, toast, errMsg, fmtAgo, fmtDateTime, confirmDialog, formModal, liveUpdate, modal } from "./ui.js";
import { BLOCKS, newBlock, safeUrl } from "./appmods.js";

export const ALL_BLOCKS = [...BLOCKS, ["form", "Formular", "list"]];
export const addBlockTo = (type) => (type === "form" ? { id: newBlock("note").id, type: "form", title: "Formular", fields: ["Name"], answers: [] } : newBlock(type));

const NAME_KEY = "nx:boardname";
const remembered = () => { try { return localStorage.getItem(NAME_KEY) || ""; } catch { return ""; } };
const remember = (v) => { try { localStorage.setItem(NAME_KEY, v); } catch { /* privat */ } };

const ERR = {
  conflict: "Jemand anderes hat das gerade geändert. Der neue Stand wird geladen.", full: "Hier ist kein Platz mehr.", too_big: "Das ist zu groß.",
  rate_limited: "Sehr viele Änderungen auf einmal – bitte in ein paar Minuten weiter.", forbidden: "Mit diesem Link kannst du nichts ändern.",
  not_shared: "Die Freigabe gibt es nicht mehr.", name_needed: "Bitte zuerst deinen Namen eintragen.", bad_url: "Bitte eine gültige Web-Adresse eingeben.", bad_action: "Bitte etwas eintragen.",
};
export const boardError = (e) => ERR[Object.keys(ERR).find((k) => errMsg(e).includes(k) || String(e?.message).includes(k))] || errMsg(e);
/** Gibt es die Datenbank-Teile schon? Ohne sie bleibt alles beim Alten. */
let ready = null;
export const boardsReady = () => (ready ??= rpc("nx_board_list").then(() => true, () => { ready = null; return false; }));

// ref: {board} für den Besitzer, {token} für Links, {share} für angemeldete Gäste
const args = (ref) => ({ p_board: ref.board || null, p_token: ref.token || null, p_share: ref.share || null });
export const loadBoard = (ref, { count = false } = {}) => (ref.board ? rpc("nx_board_get", { p_board: ref.board })
  : rpc(count ? "nx_board_open" : "nx_board_peek", { p_token: ref.token || null, p_share: ref.share || null }));

/** Zeichnet ein Modul in ein eigenes Element, das sich selbst aktuell hält. */
export function boardElement(ref, first, { onGone } = {}) {
  const box = h("div.stack", { style: { gap: "14px" } });
  let b = first;
  const owner = !!ref.board;
  const canEdit = owner || (b.permission === "edit" && !b.copy);
  const nameIn = h("input.input", { maxlength: 60, placeholder: "Dein Name", "aria-label": "Dein Name (steht bei deinen Änderungen)", value: owner ? "" : remembered() || first.me || "", onchange: (e) => remember(e.target.value.trim()) });
  const who = () => (owner ? "" : nameIn.value.trim());

  const update = (next) => { b = { ...b, ...next }; draw(); };
  const reload = async () => { try { update(await loadBoard(ref)); } catch (e) { if (/not_shared|restricted/.test(e.message)) onGone?.(); } };
  async function act(action, used = []) {   // used: Eingabefelder, die nach Erfolg leer werden
    if (!owner && !who()) { toast(ERR.name_needed, "err"); nameIn.focus(); return false; }
    try { const next = await rpc("nx_board_act", { p_action: action, p_name: who(), ...args(ref) }); used.forEach((i) => { i.value = ""; }); update(next); return true; }
    catch (e) { toast(boardError(e), "err"); if (/conflict|not_shared/.test(e.message)) await reload(); return false; }
  }
  // Besitzer: Aufbau ändern (ganzer Stand mit Versionsprüfung)
  async function save(change, name = b.name) {
    const data = { blocks: JSON.parse(JSON.stringify(b.blocks)) };
    change?.(data.blocks);
    try { update(await rpc("nx_board_save", { p_id: ref.board, p_name: name, p_icon: b.icon, p_data: data, p_version: b.version })); }
    catch (e) { toast(boardError(e), "err"); await reload(); }
  }

  const draft = (attrs) => h("input.input", { ...attrs, "data-draft": "1" });
  const xBtn = (label, fn) => h("button.icon-btn", { type: "button", "aria-label": label, title: label, onclick: fn }, icon("x"));
  const addRow = (inputs, send) => {
    const go = () => { if (inputs.some((i) => i.value.trim())) send(inputs.map((i) => i.value.trim()), inputs); };
    inputs.forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } }));
    return h("div.row.wrap", { style: { gap: "6px", marginTop: "8px" } }, inputs, h("button.btn", { type: "button", onclick: go }, icon("plus"), "Hinzufügen"));
  };

  const body = {
    list: (x) => [
      h("div.list", x.items.map((it, i) => h("div.list-item",
        h("label.row", { style: { gap: "10px", flex: 1, cursor: canEdit ? "pointer" : "default" } },
          h("input", { type: "checkbox", checked: it.done, disabled: !canEdit, style: { width: "18px", height: "18px", accentColor: "var(--primary)" },
            onchange: async (e) => { const c = e.target; if (!(await act({ kind: "check", block: x.id, index: i, text: it.t, done: c.checked }))) c.checked = !c.checked; } }),
          h("div.li-main", h("div.li-title", { style: it.done ? { textDecoration: "line-through", color: "var(--text-3)" } : null }, it.t), it.by ? h("div.li-sub", it.by) : null)),
        owner ? xBtn(`„${it.t}“ entfernen`, () => save((bl) => bl.find((y) => y.id === x.id).items.splice(i, 1))) : null))),
      canEdit ? addRow([draft({ placeholder: "Neuer Eintrag", maxlength: 200, "aria-label": "Neuer Eintrag" })], ([t], used) => act({ kind: "add_item", block: x.id, text: t }, used)) : null],
    table: (x) => [
      h("div", { style: { overflowX: "auto" } }, h("table.table",
        h("thead", h("tr", x.cols.map((c) => h("th", c)), owner ? h("th") : null)),
        h("tbody", x.rows.map((r, y) => h("tr", r.map((v, c) => h("td", canEdit
          ? h("input.input", { value: v, maxlength: 200, "aria-label": `${x.cols[c]}, Zeile ${y + 1}`, style: { minWidth: "90px" },
            onchange: async (e) => { const el = e.target; if (!(await act({ kind: "set_cell", block: x.id, row: y, col: c, old: v, text: el.value }))) el.value = v; } })
          : v)), owner ? h("td", xBtn(`Zeile ${y + 1} entfernen`, () => save((bl) => bl.find((z) => z.id === x.id).rows.splice(y, 1)))) : null))))),
      canEdit ? addRow(x.cols.map((c) => draft({ placeholder: c, maxlength: 200, "aria-label": `${c} (neue Zeile)`, style: { flex: 1, minWidth: "100px" } })), (cells, used) => act({ kind: "add_row", block: x.id, cells }, used)) : null],
    counter: (x) => [h("div.row", { style: { gap: "12px" } },
      canEdit ? h("button.btn", { "aria-label": "Weniger", onclick: () => act({ kind: "count", block: x.id, dir: "-1" }) }, `− ${x.step}`) : null,
      h("output", { style: { fontSize: "30px", fontWeight: 700, minWidth: "3ch", textAlign: "center" } }, String(x.value)),
      canEdit ? h("button.btn.primary", { "aria-label": "Mehr", onclick: () => act({ kind: "count", block: x.id, dir: "1" }) }, `+ ${x.step}`) : null)],
    note: (x) => {
      if (!canEdit) return [h("div", { style: { whiteSpace: "pre-wrap" } }, x.text || "–")];
      const ta = h("textarea.input", { rows: 5, maxlength: 20000, "aria-label": x.title || "Notiz" }, x.text);
      return [ta, h("div.row", { style: { justifyContent: "flex-end", marginTop: "6px" } }, h("button.btn", { onclick: () => act({ kind: "note", block: x.id, old: x.text, text: ta.value }) }, icon("check"), "Speichern"))];
    },
    link: (x) => [
      h("div.list", x.items.map((it, i) => h("div.list-item", h("div.li-icon", icon("link")),
        h("a.li-main", { href: safeUrl(it.url) || "#", target: "_blank", rel: "noopener noreferrer nofollow" }, h("div.li-title", it.t || it.url), h("div.li-sub", it.url.replace(/^https?:\/\//, "").slice(0, 60))),
        owner ? xBtn("Link entfernen", () => save((bl) => bl.find((y) => y.id === x.id).items.splice(i, 1))) : null))),
      canEdit ? addRow([draft({ placeholder: "Titel", maxlength: 80, "aria-label": "Titel des Links" }), draft({ placeholder: "https://…", maxlength: 1000, "aria-label": "Adresse", inputmode: "url" })],
        ([t, u], used) => { const url = safeUrl(u || t); if (!url) toast(ERR.bad_url, "err"); else act({ kind: "add_link", block: x.id, text: u ? t : "", url }, used); }) : null],
    form: (x) => {
      const inputs = x.fields.map((f) => draft({ maxlength: 500, "aria-label": f }));
      const send = async () => { if (await act({ kind: "form", block: x.id, values: inputs.map((i) => i.value.trim()) }, inputs)) toast("Abgeschickt"); };
      return [
        canEdit ? h("div.stack", { style: { gap: "8px" } }, x.fields.map((f, i) => h("div.field", h("label", f), inputs[i])), h("div.row", h("button.btn.primary", { onclick: send }, icon("send"), "Abschicken"))) : null,
        owner ? (x.answers?.length ? h("div", { style: { overflowX: "auto", marginTop: "10px" } }, h("table.table",
          h("thead", h("tr", h("th", "Von"), x.fields.map((f) => h("th", f)), h("th"))),
          h("tbody", x.answers.map((a, i) => h("tr", h("td", a.who, h("div.faint", { style: { fontSize: "11.5px" } }, fmtDateTime(a.at))), x.fields.map((_, c) => h("td", a.values?.[c] || "")),
            h("td", xBtn("Antwort löschen", () => save((bl) => bl.find((y) => y.id === x.id).answers.splice(i, 1))))))))) : h("div.faint", "Noch keine Antworten."))
          : h("div.faint", { style: { fontSize: "12.5px", marginTop: "6px" } }, `${x.count || 0} Antwort(en). Die Antworten sieht nur, wer das geteilt hat.`)];
    },
  };

  const editBlock = (x, i) => {
    const fields = [{ name: "title", label: "Überschrift", value: x.title, max: 60 }];
    if (x.type === "table") fields.push({ name: "cols", label: "Spalten (mit Komma getrennt, höchstens 8)", value: x.cols.join(", "), max: 340 });
    if (x.type === "form") fields.push({ name: "cols", label: "Felder (mit Komma getrennt, höchstens 10)", value: x.fields.join(", "), max: 800 });
    if (x.type === "counter") fields.push({ name: "step", label: "Pro Tipp", type: "number", value: x.step, step: "any" });
    formModal("Baustein bearbeiten", fields, async (v) => {
      await save((bl) => {
        const y = bl[i];
        y.title = v.title.trim();
        const cols = String(v.cols || "").split(",").map((s) => s.trim()).filter(Boolean);
        if (x.type === "table" && cols.length) { y.cols = cols.slice(0, 8); y.rows = y.rows.map((r) => y.cols.map((_, c) => r[c] || "")); }
        if (x.type === "form" && cols.length) y.fields = cols.slice(0, 10);
        if (x.type === "counter") y.step = Math.abs(Number(v.step)) || 1;
      });
    });
  };
  const addBlock = () => {
    const m = modal("Baustein hinzufügen", h("div.stack", { style: { gap: "8px" } }, ALL_BLOCKS.map(([type, label]) =>
      h("button.btn", { onclick: () => { m.close(); save((bl) => bl.push(addBlockTo(type))); } }, label))));
  };

  const log = () => {
    const comments = (b.log || []).filter((l) => l.action === "comment");
    const changes = (b.log || []).filter((l) => l.action !== "comment");
    const undo = (l) => async () => {
      if (l.action !== "comment" && !(await confirmDialog("Rückgängig machen?", "Der Baustein geht auf den Stand davor zurück. Spätere Änderungen an diesem Baustein gehen mit zurück.", { ok: "Rückgängig", danger: false }))) return;
      try { update(await rpc("nx_board_undo", { p_log: l.id })); } catch (e) { toast(boardError(e), "err"); }
    };
    const item = (l) => h("div.list-item", h("div.li-main", h("div.li-sub", `${l.who} · ${fmtAgo(l.at)}`), h("div", { style: { whiteSpace: "pre-wrap", fontSize: "14px" } }, l.detail)),
      owner && l.action !== "edit" ? h("button.btn.sm.ghost", { onclick: undo(l) }, l.action === "comment" ? "Löschen" : "Rückgängig") : null);
    const ta = h("textarea.input", { rows: 2, maxlength: 2000, placeholder: "Kommentar …", "aria-label": "Kommentar", "data-draft": "1" });
    return [
      h("section.card", { dataset: { part: "comments" } }, h("div.card-head", h("h3", "Kommentare")), h("div.card-body.stack",
        comments.length ? h("div.list", [...comments].reverse().map(item)) : h("div.faint", "Noch keine Kommentare."),
        canEdit ? h("div.stack", { style: { gap: "6px" } }, ta, h("div.row", { style: { justifyContent: "flex-end" } }, h("button.btn.primary", { onclick: async () => { const t = ta.value.trim(); if (t) await act({ kind: "comment", text: t }, [ta]); } }, icon("send"), "Senden"))) : null)),
      changes.length ? h("details.card.card-pad", { dataset: { part: "log" } }, h("summary", { style: { cursor: "pointer" } }, `Änderungen (${changes.length})`), h("div.list", { style: { marginTop: "8px" } }, changes.map(item))) : null,
    ];
  };

  function draw() {
    // Noch nicht Abgeschicktes und offene Listen überstehen das Neuzeichnen
    const typed = new Map([...box.querySelectorAll("[data-draft]")].filter((e) => e.value).map((e) => [e.getAttribute("aria-label"), e.value]));
    const open = box.querySelector('details[data-part="log"]')?.open;
    const focus = box.contains(document.activeElement) ? document.activeElement.getAttribute("aria-label") : null;
    box.replaceChildren(...[
      canEdit && !owner ? h("div.card.card-pad", h("div.field", h("label", "Dein Name"), nameIn, h("div.hint", "Steht neben deinen Änderungen."))) : null,
      ...b.blocks.map((x, i) => h("section.card",
        h("div.card-head", h("h3", x.title), owner ? h("div.row", { style: { gap: "4px" } },
          h("button.icon-btn", { "aria-label": "Baustein bearbeiten", title: "Bearbeiten", onclick: () => editBlock(x, i) }, icon("edit")),
          xBtn("Baustein löschen", async () => { if (await confirmDialog("Baustein löschen?", "Sein Inhalt wird gelöscht.", { ok: "Löschen" })) save((bl) => bl.splice(i, 1)); })) : null),
        h("div.card-body", body[x.type]?.(x)))),
      owner && b.blocks.length < 20 ? h("button.btn", { onclick: addBlock }, icon("plus"), "Baustein") : null,
      ...log()].filter(Boolean));
    for (const e of box.querySelectorAll("[data-draft]")) if (typed.has(e.getAttribute("aria-label"))) e.value = typed.get(e.getAttribute("aria-label"));
    if (focus) [...box.querySelectorAll("[aria-label]")].find((e) => e.getAttribute("aria-label") === focus)?.focus({ preventScroll: true });
    if (open) { const d = box.querySelector('details[data-part="log"]'); if (d) d.open = true; }
  }
  draw();

  liveUpdate(box, async () => {
    if (box.contains(document.activeElement) && document.activeElement !== document.body && document.activeElement.matches("input:not([type=checkbox]),textarea")) return;
    if (document.querySelector(".overlay")) return;
    const np = await loadBoard(ref).catch((e) => { if (/not_shared|restricted/.test(e.message)) onGone?.(); return null; });
    if (np && JSON.stringify([np.version, np.log, np.name]) !== JSON.stringify([b.version, b.log, b.name])) update(np);
  }, 30_000);
  return box;
}

/** Ansicht für jemanden mit Link oder E-Mail-Freigabe (auch ohne Konto). */
export async function sharedBoard(ref, data, { onGone } = {}) {
  const { data: { session } } = await sb.auth.getSession();
  const account = !!session && !session.user?.is_anonymous;
  const signIn = async () => {
    try { localStorage.setItem("cc:after-login", location.hash); } catch { /* privat */ }
    const { googleDialog } = await import("./gsi.js"); googleDialog({ text: "Zum Merken oder Kopieren brauchst du ein Konto.", onDone: () => location.reload() });
  };
  const copy = async (btn) => {
    if (!account) return signIn();
    btn.disabled = true;
    try { const id = await rpc("nx_board_copy", args2(ref)); toast("Zu deinen Modulen hinzugefügt"); location.href = `${location.pathname}#/module/${id}`; location.reload(); }
    catch (e) { toast(boardError(e), "err"); btn.disabled = false; }
  };
  const join = async (btn) => {
    if (!account) return signIn();
    btn.disabled = true;
    try { await rpc("nx_board_join", { p_token: ref.token }); toast("Liegt jetzt unter „Mit mir geteilt“"); }
    catch (e) { toast(boardError(e), "err"); btn.disabled = false; }
  };
  return h("div",
    h("div.page-head", h("div", h("h1", data.name), h("p", [data.from ? `geteilt von ${data.from}` : null, data.copy ? "Vorlage zum Kopieren" : data.permission === "edit" ? "Du kannst mitarbeiten" : "nur ansehen"].filter(Boolean).join(" · "))),
      h("div.actions", data.copy ? h("button.btn.primary", { onclick: (e) => copy(e.currentTarget) }, icon("plus"), "Als Kopie zu mir hinzufügen") : null,
        ref.token && !data.copy && !data.mine ? h("button.btn", { onclick: (e) => join(e.currentTarget) }, icon("check"), "Merken") : null)),
    data.copy ? h("div.na-note", { style: { marginBottom: "14px" } }, icon("info"), h("div", "Du bekommst den Aufbau ohne die Einträge des Absenders.")) : null,
    boardElement(ref, data, { onGone }));
}
const args2 = (ref) => ({ p_token: ref.token || null, p_share: ref.share || null });
