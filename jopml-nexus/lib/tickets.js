// Eigene Tickets mit QR-Code (kein Verkauf, keine Zahlung). Die Prüfung passiert immer auf dem Server (nx_event_plus.sql).
import { rpc } from "./api.js";
import { h, icon, fmtDateTime, fmtNum, toast, toastErr, formModal, confirmDialog, modal, errMsg } from "./ui.js";
import { download } from "./actions.js";
import { qrSvg, qrMatrix } from "./qr.js";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const label = (t) => [`#${t.num}`, t.name, t.category].filter(Boolean).join(" · ");
const state = (t) => (t.void_at ? ["Storniert", "b-bad"] : t.used_at ? ["Eingelassen", "b-ok"] : ["Gültig", "b-pri"]);

// Bild zum Verschicken: Eventname, QR-Code, Ticketnummer
function ticketImage(ev, t) {
  const m = qrMatrix(t.code), s = Math.floor(720 / (m.length + 8)), q = s * (m.length + 8);
  const c = document.createElement("canvas"); c.width = q; c.height = q + 170;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#000";
  m.forEach((row, r) => row.forEach((on, i) => { if (on) x.fillRect((i + 4) * s, 70 + (r + 4) * s, s, s); }));
  x.textAlign = "center"; x.font = "700 34px system-ui, sans-serif"; x.fillText(String(ev.name).slice(0, 36), q / 2, 52, q - 40);
  x.font = "600 30px system-ui, sans-serif"; x.fillText(label(t).slice(0, 44), q / 2, q + 100, q - 40);
  x.font = "22px system-ui, sans-serif"; x.fillText(ev.date ? fmtDateTime(ev.date) : "Gilt für einen Einlass", q / 2, q + 140, q - 40);
  return c;
}

function showTicket(ev, t) {
  const c = ticketImage(ev, t);
  const url = c.toDataURL("image/png");
  const blob = () => new Promise((r) => c.toBlob(r, "image/png"));
  const name = `Ticket_${t.num}.png`;
  const share = async () => {
    const png = await blob(); const file = new window.File([png], name, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: `${ev.name} – Ticket ${t.num}` }); } catch { /* abgebrochen */ } } else download(name, png, "image/png");
  };
  modal(`Ticket ${label(t)}`, h("img", { src: url, alt: `QR-Code für Ticket ${t.num}`, style: { display: "block", width: "100%", maxWidth: "340px", margin: "0 auto", borderRadius: "8px" } }),
    { foot: [h("button.btn.primary", { onclick: share }, icon("send"), "Teilen / Speichern")] });
}

function printSheet(ev, list) {
  const cards = list.map((t) => `<div class="t"><b>${esc(ev.name)}</b>${qrSvg(t.code, { size: 200 })}<span>${esc(label(t))}</span></div>`).join("");
  download(`Tickets_${String(ev.name).replace(/[^\wäöüÄÖÜß-]+/g, "_")}.html`,
    `<!doctype html><meta charset="utf-8"><title>Tickets</title><style>body{font:14px system-ui,sans-serif;margin:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.t{border:1px dashed #999;padding:8px;text-align:center;break-inside:avoid;display:flex;flex-direction:column;align-items:center;gap:4px}svg{width:100%;height:auto;max-width:200px}@media(max-width:600px){body{grid-template-columns:1fr}}</style>${cards}`, "text/html");
}

