// Fünf Bereiche (plus Verwaltung für den Admin): Chat, Projekte, Ablage, Verbinden, Entdecken.
// Die eine Liste für Vollversion (Admin und Nutzer), Suche und Handy-App. Jedes Ziel steht genau einmal darin.
// Je Bereich höchstens 4 Reiter; alles Weitere liegt als Karte mit einem Satz auf dem ersten Reiter.
import { h, icon } from "./ui.js";

// [Adresse, Name, Symbol, ein Satz]
const P = {
  chat: ["#/", "Chat", "bot", "Schreib, was du brauchst. Nexus hat das Werkzeug dazu"],
  start: ["#/ueberblick", "Überblick", "dashboard", "Kennzahlen, Projekte und was ansteht"],
  netz: ["#/netz", "Netz-Überblick", "activity", "Websites, PCs, Apps und Schlüssel: was läuft, was nicht"],
  projects: ["#/projects", "Projekte", "folder", "Deine Projekte mit Aufgaben und Dateien"],
  aufgaben: ["#/aufgaben", "Aufgaben", "check", "Alles, was zu tun ist"],
  module: ["#/module", "Gemeinsame Module", "users", "Listen, Tabellen und Formulare allein oder zusammen füllen"],
  websites: ["#/websites", "Websites", "globe", "Besucher, Erreichbarkeit und Veröffentlichen"],
  geteilt: ["#/geteilt", "Teilen", "users", "Von dir und mit dir geteilt, Live-Links"],
  schule: ["#/schule", "Schule", "book", "Fächer, Themen, Lernseiten und Klausuren"],
  links: ["#/links", "Marketing-Links", "link", "Kurzlinks, QR-Codes und Klicks"],
  ideen: ["#/ideen", "Ideen", "sparkles", "Ideen aus deinen Zeichnungen mit Stand"],
  pflichten: ["#/pflichten", "Pflichten & Fristen", "clock", "Was fürs Event zu erledigen ist, mit Fristen"],
  dateien: ["#/dateien", "Dateien", "file", "Alle hochgeladenen Dateien"],
  cloud: ["#/cloud", "Meine Cloud", "server", "Dateien auf deinen eigenen PCs, auch vom Handy"],
  vault: ["draw/#/vault", "Creator Vault", "book", "Notizen und Stand, den alle KIs lesen"],
  draw: ["draw/", "Zeichnen", "draw", "Drawing Studio: Skizzen, Mindmaps, Diagramme"],
  kilink: ["#/ki-link", "KI verbinden", "bot", "Claude, ChatGPT oder Gemini mit deinem Konto verbinden"],
  keys: ["#/verbindungen", "API-Schlüssel", "key", "Schlüssel einfügen, der Dienst wird erkannt"],
  kinetz: ["#/kinetz", "KI-Netz", "cpu", "PCs teilen ihre KI, Zugangsschlüssel"],
  apps: ["#/apps", "Apps", "box", "Eigene Programme verbinden und überwachen"],
  gaming: ["#/gaming", "Gaming", "game", "Spiele-Liste, das KI-Netz pausiert beim Spielen"],
  tablet: ["tablet.html", "Tablet-Anzeige", "clock", "Nachttisch-Display auf einem alten Tablet"],
  handy: ["m.html", "Handy-App", "bell", "Eigene Startseite und Benachrichtigungen am Handy"],
  wissen: ["#/wissen", "Wissen & Skills", "book", "Skills, Tipps und Homelab zum Durchstöbern"],
  erweitern: ["#/erweitern", "Apps, Skills, Plugins", "box", "Erweiterungen mit klaren Rechten einschalten"],
  auto: ["#/automationen", "Automatisierungen", "zap", "Wenn das passiert, dann mach das"],
  recht: ["#/recht", "Recht & Formulare", "lock", "Impressum, Verträge und Formulare"],
  users: ["#/users", "Nutzer", "users", "Konten, Rollen und Freischaltungen"],
  codes: ["#/codes", "Codes & Aktionen", "key", "Codes erzeugen, Konto-Codes, doppeltes Limit"],
  errors: ["#/errors", "Technische Fehler", "alert", "Fehler aller Nutzer, mit KI-Hilfe"],
  servers: ["#/servers", "Geräte & Server", "server", "Status, Auslastung und Befehle"],
  tarife: ["#/tarife", "Tarife & Limits", "layers", "Grenzen pro Nutzer und höhere Tarife"],
  rueck: ["#/feedback", "Support & Fehler", "send", "Anfragen und Fehlermeldungen beantworten"],
  betrieb: ["#/betrieb", "Heim-PC", "cpu", "Programme und Dienste auf dem PC"],
  hosting: ["#/hosting", "Hosting", "rocket", "Selbst gehostete Apps"],
  jopml: ["#/jopml", "JOPML", "layers", "Launcher-Programm und seine Nutzer"],
  system: ["#/system", "Systemprüfung", "check", "Läuft alles?"],
  security: ["#/security", "Sicherheit & Push", "lock", "Anmeldungen, Backups, Benachrichtigungen"],
  activity: ["#/activity", "Aktivitäten", "activity", "Wer hat was geändert"],
};
const pick = (keys) => keys.split(" ").map((k) => P[k]);
const area = (id, label, ic, tabs, more = "") => ({ id, label, icon: ic, tabs: pick(tabs), more: more ? pick(more) : [] });

