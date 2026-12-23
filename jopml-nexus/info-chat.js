// Fragen-Feld auf der Info-Seite. Fragt nx-info (KI, Schlüssel nur auf dem Server); ist das nicht erreichbar,
// antwortet die feste Faktenliste aus lib/infofacts.js. Einbinden: <div id="info-chat"></div> + dieses Modul.
// Nutzt die Farbvariablen der Seite (--s, --l, --t, --m, --p, --on).
import { CONFIG } from "./config.js";
import { localAnswer } from "./lib/infofacts.js";

const root = document.getElementById("info-chat");
if (root) {
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const css = el("style", { textContent: `
    .ic-box { max-width: 720px; margin: 0 0 28px }
    .ic-log { display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px }
    .ic-log p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere }
    .ic-log .q { align-self: flex-end; max-width: 85%; background: var(--s2); border-radius: 12px; padding: 8px 14px }
    .ic-log .a { border-left: 2px solid var(--p); padding-left: 12px }
    .ic-form { display: flex; gap: 8px } .ic-form input { flex: 1; min-width: 0; font: inherit; color: var(--t); background: var(--s); border: 1px solid var(--l); border-radius: 10px; padding: 11px 14px }
    .ic-form button { font: inherit; font-weight: 700; border: 0; border-radius: 10px; padding: 0 18px; background: var(--p); color: var(--on); cursor: pointer }
    .ic-form button:disabled { opacity: .5; cursor: default }
    .ic-chips { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 10px 0 0 } .ic-chips button { font: inherit; font-size: 14px; background: none; border: 0; padding: 4px 0; color: var(--p); text-decoration: underline; cursor: pointer }
    .ic-note { font-size: 12.5px; color: var(--m); margin: 8px 0 0 }` });
  const log = el("div", { className: "ic-log" });
  log.setAttribute("aria-live", "polite");
  const input = el("input", { type: "text", maxLength: 400, placeholder: "Frag etwas zu Nexus", autocomplete: "off" });
  input.setAttribute("aria-label", "Deine Frage zu Nexus");
  const send = el("button", { type: "submit", textContent: "Fragen" });
  const form = el("form", { className: "ic-form" }, input, send);
  const history = [];

  async function ask(question) {
    question = question.trim();
    if (!question || send.disabled) return;
    send.disabled = true;
    input.value = "";
    const out = el("p", { className: "a", textContent: "Einen Moment …" });
    log.append(el("p", { className: "q", textContent: question }), out);
    let answer = null;
    try {
      const r = await fetch(`${CONFIG.supabaseUrl}/functions/v1/nx-info`, {
        method: "POST", headers: { "Content-Type": "application/json", apikey: CONFIG.supabaseKey, Authorization: `Bearer ${CONFIG.supabaseKey}` },
        body: JSON.stringify({ question, history }), signal: window.AbortSignal.timeout(20_000),
      });
      if (r.ok) answer = (await r.json()).answer;
    } catch { /* offline: feste Antworten */ }
    out.textContent = answer || localAnswer(question);
    history.push({ role: "user", text: question }, { role: "assistant", text: out.textContent });
    history.splice(0, history.length - 4);
    while (log.children.length > 8) log.firstChild.remove();
    send.disabled = false;
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });
  const chips = el("p", { className: "ic-chips" }, ...["Was kostet es?", "Brauche ich ein Konto?", "Welche KI steckt drin?", "Wo liegen meine Daten?"]
    .map((t) => el("button", { type: "button", textContent: t, onclick: () => ask(t) })));
  const note = el("p", { className: "ic-note" }, "Antworten können von einer KI kommen (Google oder Groq) und falsch sein. Bitte keine persönlichen Daten eingeben. ", el("a", { href: "./#/datenschutz", textContent: "Datenschutz" }));
  root.append(css, el("div", { className: "ic-box" }, log, form, chips, note));
}