export function ticketsPanel({ kind, ev }) {
  const root = h("div.stack", h("div.skel", { style: { height: "60px" } }));
  let st = null;
  const call = async (action = null) => { st = await rpc("nx_tickets", { p_kind: kind, p_event: ev.id, p_action: action }); draw(); return st; };
  const act = (action) => call(action).catch(toastErr);
  const info = () => ({ name: ev.name, date: ev.date });

  const create = () => formModal("Tickets erstellen", [
    { name: "qty", label: "Anzahl (ohne Namen)", type: "number", min: 1, value: 10, half: true },
    { name: "category", label: "Kategorie", half: true, max: 60, placeholder: "z. B. Gast, Helfer, VIP" },
    { name: "names", label: "Oder ein Name pro Zeile (dann ein Ticket je Name)", type: "textarea", rows: 4, max: 6000, ai: false },
  ], async (v) => {
    const names = v.names.split("\n").map((x) => x.trim()).filter(Boolean);
    const qty = names.length || Number(v.qty) || 0;
    if (qty < 1 || qty > 500) throw new Error("Bitte 1 bis 500 Tickets auf einmal.");
    await call({ op: "create", qty, names, category: v.category });
    toast(`${qty} Tickets erstellt`);
  }, { submit: "Erstellen" });

  function list() {
    let find = "";
    const box = h("div.list");
    const rows = () => box.replaceChildren(...st.tickets.filter((t) => !find || label(t).toLowerCase().includes(find)).slice(0, 200).map((t) => h("div.list-item",
      h("div.li-main", h("div.li-title", label(t)), h("div.li-sub", t.used_at ? `Eingelassen ${fmtDateTime(t.used_at)} · ${t.used_by || ""}` : t.void_at ? "Storniert" : "Noch nicht benutzt")),
      h("span.badge", { class: state(t)[1] }, state(t)[0]),
      t.void_at ? h("button.btn.sm.ghost", { onclick: () => act({ op: "restore", id: t.id }).then(rows) }, "Wieder gültig")
        : [h("button.icon-btn", { "aria-label": `Ticket ${t.num} zeigen`, title: "QR-Code zeigen", onclick: () => showTicket(info(), t) }, icon("ticket")),
          t.used_at ? h("button.btn.sm.ghost", { onclick: async () => { if (await confirmDialog("Einlass zurücknehmen?", `Ticket ${t.num} gilt danach wieder.`, { ok: "Zurücknehmen", danger: false })) act({ op: "unuse", id: t.id }).then(rows); } }, "Zurücksetzen")
            : h("button.icon-btn", { "aria-label": `Ticket ${t.num} stornieren`, title: "Stornieren", onclick: async () => { if (await confirmDialog("Ticket stornieren?", `${label(t)} wird am Einlass abgewiesen.`, { ok: "Stornieren" })) act({ op: "void", id: t.id }).then(rows); } }, icon("x"))])));
    rows();
    modal("Alle Tickets", h("div.stack", h("input.input", { placeholder: "Nummer, Name oder Kategorie suchen …", "aria-label": "Ticket suchen", oninput: (e) => { find = e.target.value.toLowerCase(); rows(); } }), box), {
      wide: true, foot: [h("button.btn", { onclick: () => printSheet(info(), st.tickets.filter((t) => !t.void_at)) }, icon("download"), "Druckbogen"),
        h("button.btn.danger", { onclick: async () => { if (await confirmDialog("Alle Tickets stornieren?", "Alle Tickets und Helfer-Links werden ungültig.", { ok: "Alle stornieren" })) act({ op: "void_all" }).then(rows); } }, "Alle stornieren")] });
  }

  function doors() {
    const box = h("div.stack");
    const url = (d) => `${location.origin}${location.pathname}#/einlass/${d.token}`;
    const rows = () => box.replaceChildren(
      h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "Helfer öffnen den Link am Handy und können ohne Konto Tickets prüfen. Sie sehen nur Name, Kategorie und gültig oder nicht."),
      st.doors.length ? h("div.list", st.doors.map((d) => h("div.list-item", h("div.li-main", h("div.li-title", d.label), h("div.li-sub", `gültig bis ${fmtDateTime(d.expires_at)}`)),
        h("button.btn.sm", { onclick: async () => { try { await navigator.clipboard.writeText(url(d)); toast("Link kopiert"); } catch { window.prompt("Link kopieren:", url(d)); } } }, icon("send"), "Link kopieren"),
        h("button.btn.sm.ghost", { onclick: () => act({ op: "door_revoke", id: d.id }).then(rows) }, "Sperren")))) : null,
      h("button.btn.sm", { onclick: () => formModal("Neue Tür", [{ name: "label", label: "Name der Tür oder des Helfers", max: 40, placeholder: "z. B. Haupteingang" }], async (v) => { await call({ op: "door_add", label: v.label }); rows(); }, { submit: "Link erstellen" }) }, icon("plus"), "Helfer-Link"));
    rows();
    modal("Helfer für den Einlass", box);
  }

  function draw() {
    const s = st.stats;
    root.replaceChildren(
      h("div.row.between.wrap", { style: { gap: "8px" } },
        h("div", h("strong", { style: { fontSize: "24px" } }, `${fmtNum(s.used)} / ${fmtNum(s.total)}`), h("span.faint", " eingelassen", s.void ? ` · ${s.void} storniert` : "")),
        h("a.btn.primary", { href: `#/scan/${kind}/${ev.id}` }, icon("ticket"), "Einlass scannen")),
      h("div.row.wrap", { style: { gap: "8px" } }, h("button.btn.sm", { onclick: create }, icon("plus"), "Tickets erstellen"),
        st.tickets.length ? h("button.btn.sm", { onclick: list }, "Alle Tickets") : null, h("button.btn.sm", { onclick: doors }, icon("users"), "Helfer")),
      h("p.faint", { style: { margin: 0, fontSize: "12px" } }, "Für Gäste, Helfer und Freikarten. Nexus verkauft nichts und nimmt kein Geld an; diese Tickets zählen nicht in Umsatz oder Eventfrog-Zahlen."));
  }
  call().catch((e) => root.replaceChildren(h("div.banner.bad", errMsg(e))));
  return root;
}