const COMMON = {
  chat: area("chat", "Chat", "bot", "chat", "start netz"),
  ablage: area("ablage", "Ablage", "file", "dateien cloud vault draw"),
  verbinden: area("verbinden", "Verbinden", "link", "kilink keys kinetz apps", "gaming tablet handy"),
  entdecken: area("entdecken", "Entdecken", "sparkles", "wissen erweitern auto recht"),
};
export const ADMIN_HUBS = [
  COMMON.chat,
  area("projekte", "Projekte", "folder", "projects aufgaben websites geteilt", "module schule links ideen pflichten"),
  COMMON.ablage, COMMON.verbinden, COMMON.entdecken,
  area("verwaltung", "Verwaltung", "users", "users rueck servers", "codes tarife errors betrieb hosting jopml system security activity"),
];
export const USER_HUBS = [
  COMMON.chat,
  area("projekte", "Projekte", "folder", "projects aufgaben websites geteilt", "module schule links pflichten"),
  COMMON.ablage, COMMON.verbinden, COMMON.entdecken,
];
// Unten am Handy: diese drei und „Mehr“
export const BOTTOM = ["chat", "projekte", "ablage"];

// Liegen im Profilmenü, nicht in den Bereichen
export const PROFILE = [
  ["#/einstellungen", "Einstellungen", "settings", "Darstellung, Konto und Daten"],
  ["#/studio/ki", "KI-Einstellungen", "sparkles", "Modell, Antwort-Stil, Gelerntes, Einfach-Modus"],
  ["#/tarif", "Mein Tarif", "layers", "Deine Grenzen und Tarife"],
  ["#/verbrauch", "Verbrauch", "activity", "KI-Anfragen und Tokens"],
  ["#/hilfe", "Hilfe", "info", "Anleitungen für alles"],
  ["#/feedback", "Meine Anfragen", "send", "Was du geschickt hast, Stand und Antworten"],
  ["#/neu", "Was ist neu", "clock", "Die letzten Änderungen"],
];

