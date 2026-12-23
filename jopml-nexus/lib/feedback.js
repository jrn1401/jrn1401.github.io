// Rückmeldung an den Betreiber: Formular und Dialog (Website, Handy-App). Speicherung: nx_feedback_send.
import { rpc } from "./api.js";
import { h, icon, modal, toast, toastErr } from "./ui.js";
import { appVersion, scrub } from "./errlog.js";
import { FAQ, attachment } from "./supportfaq.js";

export const KINDS = [["idee", "Idee oder Wunsch"], ["problem", "Etwas geht nicht"], ["hilfe", "Ich brauche Hilfe"], ["sonstiges", "Sonstiges"]];
const LIMIT = 2000;

/** Server-Antworten in klare Sätze übersetzen */
export function feedbackError(e) {
  const m = e?.message || String(e);
  if (/feedback_limit/.test(m)) return "Das waren gerade viele Rückmeldungen. Bitte später noch einmal senden.";
  if (/feedback_short/.test(m)) return "Schreib bitte ein paar Worte mehr.";
  if (/PGRST20[25]|Could not find|does not exist/i.test(m)) return "Rückmeldungen sind auf dem Server noch nicht eingerichtet. Bitte später noch einmal versuchen.";
  return null;
}

// error: technische Fehlermeldung; chat: { question, answer } wird nur mit Haken mitgeschickt
export function feedbackForm({ app = "web", route = location.hash, message = "", kind: preset = "", error = "", chat = null, onSent } = {}) {
  const kind = h("select.input", { id: "fb-kind" }, KINDS.map(([v, t]) => h("option", { value: v, selected: v === preset }, t)));
  const text = h("textarea.input", { id: "fb-text", rows: 5, required: true, placeholder: "Was fehlt, stört oder geht nicht?" }, message);
  const err = error ? scrub(error).slice(0, 300) : "";
  const talk = chat ? { question: scrub(chat.question || ""), answer: scrub(chat.answer || "") } : null;
  const withChat = talk ? h("input", { type: "checkbox", onchange: () => update() }) : null;
  const extra = () => attachment({ error: err, chat: withChat?.checked ? talk : null });
  const preview = h("pre.code-box", { style: { whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: "6px 0 0" } });
  const page = scrub(route || "#/").slice(0, 200);
  function update() {
    preview.textContent = `Seite: ${page}\nApp-Version: ${appVersion() || "unbekannt"}${extra()}`;
    text.maxLength = LIMIT - extra().length;
  }
  const send = h("button.btn.primary", { type: "submit" }, icon("send"), "Senden");
  update();
  return h("form.stack", { onsubmit: async (ev) => {
    ev.preventDefault();
    if (text.value.trim().length < 3) return toast("Schreib bitte ein paar Worte mehr.", "info");
    send.disabled = true;
    try {
      const added = extra();
      await rpc("nx_feedback_send", { p: { kind: kind.value, message: text.value.slice(0, LIMIT - added.length) + added, route: page, app, version: appVersion() } });
      // Technische Fehler zusätzlich ohne Inhalte in die Fehlersammlung
      if (err) rpc("nx_log_error", { p: { source: "support", message: err, route: page, version: appVersion(), kind: "reported" } }).catch(() => {});
      text.value = "";
      toast("Danke, deine Nachricht ist angekommen. Antworten siehst du in der Glocke.");
      onSent?.();
    } catch (e) { const known = feedbackError(e); if (known) toast(known, "err", 6000); else toastErr(e); }
    send.disabled = false;
  } },
    h("div.field", h("label", { for: "fb-kind" }, "Worum geht es?"), kind),
    h("div.field", h("label", { for: "fb-text" }, "Deine Nachricht"), text, h("span.hint", "Bitte keine Passwörter oder Schlüssel.")),
    talk ? h("label.row.chat-check", withChat, "Letzte Frage und Antwort aus dem Chat mitschicken") : null,
    h("details", { open: !!err }, h("summary", "Das wird zusätzlich mitgeschickt"), preview),
    h("div", send));
}

export function feedbackDialog(opts = {}) {
  const m = modal(opts.title || "Rückmeldung", feedbackForm({ ...opts, onSent: () => m.close() }));
  return m;
}

/** Block oben im Handbuch: erst Standardantworten und Chat, dann der Support */
export function supportCard() {
  return h("section.card.card-pad.stack",
    h("h3", { style: { margin: 0 } }, "Etwas klappt nicht?"),
    h("p.muted", { style: { margin: 0 } }, "Schau zuerst in die häufigen Fragen oder frag den Chat. Was er nicht lösen kann, geht an den Support."),
    FAQ.map((f) => h("details", h("summary", f.q), h("p", f.a))),
    h("div.row.wrap", { style: { gap: "8px" } },
      h("a.btn.sm", { href: "#/" }, icon("bot"), "Den Chat fragen"),
      h("button.btn.sm.primary", { type: "button", onclick: () => feedbackDialog({ kind: "hilfe", title: "Problem an Support" }) }, icon("send"), "Problem an Support"),
      h("a.btn.sm.ghost", { href: "#/feedback" }, "Meine Anfragen und Antworten")));
}
