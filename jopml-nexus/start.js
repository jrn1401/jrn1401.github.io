// Info-Seite: Beispiel-Chat, Sätze zum Antippen und die Effekte beim Scrollen. Alles ruht bei „weniger Bewegung“.
import { h, icon, clear } from "./lib/ui.js";
import { demoChat } from "./lib/demo.js";
import { TOOLS } from "./lib/tools/catalog.js";
import { transition, still } from "./lib/motion.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v) => Math.min(1, Math.max(0, v));
document.documentElement.classList.add("js");
$("#demo").replaceChildren(demoChat());

// Sätze zum Antippen: dieselbe Liste, aus der der Chat seine Werkzeugkarten nimmt (Events sind kein Schaufenster-Thema)
const tools = TOOLS.filter((t) => t.id !== "event").slice(0, 6);
const out = h("div.try-out", { "aria-live": "polite" });
const buttons = tools.map((t, i) => h("button", { type: "button", onclick: () => transition(() => draw(i)) }, icon(t.icon), h("span", t.name)));
function draw(i) {
  const t = tools[i];
  buttons.forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
  clear(out, h("span.q", t.example), h("h3", t.name), h("p", t.desc), h("p.k", "Das fragt Nexus dich dann:"), h("ol", t.fragen.map((f) => h("li", f))));
}
$("#try").replaceChildren(h("div.try-list", buttons), out);
draw(0);

// Umschalter: mit/ohne Nexus und Gerätewahl
const press = (list, on) => list.forEach((b) => b.setAttribute("aria-pressed", String(b === on)));
$$("[data-ba]").forEach((b) => b.addEventListener("click", () => { press($$("[data-ba]"), b); $(".ba-list").dataset.show = b.dataset.ba; }));
const devButtons = $$("button[data-dev]");
const device = (b) => { press(devButtons, b); $(".device").dataset.dev = b.dataset.dev; };
devButtons.forEach((b) => b.addEventListener("click", () => device(b)));
// Zuerst das Gerät zeigen, das man gerade in der Hand hat
if (window.innerWidth < 820) device(devButtons[window.innerWidth < 560 ? 0 : 1]);