// Früher hatten Admin und Nutzer verschiedene Adressen. Alte Lesezeichen werden weitergeleitet.
const ALIAS = { web: "websites", connections: "verbindungen", tasks: "aufgaben", chat: "", suite: "", files: "dateien", ai: "verbrauch", help: "hilfe", settings: "einstellungen", shares: "geteilt" };
export function newAddress(hash) {
  // Das KI-Studio ist im Chat aufgegangen; die Werkzeuge selbst bleiben unter #/studio/…
  if (/^#\/studio\/?($|\?)/.test(String(hash || ""))) return "#/";
  // Events stehen bei den Projekten; einzelne Events (#/events/<id>) behalten ihre Adresse
  if (/^#\/events\/?($|\?)/.test(String(hash || ""))) return "#/projects?gruppe=events";
  const m = String(hash || "").match(/^#\/([a-z]+)(?=$|[/?])/);
  return m && Object.hasOwn(ALIAS, m[1]) ? `#/${ALIAS[m[1]]}${hash.slice(m[0].length)}` : null;
}

export const allPages = (hubs) => hubs.flatMap((hub) => [...hub.tabs, ...hub.more]);

const pathOf = (hash) => (hash || "#/").split("?")[0].replace(/^#\/?/, "");
const isRoute = (href) => href.startsWith("#");

/** Zu welchem Bereich (und welcher Seite) gehört die aktuelle Adresse? */
export function hubFor(hubs, hash = location.hash) {
  let cur = pathOf(hash);
  if (cur === "events" || cur.startsWith("events/")) cur = "projects";
  // Werkzeug-Seiten gehören zum Chat, ohne eigenen Menüpunkt
  const chat = cur.startsWith("studio/") && hubs.find((x) => x.id === "chat");
  if (chat) return { hub: chat, tab: chat.tabs[0] };
  let best = null, bestLen = -1;
  for (const hub of hubs) for (const t of [...hub.tabs, ...hub.more]) {
    if (!isRoute(t[0])) continue;
    const p = pathOf(t[0]);
    const hit = p === "" ? cur === "" : cur === p || cur.startsWith(p + "/");
    if (hit && p.length > bestLen) { best = { hub, tab: t }; bestLen = p.length; }
  }
  return best;
}

/** Nur Seiten zeigen, die es gibt und die dieses Konto nutzen darf (ok(href) entscheidet). */
export function visibleHubs(hubs, ok) {
  const keep = (list) => list.filter(([href]) => !isRoute(href) || ok(href));
  return hubs.map((hub) => ({ ...hub, tabs: keep(hub.tabs), more: keep(hub.more) }))
    .map((hub) => (hub.tabs.length ? hub : { ...hub, tabs: hub.more, more: [] }))
    .filter((hub) => hub.tabs.length);
}

/** Klick auf einen Bereich: immer der erste Reiter (dort liegen auch die Karten). */
export const hubTarget = (hub) => hub.tabs[0][0];
export const openHref = (href) => { if (isRoute(href)) location.hash = href; else location.href = href; };

// Ein Satz je Bereich für das Titelbild
const CLAIMS = {
  projekte: "Alles, was du vorhast, mit Stand und nächstem Schritt",
  ablage: "Deine Dateien, Notizen und Zeichnungen an einem Ort",
  verbinden: "KIs, Schlüssel und Geräte anschließen",
  entdecken: "Skills, Abläufe und Vorlagen zum Ausprobieren",
  verwaltung: "Konten, Grenzen und Betrieb, nur für dich",
};

/** Reiter oben im Inhalt; auf dem ersten Reiter darunter die Karten für den Rest. */
export function hubBar(hubs, hash = location.hash) {
  const m = hubFor(hubs, hash);
  if (!m) return null;
  const { hub, tab } = m;
  const inMore = hub.more.includes(tab);
  const tabs = hub.tabs.length > 1 ? h("nav.hub-tabs", { "aria-label": hub.label },
    hub.tabs.map(([href, label, ic, desc]) => h("a", { href, title: desc, class: href === tab[0] ? "on" : "", "aria-current": href === tab[0] ? "page" : null }, icon(ic), h("span", label)))) : null;
  // Der Chat bleibt frei: seine weiteren Seiten liegen als Links unter dem Gespräch
  const cards = hub.id !== "chat" && tab === hub.tabs[0] && hub.more.length && pathOf(hash) === pathOf(tab[0]) ? h("nav.hub-more", { "aria-label": `Mehr in ${hub.label}` },
    hub.more.map(([href, label, ic, desc]) => h("a", { href }, icon(ic), h("span", h("b", label), h("small", desc))))) : null;
  // Titelbild je Bereich (nicht im Chat, der hat seinen eigenen Kopf)
  const hero = hub.id === "chat" ? null : h("div.hub-hero",
    h("span.hub-ic", icon(hub.icon)),
    h("div", h("div.hub-title", h("b", hub.label), inMore ? h("span", `› ${tab[1]}`) : null),
      h("p.hub-claim", CLAIMS[hub.id] || "")));
  return h("div.hub-bar", hero, tabs, cards);
}

/** Zurück und vor wie im Browser, auch wenn Nexus als App ohne Browserleiste läuft. */
export function navArrows() {
  return h("div.nav-arrows",
    h("button.icon-btn", { type: "button", title: "Zurück", "aria-label": "Zurück", onclick: () => history.back() }, icon("chevronL")),
    h("button.icon-btn", { type: "button", title: "Vor", "aria-label": "Vor", onclick: () => history.forward() }, icon("chevronR")));
}

/** Suche über alle Funktionen (Strg K). items: [{title, sub, icon, href} oder {title, icon, run}] */
export function functionSearch(items) {
  if (document.querySelector(".palette")) return;
  let found = items, sel = 0;
  const inp = h("input.input", { placeholder: "Was suchst du?", "aria-label": "Suche", autocomplete: "off" });
  const res = h("div.results");
  const ov = h("div.overlay", { onmousedown: (e) => e.target === ov && ov.remove() }, h("div.modal.palette", { role: "dialog", "aria-label": "Suche" }, inp, res));
  const go = (i) => { const it = found[i]; if (!it) return; ov.remove(); if (it.run) it.run(); else openHref(it.href); };
  const draw = () => {
    res.replaceChildren(...(found.length ? found.map((it, i) => h("div.res", { class: i === sel ? "on" : "", onclick: () => go(i) },
      h("div.li-icon", { style: { width: "30px", height: "30px" } }, icon(it.icon || "chevronR")),
      h("div.li-main", h("div.li-title", it.title), it.sub ? h("div.li-sub", it.sub) : null))) : [h("div.empty", { style: { padding: "22px" } }, h("div.s", "Keine Treffer"))]));
    res.querySelector(".res.on")?.scrollIntoView({ block: "nearest" });
  };
  inp.addEventListener("input", () => { const q = inp.value.trim().toLowerCase(); found = items.filter((it) => `${it.title} ${it.sub || ""}`.toLowerCase().includes(q)); sel = 0; draw(); });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(found.length - 1, sel + 1); draw(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
    else if (e.key === "Enter") { e.preventDefault(); go(sel); }
    else if (e.key === "Escape") ov.remove();
  });
  document.body.append(ov); draw(); inp.focus();
}
