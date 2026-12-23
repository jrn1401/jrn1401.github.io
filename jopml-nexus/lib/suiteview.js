// DJ-Pult, Feinschnitt und die übrigen Arbeitsflächen der Creator Suite als Ansicht über dem Gespräch.
// Das Studio läuft auf derselben Herkunft: die Anmeldung gilt mit (cs.session), seine Seitenleiste wird ausgeblendet.
import { h, icon, errMsg, toast } from "./ui.js";
import { engine } from "./chatmedia.js";

export const VIEWS = {
  dj: ["/dj", "DJ-Pult"], audio: ["/audio", "Audio-Studio"], beats: ["/beats", "Beats"], motion: ["/motion", "Animationen"],
  workflows: ["/workflows", "Abläufe"], automations: ["/automations", "Automationen"], assets: ["/assets", "Mediathek"],
  cut: ["/projects", "Feinschnitt"], ki: ["/ai", "KI-Modelle und Schlüssel"],
  renders: ["/renders", "Exporte"], overview: ["/dashboard", "Übersicht der Suite"], code: ["/code", "Code-Werkzeug"],
  ops: ["/betrieb", "Betrieb"], settings: ["/settings", "Suite-Einstellungen"], memory: ["/chat", "Suite-Gespräche und Gedächtnis"],
};
const WORDS = [["dj", /dj|mischpult/], ["cut", /feinschnitt|schnitt(programm|fenster)?|timeline|editor/], ["audio", /audio(-| )?studio|stems/],
  ["beats", /beat(-| )?(maker|editor)/], ["motion", /animationen|motion/], ["automations", /automationen/], ["workflows", /workflows?|abläufe/], ["assets", /mediathek/],
  ["renders", /exporte|render/], ["overview", /(übersicht|dashboard).*suite|suite.*(übersicht|dashboard)/], ["code", /code-?werkzeug/], ["ops", /betrieb/],
  ["settings", /suite-?einstellungen/], ["memory", /gedächtnis|suite-?gespräche/], ["ki", /ki-?(modelle|schlüssel|hub)/]];

/** „Öffne das DJ-Pult“ → "dj". Nur kurze, klare Bitten ums Öffnen, sonst null. */
export function openIntent(text) {
  const t = String(text || "").trim().toLowerCase();
  if (t.length > 60 || !/^(bitte )?(öffne|zeig|starte)\b|\b(öffnen|anzeigen|starten)[.!]?$/.test(t)) return null;
  return WORDS.find(([, re]) => re.test(t))?.[0] || null;
}

/** Ansicht öffnen. Vorher wird die Anmeldung beim eigenen PC geprüft, damit es kein zweites Anmelden gibt. */
export async function openSuiteView(path, title, { pc = engine() } = {}) {
  try { await pc.json("/auth/me"); } catch (e) { toast(errMsg(e), "err"); return null; }
  const base = new URL("studio/", location.href).pathname;
  const close = () => { box.remove(); document.removeEventListener("keydown", esc); };
  const esc = (e) => { if (e.key === "Escape") close(); };
  const frame = h("iframe.suite-frame", { title, src: "studio/", allow: "autoplay; microphone; fullscreen; clipboard-write" });
  frame.addEventListener("load", () => {
    const win = frame.contentWindow, doc = frame.contentDocument;
    if (!doc) return;
    const style = doc.createElement("style");
    style.textContent = "#root > div > aside, #root > div > nav, #root > div > div > header { display: none !important; }";
    doc.head.append(style);
    // Der Router des Studios folgt pushState
    win.history.pushState({}, "", base + path.replace(/^\//, ""));
    win.dispatchEvent(new win.PopStateEvent("popstate"));
  }, { once: true });
  const box = h("div.suite-view", { role: "dialog", "aria-modal": "true", "aria-label": title },
    h("div.suite-view-head", h("b", title), h("span.spacer"), h("button.btn.sm", { type: "button", onclick: close }, "Zurück zum Chat")),
    frame);
  document.addEventListener("keydown", esc);
  document.body.append(box);
  return box;
}

export const viewButton = (key, path, label) => h("button.btn.sm", { type: "button", onclick: () => openSuiteView(path || VIEWS[key][0], VIEWS[key][1]) }, icon(key === "cut" ? "film" : "external"), label || `${VIEWS[key][1]} öffnen`);
