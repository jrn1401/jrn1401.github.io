// Vorgeführter Chat für die Info-Seite und die Anmeldung: KI-Wechsel mit gleichem Stand, dann Frage → Werkzeug → Ergebnis.
// Zeigt nur, was es wirklich gibt (Werkzeugkarten aus dem Chat, Vault-Stand, Automatisierungen). Beispieldaten.
import { h, icon, clear } from "./ui.js";
import { toolById } from "./tools/catalog.js";

// Ein Schritt der Übergabe: wer arbeitet, was passiert, was davon im Vault landet
const hand = (who, how, text, mark, out) => h("div.dm-hand", h("div", h("b", who), h("small", how)), h("p", text), h("span.dm-ok" + (out ? ".out" : ""), icon(out ? "alert" : "check"), mark));

export const SCENES = [
  { id: "weiter", label: "KI wechseln", steps: () => [
    hand("Gemini", "Stand kopiert", "„Ich habe die Teileliste für deine Solarladestation gemacht.“", "Antwort in den Vault eingefügt"),
    h("p.dm-limit", icon("alert"), "Gemini: Tageslimit erreicht"),
    hand("Claude", "über deinen Link", "„Ich lese den Vault. Offen ist der Akku, den wähle ich jetzt mit dir.“", "Akku im Vault eingetragen"),
    hand("Nexus-Chat", "oder deine lokale KI", "„Gleicher Stand: Als Nächstes kommt das Gehäuse.“", "im Vault: Solarladestation"),
  ] },
  { id: "website", label: "Website", ask: "Baue mir eine Website für unser Café.", tool: "website", says: "Dafür hat Nexus schon etwas:",
    result: () => h("figure.dm-site", h("figcaption", h("span.dm-url", "nexus-link · Vorschau"), h("span.dm-ok", icon("check"), "Impressum dabei")),
      h("img", { src: "img/start/website.webp", alt: "Fertige Beispielseite eines Cafés aus dem Baukasten", width: 636, height: 498, decoding: "async" })) },
  { id: "auto", label: "Erinnerung", ask: "Erinnere mich jeden Montag an die offenen Aufgaben.", tool: "automation", says: "Dafür hat Nexus schon etwas:",
    result: () => h("div.dm-card.dm-auto", h("div", h("b", "Montags, 8:00 Uhr"), h("small", "Offene Aufgaben als Nachricht aufs Handy")), h("span.dm-switch", { "aria-label": "Eingeschaltet", role: "img" }, h("i"))) },
];

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";

export function demoChat() {
  const log = h("div.dm-log", { "aria-live": "off" });
  const field = h("span.dm-typed");
  const chips = h("div.dm-chips", { role: "group", "aria-label": "Beispiel wählen" });
  const root = h("div.nx-demo",
    h("div.dm-screen", h("div.dm-bar", h("img", { src: "icons/icon.svg", alt: "", width: 20, height: 20 }), h("b", "Nexus"), h("span", "Beispiel")),
      log, h("div.dm-input", { "aria-hidden": "true" }, field, h("span.dm-send", icon("send")))),
    chips);
  let run = 0, current = 0, visible = false, started = false, manual = false;

  // Ruhendes Bild, solange der Chat noch nicht zu sehen ist (nie ein leerer Kasten)
  const parts = (s) => {
    if (s.steps) return s.steps();
    const tool = s.tool && toolById(s.tool);
    return [h("p.dm-q", s.ask), h("p.dm-says", s.says),
      tool ? h("div.dm-tool", h("span.dm-ic", icon(tool.icon)), h("span", h("b", tool.name), h("small", tool.desc)), h("span.dm-open", "Öffnen")) : null, s.result()];
  };
  root.dataset.scene = SCENES[0].id;
  log.append(...parts(SCENES[0]).filter(Boolean));

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function play(i) {
    const my = ++run, s = SCENES[i];
    current = i;
    [...chips.children].forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
    const all = parts(s), [q, says, card, res] = all;
    clear(log); field.textContent = "";
    root.dataset.scene = s.id;
    if (still()) { log.append(...all.filter(Boolean)); return; }
    const alive = () => my === run;
    const next = async () => {
      // Einmal durch alle Beispiele, dann bleibt das letzte stehen (keine Endlosschleife)
      await wait(3200);
      if (alive() && !manual && visible && i < SCENES.length - 1) play(i + 1);
    };
    if (s.steps) {
      for (const el of all) { if (!alive()) return; log.append(el); await wait(1200); }
      return next();
    }
    for (let n = 1; n <= s.ask.length; n += 2) { if (!alive()) return; field.textContent = s.ask.slice(0, n + 1); await wait(26); }
    await wait(250); if (!alive()) return;
    root.querySelector(".dm-send").animate?.([{ transform: "scale(1)" }, { transform: "scale(.86)" }, { transform: "scale(1)" }], { duration: 220 });
    field.textContent = ""; log.append(q);
    const think = h("p.dm-think", h("i"), h("i"), h("i"));
    log.append(think); await wait(650); if (!alive()) return;
    think.replaceWith(says);
    if (card) {
      log.append(card); await wait(1100); if (!alive()) return;
      card.classList.add("pressed"); await wait(380); if (!alive()) return;
      card.classList.add("done");
    } else await wait(350);
    if (!alive()) return;
    log.append(res);
    await next();
  }
  chips.append(...SCENES.map((s, i) => h("button", { type: "button", "aria-pressed": String(i === 0), onclick: () => { manual = true; started = true; play(i); } }, s.label)));
  new window.IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !started) { started = true; play(current); }
  }, { threshold: 0.35 }).observe(root);
  return root;
}
