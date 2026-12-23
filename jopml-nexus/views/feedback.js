// #/feedback – Rückmeldung senden und eigene ansehen; der Admin sieht alle gesammelt.
import { sb, q, rpc } from "../lib/api.js";
import { h, icon, fmtAgo, toast, toastErr, empty, confirmDialog } from "../lib/ui.js";
import { checkStatus } from "./errors.js";
import { KINDS, feedbackForm, feedbackError } from "../lib/feedback.js";

const ST = { neu: ["neu", "b-pri"], gesehen: ["gesehen", "b-idle"], beantwortet: ["beantwortet", "b-acc"], erledigt: ["erledigt", "b-ok"] };
// Gleiche Meldungen zusammenfassen: gleiche Art und gleiche Fehlermeldung bzw. gleicher Anfang
const groupKey = (r) => `${r.kind}|${(r.message.match(/Fehlermeldung: (.*)/)?.[1] || r.message).toLowerCase().replace(/\d+/g, "#").replace(/\s+/g, " ").slice(0, 80)}`;
const kindName = (k) => KINDS.find(([v]) => v === k)?.[1] || k;

export default async function feedbackView({ admin = true } = {}) {
  const list = h("div.stack");
  let rows = [], filter = "offen", art = "alle";

  async function load() {
    try {
      if (admin) rows = await rpc("nx_feedback_admin");
      else {
        const { data } = await sb.auth.getSession();
        rows = await q(sb.from("nx_feedback").select("*").eq("user_id", data.session?.user?.id).order("created_at", { ascending: false }).limit(50));
      }
      rows.sort((a, b) => String(b.updated_at || b.created_at).localeCompare(String(a.updated_at || a.created_at)));
      draw();
    } catch (e) { list.replaceChildren(h("div.banner.warn", icon("info"), h("div", feedbackError(e) || "Die Rückmeldungen konnten nicht geladen werden."))); }
  }
  const change = async (fn) => { try { await fn(); await load(); } catch (e) { toastErr(e); } };
  const remove = async (r) => {
    if (!(await confirmDialog("Rückmeldung löschen?", "Sie wird endgültig entfernt.", { ok: "Löschen" }))) return;
    change(async () => { await q(sb.from("nx_feedback").delete().eq("id", r.id)); toast("Gelöscht"); });
  };

  function talk(r) {
    const thread = r.thread || [];
    const input = h("textarea.input", { rows: 2, maxlength: 2000, "aria-label": "Antwort", placeholder: admin ? "Antwort an den Nutzer …" : "Zurückschreiben …" });
    const btn = h("button.btn.sm", { type: "button", onclick: async () => {
      if (input.value.trim().length < 2) return input.focus();
      btn.disabled = true;
      try { await rpc("nx_support_reply", { p_id: r.id, p_text: input.value }); toast("Antwort gesendet"); await load(); }
      catch (e) { const known = feedbackError(e); if (known) toast(known, "err", 6000); else toastErr(e); btn.disabled = false; }
    } }, icon("send"), "Antworten");
    return [
      thread.map((x) => h("div.bubble", { class: (x.von === "nutzer") !== admin ? "me" : "ai", style: { whiteSpace: "pre-wrap", overflowWrap: "anywhere", marginBottom: "6px" } },
        x.text, h("div.faint", { style: { fontSize: "12px" } }, `${x.von === "support" ? "Support" : admin ? "Nutzer" : "Du"} · ${fmtAgo(x.at)}`))),
      admin || thread.length ? h("div.stack", { style: { gap: "6px" } }, input, h("div", btn)) : null,
    ];
  }

  function item(r) {
    const [label, cls] = ST[r.status] || [r.status, "b-idle"];
    const setStatus = (status) => change(() => q(sb.from("nx_feedback").update({ status }).eq("id", r.id)));
    return h("section.card.card-pad",
      h("div.row.wrap", { style: { gap: "8px", justifyContent: "space-between" } },
        h("b", kindName(r.kind)), h("span.badge", { class: cls }, label)),
      h("p", { style: { margin: "8px 0", whiteSpace: "pre-wrap", overflowWrap: "anywhere" } }, r.message),
      h("small.faint", [admin ? r.email || "Gast" : null, fmtAgo(r.created_at), admin ? r.route : null, admin && r.app === "mobile" ? "Handy-App" : null, admin ? r.app_version : null].filter(Boolean).join(" · ")),
      h("div", { style: { marginTop: "10px" } }, talk(r)),
      h("div.row.wrap", { style: { gap: "8px", marginTop: "10px" } },
        admin && r.status === "neu" ? h("button.btn.sm", { onclick: () => setStatus("gesehen") }, "Gesehen") : null,
        admin && r.status !== "erledigt" ? h("button.btn.sm", { onclick: () => setStatus("erledigt") }, icon("check"), "Erledigt") : null,
        admin && r.status === "erledigt" ? h("button.btn.sm", { onclick: () => setStatus("neu") }, "Wieder öffnen") : null,
        h("button.btn.sm.ghost", { onclick: () => remove(r) }, icon("trash"), "Löschen")));
  }

  const chips = h("div.row.wrap", { style: { gap: "6px" } });
  function draw() {
    if (admin) chips.replaceChildren(...[["offen", "Offen"], ["erledigt", "Erledigt"], ["alle", "Alle"]].map(([v, t]) => h("button.chip", { type: "button", class: filter === v ? "on" : "", onclick: () => { filter = v; draw(); } }, t)),
      h("span", { style: { width: "12px" } }),
      ...[["alle", "Jede Art"], ...KINDS].map(([v, t]) => h("button.chip", { type: "button", class: art === v ? "on" : "", onclick: () => { art = v; draw(); } }, t)));
    const shown = rows.filter((r) => !admin || ((filter === "alle" || (filter === "erledigt") === (r.status === "erledigt")) && (art === "alle" || r.kind === art)));
    const groups = new Map();
    for (const r of shown) { const k = admin ? groupKey(r) : r.id; groups.set(k, [...(groups.get(k) || []), r]); }
    const group = ([first, ...more]) => h("div.stack", { style: { gap: "6px" } }, item(first),
      more.length ? h("details", h("summary", `${more.length} weitere gleiche Meldung${more.length > 1 ? "en" : ""}`), h("div.stack", more.map(item))) : null);
    list.replaceChildren(...(shown.length ? [...groups.values()].map(group) : [empty("note", admin ? "Keine Anfragen" : "Du hast noch nichts geschickt", admin ? "Neue Anfragen erscheinen hier." : "Deine Nachrichten, ihr Stand und Antworten erscheinen hier.")]));
  }

  const root = h("div.stack",
    h("div.page-head", h("div", h("h1", admin ? "Support & Fehler" : "Hilfe und Rückmeldung"), h("p.muted", admin ? "Anfragen und Fehlermeldungen der Nutzer. Antworten landen in deren Glocke." : "Sag, was fehlt oder nicht geht. Hier siehst du den Stand und die Antworten.")),
      h("div.row", { style: { gap: "8px" } }, admin ? h("a.btn", { href: "#/errors" }, icon("alert"), "Technische Fehler") : null, h("a.btn", { href: "#/neu" }, "Was ist neu"))),
    admin ? checkStatus() : null,
    admin ? h("details.card.card-pad", h("summary", "Selbst etwas notieren"), feedbackForm({ route: "#/feedback", onSent: load }))
      : h("section.card.card-pad", feedbackForm({ route: "#/feedback", onSent: load })),
    admin ? chips : h("h3", { style: { margin: "8px 0 0" } }, "Deine Anfragen"),
    list);
  await load();
  return root;
}