// Verbinden: Leitungen vom Vault zu jeder Verbindung, die gewählte läuft
const hub = $("#hub"), points = $$(".pts button", hub), wires = $(".wires", hub);
let chosen = 0;
function wire() {
  const box = hub.getBoundingClientRect(), core = $(".core", hub).getBoundingClientRect();
  const x0 = core.left + core.width / 2 - box.left, y0 = core.bottom - box.top;
  wires.replaceChildren(...points.map((p, i) => {
    const r = p.getBoundingClientRect(), x = r.left + r.width / 2 - box.left, y = r.top - box.top;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M${x0} ${y0} C ${x0} ${(y0 + y) / 2}, ${x} ${(y0 + y) / 2}, ${x} ${y}`);
    if (i === chosen) path.classList.add("on");
    return path;
  }).sort((a) => (a.classList.contains("on") ? 1 : -1)));
}
function pick(i) {
  chosen = i; press(points, points[i]); $("#explain").textContent = points[i].dataset.t; wire();
}
points.forEach((p, i) => p.addEventListener("click", () => pick(i)));
pick(0);
new window.ResizeObserver(wire).observe(hub);

// Kacheln: Licht folgt der Maus
$$(".tile").forEach((t) => t.addEventListener("pointermove", (e) => {
  const r = t.getBoundingClientRect();
  t.style.setProperty("--mx", `${e.clientX - r.left}px`); t.style.setProperty("--my", `${e.clientY - r.top}px`);
}, { passive: true }));

// Videos: laufen nur, solange sie zu sehen sind; der Knopf hält sie an. Bei „weniger Bewegung“ startet nichts von selbst.
$$(".vid").forEach((box) => {
  const v = $("video", box), b = $("button", box);
  let held = still();
  const label = () => { b.textContent = v.paused ? "Abspielen" : "Anhalten"; };
  v.addEventListener("play", label); v.addEventListener("pause", label);
  const play = () => v.play()?.catch(() => label());
  b.addEventListener("click", () => { held = !v.paused; if (v.paused) play(); else v.pause(); });
  new window.IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!held) play(); }, { threshold: 0.4 }).observe(box);
});

// Nach und nach aufgehen; Nachbarn kurz versetzt
const seen = new window.IntersectionObserver((list) => list.filter((e) => e.isIntersecting).forEach((e, i) => {
  e.target.style.transitionDelay = `${i * 90}ms`;
  e.target.classList.add("in");
  e.target.addEventListener("transitionend", () => { e.target.style.transitionDelay = ""; }, { once: true });
  seen.unobserve(e.target);
}), { threshold: 0.08 });
$$(".rise").forEach((el) => (still() ? el.classList.add("in") : seen.observe(el)));

// Wörter einzeln, damit sie beim Scrollen aufleuchten
const big = $("#words");
const words = big.textContent.trim().split(/\s+/).map((w) => h("span", w));
big.replaceChildren(...words.flatMap((w) => [w, " "]));

// Alles, was am Scrollstand hängt, in einem Durchgang pro Bild
const nav = $("nav"), links = $$("nav .links a"), targets = links.map((a) => $(a.hash));
const steps = $$(".step"), shots = $$(".shot"), art = $(".hero .art img"), win = $(".window"), drift = $$("[data-drift]");
const track = $(".track"), row = $(".row", track), path = $("#path");
let current = null, travel = 0, queued = false;

function measure() {
  // Seitlich mitziehen nur auf großen Bildschirmen und ohne „weniger Bewegung“, sonst normal wischen
  const pin = !still() && window.innerWidth > 820 && window.innerHeight > 620;
  travel = Math.max(0, row.scrollWidth - window.innerWidth);
  track.classList.toggle("pinned", pin && travel > 0);
  track.style.height = pin && travel > 0 ? `${window.innerHeight + travel}px` : "";
}
function frame() {
  queued = false;
  const y = window.scrollY, vh = window.innerHeight, moving = !still();
  nav.classList.toggle("stuck", y > 8);
  nav.style.setProperty("--read", clamp(y / (document.documentElement.scrollHeight - vh)));
  // aktiver Menüpunkt: der letzte Abschnitt, dessen Anfang über der Bildschirmmitte liegt
  let active = -1;
  targets.forEach((t, i) => { if (t.getBoundingClientRect().top < vh * 0.45) active = i; });
  if (active !== current) {
    current = active;
    links.forEach((a, i) => (i === active ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    const on = links[active], bar = on?.parentElement;
    if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: on.offsetLeft - bar.offsetLeft - 16, behavior: moving ? "smooth" : "auto" });
  }
  let step = 0;
  steps.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.55) step = i; });
  steps.forEach((s, i) => s.classList.toggle("on", i === step));
  shots.forEach((s, i) => s.classList.toggle("on", i === step));
  if (!moving) return;
  if (y < vh * 1.6) {
    art.style.setProperty("--par", `${y * 0.18 - 40}px`);
    const t = clamp(y / (vh * 0.7));
    win.style.setProperty("--tilt", `${(1 - t) * (window.innerWidth > 820 ? 17 : 8)}deg`);
    win.style.setProperty("--zoom", 0.94 + t * 0.06);
  }
  drift.forEach((p) => {
    const r = p.getBoundingClientRect();
    p.style.setProperty("--x", `${-260 + Number(p.dataset.drift) * (vh / 2 - r.top) * 0.35}px`);
  });
  const b = big.getBoundingClientRect(), lit = clamp((vh * 0.85 - b.top) / (b.height + vh * 0.3)) * words.length;
  words.forEach((w, i) => w.style.setProperty("--o", i < lit ? 1 : 0.2));
  if (track.classList.contains("pinned")) row.style.setProperty("--reel", `${-clamp(-track.getBoundingClientRect().top / travel) * travel}px`);
  const p = path.getBoundingClientRect();
  path.style.setProperty("--grow", clamp((vh * 0.7 - p.top) / p.height));
}
const onScroll = () => { if (!queued) { queued = true; window.requestAnimationFrame(frame); } };
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", () => { measure(); onScroll(); });
window.addEventListener("load", () => { measure(); onScroll(); });
measure(); frame();
