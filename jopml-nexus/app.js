// JOPML Nexus – App-Shell: Anmeldung, Navigation, Router, Suche, Benachrichtigungen, Schnellaktionen.
import { loginCodeBox, redeemPending } from "./lib/access.js";
import { launcherButton, appButton } from "./lib/topextras.js";
import { sb, rpc, projects, local } from "./lib/api.js";
import { h, icon, clear, toast, toastErr, fmtAgo, modal, debounce, errMsg, errorHelp, setErrorFixer, patch, settle, watchUpdates } from "./lib/ui.js";
import { newProject, newModule, connectServer, newEvent, uploadDialog, openAssistant, syncHelp } from "./lib/actions.js";
import { CONFIG } from "./config.js";
import { installErrorLog } from "./lib/errlog.js";
import { demoChat } from "./lib/demo.js";
import { installMotion, transition } from "./lib/motion.js";
import { serverUp, waitForServer } from "./lib/health.js";
import { donateNavLink } from "./lib/donate.js";
import { ADMIN_HUBS, BOTTOM, PROFILE, allPages, visibleHubs, hubFor, hubTarget, hubBar, navArrows, newAddress, openHref } from "./lib/hubs.js";
installErrorLog("web", (p) => rpc("nx_log_error", { p }));
installMotion();

const root = document.getElementById("root");
const ROUTES = [
  [/^\/?$/, "chat"], [/^\/ueberblick$/, "dashboard"], [/^\/projects$/, "projects"], [/^\/projects\/([\w-]+)$/, "project"],
  [/^\/servers$/, "servers"], [/^\/servers\/([\w-]+)$/, "server"], [/^\/verbrauch$/, "ai"],
  [/^\/events\/([\w-]+)$/, "event"], [/^\/jopml$/, "jopml"],
  [/^\/dateien$/, "files"], [/^\/cloud$/, "cloud"], [/^\/activity$/, "activity"], [/^\/einstellungen$/, "settings"], [/^\/system$/, "system"], [/^\/geteilt$/, "shares"], [/^\/websites(?:\/([0-9a-f-]{36}))?$/, "web"],
  [/^\/(impressum|datenschutz|nutzung|agb|inhalte|ki|cookies|barrierefreiheit|veranstalter|sicherheit|melden|widerrufen|kuendigen)$/, "legal"], [/^\/verbindungen$/, "connections"], [/^\/betrieb$/, "betrieb"], [/^\/hosting$/, "hosting"],
  [/^\/aufgaben$/, "tasks"], [/^\/module(?:\/([\w-]+))?$/, "module"], [/^\/door\/([\w-]+)$/, "door"], [/^\/scan\/(cc|nx)\/([\w-]+)$/, "scan"], [/^\/links$/, "links"], [/^\/security$/, "security"], [/^\/errors$/, "errors"], [/^\/hilfe$/, "help"], [/^\/users$/, "users"], [/^\/codes$/, "codes"], [/^\/chat$/, "chat"], [/^\/studio(?:\/(\w+))?$/, "studio"], [/^\/recht(?:\/(\w+))?$/, "recht"], [/^\/schule(?:\/([0-9a-f-]{36}))?$/, "schule"], [/^\/apps(?:\/([0-9a-f-]{36}))?$/, "apps"], [/^\/netz$/, "netz"], [/^\/kinetz(?:\/(\w+))?$/, "creator"], [/^\/creator(?:\/(\w+))?$/, "creator"], [/^\/ki-link$/, "kilink"], [/^\/tarife$/, "plans"], [/^\/ideen$/, "ideen"], [/^\/erweitern(?:\/(\w+))?$/, "center"], [/^\/wissen(?:\/([\w-]+))?$/, "wissen"], [/^\/automationen$/, "automations"], [/^\/gaming$/, "gaming"], [/^\/pflichten$/, "pflichten"], [/^\/feedback$/, "feedback"], [/^\/neu$/, "neu"],
];
// Wenige Module statt vieler Menüpunkte (lib/hubs.js); Reiter nur für Seiten, die es gibt
const routeExists = (href) => { const p = href.replace(/^#/, "").split("?")[0]; return ROUTES.some(([re]) => re.test(p)); };
const HUBS = visibleHubs(ADMIN_HUBS, routeExists);
const NAV = [...allPages(HUBS), ...PROFILE.filter(([href]) => href !== "#/tarif")];
const MOBILE = BOTTOM.map((id) => HUBS.find((x) => x.id === id)).filter(Boolean);

let user = null, shell = null, unread = 0, lastNotifId = null;

// ---------------- Start & Anmeldung ----------------
async function boot() {
  if ("serviceWorker" in navigator && location.protocol === "https:") watchUpdates();
  const params = new URLSearchParams(location.search);
  const hashParams = new URLSearchParams(location.hash.startsWith("#error") ? location.hash.slice(1) : "");
  const oauthErr = params.get("error_description") || hashParams.get("error_description");
  if (hashParams.get("error")) history.replaceState(null, "", location.pathname + location.search);
  // Gäste-Link: funktioniert ohne Anmeldung
  // Nach Google-Anmeldung zurück zum geteilten Link (der Hash geht bei der Weiterleitung verloren)
  const back = localStorage.getItem("cc:after-login");
  if (back && /^#\/s\/[0-9a-f]{32}$/.test(back)) { localStorage.removeItem("cc:after-login"); if (!location.hash || location.hash === "#") history.replaceState(null, "", back); }
  // Öffentliche Seiten: Claude-Skills und Launcher-Download
  if (location.hash === "#/skills") { const { renderSkills } = await import("./views/public.js"); return renderSkills(root); }
  if (location.hash === "#/download") { const { renderDownload } = await import("./views/public.js"); return renderDownload(root); }
  const link = location.hash.match(/^#\/s\/([0-9a-f]{32})$/);
  if (link) { const { renderLink } = await import("./views/guest.js"); return renderLink(root, link[1]); }
  // Helfer am Einlass: nur Tickets prüfen, ohne Konto
  const gate = location.hash.match(/^#\/einlass\/([0-9a-f]{32})$/);
  if (gate) { const { scanPanel } = await import("./views/scan.js"); return clear(root, h("div.guest-wrap", h("main.content", scanPanel({ token: gate[1] })))); }
  // Öffentliche Statusseite einer Website (#/status/<key>)
  const stat = location.hash.match(/^#\/status\/([0-9a-f]{18})$/);
  if (stat) { const { renderStatus } = await import("./views/status.js"); return renderStatus(root, stat[1]); }
  const { data: { session } } = await sb.auth.getSession();
  if (newAddress(location.hash)) history.replaceState(null, "", newAddress(location.hash));
  if (session && window.indexedDB) setTimeout(() => import("./views/cloud.js").then((m) => m.resumeUploads()).catch(() => {}), 2500);
  if (!session) {
    // Rechtsseiten sind ohne Anmeldung erreichbar
    const showPublic = async () => {
      const leg = location.hash.match(/^#\/(impressum|datenschutz|nutzung|agb|inhalte|ki|cookies|barrierefreiheit|veranstalter|sicherheit|melden|widerrufen|kuendigen)$/);
      if (!leg) return renderLogin(oauthErr);
      const { legalPage } = await import("./views/legal.js");
      clear(root, h("div.guest-wrap", h("header.guest-top", h("a.brand", { href: "#/" }, h("div.brand-mark", icon("logo")), h("div.brand-text", CONFIG.appName, h("small", "Rechtliches")))), h("main.content", await legalPage(leg[1]))));
    };
    window.addEventListener("hashchange", showPublic);
    return showPublic();
  }
  // Zwei-Faktor: hat das Konto eine Authenticator-App, erst den Code abfragen
  { const ks = await import("./lib/kontosec.js"); if (await ks.needsSecondFactor()) return ks.secondFactorGate(root, { appName: CONFIG.appName, onDone: () => location.reload() }); }
  let who;
  // Server weg (z. B. Datenbank-Neustart)? Dann NICHT die Anmeldeseite zeigen, sondern klar sagen, was los ist.
  try { who = await rpc("cc_whoami"); } catch (e) { return (await serverUp()) ? renderLogin(errMsg(e)) : renderOffline(); }
  if (who?.admin && local.get("asuser", false)) {
    const { renderWorkspace } = await import("./views/workspace.js");
    return renderWorkspace(root, { ...who, preview: true });
  }
  if (!who?.admin) {
    if (location.search) history.replaceState(null, "", location.pathname + location.hash);
    if (!who?.email && !who?.anonymous) { await sb.auth.signOut({ scope: "local" }); return renderLogin("Dieses Konto hat keine bestätigte E-Mail-Adresse."); }
    sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") location.reload(); });
    if (!who?.anonymous) logLogin();
    await redeemPending(who);
    const { renderWorkspace } = await import("./views/workspace.js");
    await renderWorkspace(root, who);
    const { finishUpgrade } = await import("./lib/upgrade.js");
    return finishUpgrade(who, oauthErr);
  }
  if (location.search) history.replaceState(null, "", location.pathname + location.hash);
  user = session.user;
  setErrorFixer((text) => openAssistant(null, text));
  renderShell();
  logLogin();
  import("./lib/kontosec.js").then((ks) => ks.remindSecondFactor()).catch(() => {});
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") location.reload(); });
}

// Anmeldung protokollieren (einmal je Sitzung); bei neuem Gerät warnt der Server
function logLogin() {
  try {
    if (sessionStorage.getItem("cc:logged")) return;
    sessionStorage.setItem("cc:logged", "1");
    const ua = navigator.userAgent;
    const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Unbekannt";
    const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
    rpc("cc_log_login", { p_ua: ua.slice(0, 300), p_device: `${br} auf ${os}` }).catch(() => {});
  } catch { /* privat */ }
}

function renderLogin(error) {
  const go = async () => {
    btn.disabled = true;
    const { error: e } = await sb.auth.signInWithOAuth({ provider: "google",
      options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } } });
    if (e) { btn.disabled = false; toast(e.message, "err"); }
  };
  const linkIn = h("input.input", { placeholder: "Gäste-Link oder Code einfügen", "aria-label": "Gäste-Link", autocomplete: "off" });
  // Googles eigener Knopf zeigt „JOPML“ bzw. unsere Website statt der Supabase-Adresse; der alte Knopf bleibt als Rückfall
  const gbox = h("div.gsi-box");
  import("./lib/gsi.js").then(({ googleButton }) => googleButton(gbox, { onDone: () => location.reload() }))
    .then(() => { btn.classList.add("gbtn-alt"); btn.lastChild && (btn.lastChild.textContent = "Anderer Anmeldeweg"); })
    .catch(() => gbox.remove());
  const btn = h("button.gbtn", { onclick: go },
    svgGoogle(), "Mit Google anmelden");
  // Gast-Konto: sofort ausprobieren ohne Google (anonyme Anmeldung, wird nach 7 Tagen gelöscht)
  const guestBtn = h("button.btn", { style: { width: "100%", justifyContent: "center", height: "44px", marginTop: "8px" }, onclick: async () => {
    guestBtn.disabled = true;
    const { error: e } = await sb.auth.signInAnonymously();
    if (e) { guestBtn.disabled = false; return toast(/disabled|not enabled/i.test(e.message) ? "Gast-Zugang ist noch nicht freigeschaltet – bitte mit Google anmelden." : e.message, "err", 7000); }
    location.reload();
  } }, icon("users"), "Als Gast ausprobieren");
  const guestLink = h("details.login-fold", h("summary", "Ich habe einen Gäste-Link"),
    h("form.login-link", { onsubmit: (e) => { e.preventDefault(); const m = linkIn.value.match(/([0-9a-f]{32})/); if (!m) return toast("Kein gültiger Gäste-Link", "err"); location.hash = `#/s/${m[1]}`; location.reload(); } },
      linkIn, h("button.btn", { type: "submit" }, "Öffnen")));
  const more = h("div");
  import("./lib/loginmore.js").then(({ moreLogin }) => more.replaceWith(moreLogin())).catch(() => {});
  clear(root, h("main.login", h("div.login-card",
    h("img.login-logo", { src: "icons/icon.svg", alt: "", width: 44, height: 44 }),
    h("h1", CONFIG.appName), h("p", "Verbinde deine KIs. Eine fängt an, die nächste macht mit demselben Stand weiter."),
    gbox, btn, guestBtn,
    h("div.login-sub", "Als Gast 7 Tage ohne Konto ausprobieren"),
    error ? h("div.login-err", error) : null,
    h("div.login-folds", loginCodeBox(), more, guestLink,
      h("details.login-fold.login-feats", h("summary", "Was ist Nexus? Kurz erklärt"),
        h("ul", [["KIs verbinden", "Claude, ChatGPT und Gemini CLI per Link, Gemini-App, DeepSeek und andere per Kopieren. Alle arbeiten am selben Stand."], ["Dateien", "Auf deinem eigenen PC, wenn du einen verbindest."], ["Chat", "Macht selbst weiter, mit Cloud-KI, KI-Netz oder deinem PC."], ["Projekte", "Aufgaben, Kalender und Erinnerungen an einem Platz."],
          ["Websites", "Seite mit Impressum bauen, teilen oder herunterladen."]].map(([t, d]) => h("li", h("b", t), h("span", d)))))),
    h("a.login-more", { href: "start.html" }, "Alle Funktionen und Module ansehen", icon("chevronR")),
    h("div.login-foot", icon("lock"), "Jeder sieht nur seine eigenen Daten"),
    h("div.footer-links", h("a", { href: "#/skills", onclick: (e) => { e.preventDefault(); location.hash = "#/skills"; location.reload(); } }, "Claude-Skills für Nexus"), h("a", { href: "#/download", onclick: (e) => { e.preventDefault(); location.hash = "#/download"; location.reload(); } }, "JOPML Launcher"), h("a", { href: "m.html" }, "Handy-App")),
    h("details.login-legal", h("summary", "Rechtliches"),
      h("div.footer-links.legal-links", [["impressum", "Impressum"], ["datenschutz", "Datenschutz"], ["agb", "AGB"], ["inhalte", "Inhalte & Melden"], ["ki", "KI-Hinweise"], ["cookies", "Cookies"], ["barrierefreiheit", "Barrierefreiheit"], ["veranstalter", "Leitfaden Veranstalter"], ["sicherheit", "Sicherheit"]].map(([k, t]) => h("a", { href: `#/${k}` }, t))))),
    h("section.login-demo", { "aria-label": "So sieht der Chat aus" }, demoChat())));
  // Antwortet der Server gerade nicht, sofort sagen – sonst schlägt die Anmeldung ohne klaren Grund fehl
  serverUp().then((up) => {
    if (up) return;
    const status = h("span.faint", "");
    const bar = h("div.login-err.server-down", { role: "status" }, h("b", "Nexus-Server antwortet gerade nicht. "),
      "Anmelden klappt erst wieder, wenn er zurück ist – Nexus prüft das automatisch. ", status);
    root.querySelector(".login-card h1")?.after(bar);
    waitForServer(() => { bar.remove(); toast("Server wieder erreichbar – du kannst dich anmelden.", "ok"); }, (t) => { status.textContent = t; });
  });
}

// Server nicht erreichbar (angemeldet, aber Datenbank/Anmeldedienst antworten nicht)
function renderOffline() {
  const status = h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "");
  const w = waitForServer(() => location.reload(), (t) => { status.textContent = t; });
  clear(root, h("main.login", h("div.card.login-card.server-down",
    h("img.login-logo", { src: "icons/icon.svg", alt: "", width: 44, height: 44 }),
    h("h1", "Server gerade nicht erreichbar"),
    h("p", "Du bist weiter angemeldet – deine Daten sind sicher. Der Nexus-Server (Datenbank bzw. Anmeldedienst) antwortet gerade nicht, meist wegen eines kurzen Neustarts. Nexus verbindet sich automatisch wieder, sobald er zurück ist."),
    status,
    h("button.btn.primary", { style: { width: "100%", justifyContent: "center", height: "44px", marginTop: "12px" }, onclick: () => w.now() }, icon("refresh"), "Jetzt erneut versuchen"),
    h("p.faint", { style: { fontSize: "12px", marginTop: "12px" } }, "Hält das länger an: ", h("a", { href: "https://status.supabase.com", target: "_blank", rel: "noopener" }, "Supabase-Status"), " prüfen."))));
}
function svgGoogle() {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 48 48"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>';
  return s;
}

// ---------------- Shell ----------------
const giveFeedback = () => import("./lib/feedback.js").then((m) => m.feedbackDialog({ route: location.hash })).catch(toastErr);
function renderShell() {
  const nav = h("nav.nav", { "aria-label": "Hauptnavigation" });
  const pinned = h("nav.nav", { "aria-label": "Angeheftete Projekte" });
  const bellBadge = h("span.badge-dot.hidden");
  const statusPill = h("a.status-pill", { title: "Systemstatus – zur Systemprüfung", href: "#/system" }, h("span.badge.b-idle.plain", { style: { padding: 0, height: "8px", width: "8px" } }), h("span.label", "Prüfe …"));
  const app = h("div.app", { class: local.get("collapsed", false) ? "collapsed" : "" });
  const meta = user.user_metadata || {};
  const avatar = meta.avatar_url ? h("img.avatar", { src: meta.avatar_url, alt: "", referrerpolicy: "no-referrer" }) : h("div.avatar", (meta.full_name || user.email || "?")[0].toUpperCase());

  const sidebar = h("aside.sidebar",
    h("a.brand", { href: "#/" }, h("div.brand-mark", icon("logo")), h("div.brand-text", CONFIG.appName, h("small", "Control Center"))),
    h("div.sidebar-scroll", nav, h("div.nav-label", "Angeheftet"), pinned),
    h("div.sidebar-foot.nav",
      h("a", { href: "#", title: "Rückmeldung geben", onclick: (e) => { e.preventDefault(); app.classList.remove("nav-open"); giveFeedback(); } }, icon("send"), h("span.label", "Rückmeldung")),
      donateNavLink(),
      h("a.collapse-toggle", { href: "#", onclick: (e) => { e.preventDefault(); app.classList.toggle("collapsed"); local.set("collapsed", app.classList.contains("collapsed")); } },
        icon("sidebar"), h("span.label", "Einklappen"))));

  const topbar = h("header.topbar",
    h("button.icon-btn.menu-toggle", { "aria-label": "Menü", onclick: () => app.classList.toggle("nav-open") }, icon("menu")),
    navArrows(),
    h("div.search", { role: "button", tabindex: 0, onclick: openSearch, onkeydown: (e) => e.key === "Enter" && openSearch() }, icon("search"), h("span", "Suchen …"), h("span.kbd", navigator.platform.includes("Mac") ? "⌘K" : "Strg K")),
    h("div.spacer"), statusPill, appButton(), launcherButton(),
    h("button.icon-btn", { "aria-label": "Schnellaktionen", title: "Schnellaktionen", onclick: openQuick }, icon("zap")),
    h("button.icon-btn", { "aria-label": "Benachrichtigungen", title: "Benachrichtigungen", onclick: openNotifications }, icon("bell"), bellBadge),
    h("button.icon-btn", { "aria-label": "Profil", onclick: openProfile, style: { padding: 0 } }, avatar));

  const content = h("main.content", { id: "content", tabindex: -1 });
  const offline = h("div.banner.bad.offline-bar.hidden", icon("wifi"), h("div", "Keine Internetverbindung – angezeigte Daten können veraltet sein."));
  const bottom = h("nav.bottom-nav", { "aria-label": "Schnellnavigation" },
    MOBILE.map((hub) => h("a", { href: hub.tabs[0][0], dataset: { hub: hub.id }, onclick: (e) => { e.preventDefault(); openHref(hubTarget(hub)); } }, icon(hub.icon), h("span", hub.short || hub.label))),
    h("a", { href: "#", onclick: (e) => { e.preventDefault(); app.classList.toggle("nav-open"); } }, icon("menu"), h("span", "Mehr")));
  app.append(sidebar, h("div.main", topbar, offline, content), bottom);
  const net = () => offline.classList.toggle("hidden", navigator.onLine);
  window.addEventListener("online", () => { net(); poll(); }); window.addEventListener("offline", net); net();
  app.addEventListener("click", (e) => { if (e.target === app || e.target.closest(".nav a")) app.classList.remove("nav-open"); });
  clear(root, h("a.skip-link", { href: "#content", onclick: (e) => { e.preventDefault(); content.focus(); } }, "Zum Inhalt springen"), app);
  shell = { app, nav, pinned, content, bellBadge, statusPill };

  // Module: ein Eintrag je Bereich; die Unterseiten liegen als Reiter oben im Inhalt
  nav.append(h("div.nav-group", HUBS.map((hub) => h("a", { href: hub.tabs[0][0], dataset: { hub: hub.id }, title: hub.hint || hub.label,
    onclick: (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); openHref(hubTarget(hub)); } },
    icon(hub.icon), h("span.label", hub.label), h("span.nav-badge.hidden")))));
  refreshPinned();
  window.addEventListener("cc:nav-refresh", refreshPinned);
  window.addEventListener("hashchange", route);
  let gPending = 0;
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || document.querySelector(".overlay")) return;
    const k = e.key.toLowerCase();
    if (Date.now() - gPending < 1200) {
      const to = { d: "#/ueberblick", p: "#/projects", s: "#/servers", e: "#/projects?gruppe=events", j: "#/jopml", k: "#/verbrauch", f: "#/dateien", a: "#/activity", t: "#/aufgaben", l: "#/links", h: "#/hilfe" }[k];
      gPending = 0; if (to) { e.preventDefault(); location.hash = to; } return;
    }
    if (k === "g") gPending = Date.now();
    else if (k === "/") { e.preventDefault(); openSearch(); }
    else if (k === "a") { e.preventDefault(); openAssistant(); }
    else if (k === "n") { e.preventDefault(); openQuick(); }
    else if (e.key === "?") location.hash = "#/hilfe";
  });
  route();
  poll();
  setInterval(() => {
    if (document.visibilityState !== "visible") return;
    poll();
    refreshView().catch(() => {});
  }, CONFIG.pollSeconds * 1000);
  // Zurück im Tab: sofort aktualisieren statt auf den nächsten Takt zu warten
  let lastVis = Date.now();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Date.now() - lastVis > 60_000) poll(); lastVis = Date.now(); });
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && poll());
  // Push kam an → Glocke sofort aktualisieren
  navigator.serviceWorker?.addEventListener("message", (e) => { if (e.data?.type === "nx-push") poll(); });
}

async function refreshPinned() {
  try {
    const list = (await projects(true)).filter((p) => p.pinned);
    const colors = { active: "var(--ok)", development: "var(--primary)", paused: "var(--warn)", error: "var(--bad)" };
    shell.pinned.replaceChildren(...(list.length ? list.map((p) => h("a", { href: `#/projects/${p.id}`, dataset: { route: `projects/${p.id}` }, title: p.name },
      h("span.dot", { style: { background: colors[p.status] || "var(--idle)" } }), h("span.label.ellipsis", p.name)))
      : [h("div.faint.label", { style: { fontSize: "12px", padding: "4px 10px" } }, "Projekte über ihre Einstellungen anheften")]));
    markActive();
  } catch { /* nicht kritisch */ }
}

function markActive() {
  const cur = location.hash.replace(/^#\/?/, "").split("?")[0];
  const pinnedOn = shell.pinned.querySelector(`[data-route="${cur}"]`);
  const hubId = pinnedOn ? null : hubFor(HUBS)?.hub.id;
  shell.app.querySelectorAll(".nav a[data-route], .nav a[data-hub], .bottom-nav a[data-hub]").forEach((a) => {
    const on = a.dataset.hub ? a.dataset.hub === hubId : a.dataset.route === cur;
    a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

// ---------------- Router (Views werden erst bei Bedarf geladen) ----------------
let routeSeq = 0;
function parseRoute() {
  const [path, query] = location.hash.replace(/^#/, "").split("?");
  for (const [re, name] of ROUTES) { const m = path.match(re); if (m) return { view: name, args: m.slice(1), query }; }
  return { view: null, args: [], query };
}
async function build({ view, args, query }) {
  const mod = await import(`./views/${view}.js`);
  const node = await mod.default({ args, query: new URLSearchParams(query || ""), user });
  if (node?.dataset) node.dataset.live = "root";
  return node;
}

// Live-Seiten still aktualisieren: im Hintergrund fertig zeichnen und nur Geändertes übernehmen – nichts blinkt oder springt
let refreshing = false;
async function refreshView() {
  const cur = location.hash.replace(/^#\/?/, "");
  if (!(["ueberblick", "servers", "jopml", "betrieb", "apps"].includes(cur) || cur.startsWith("apps/"))) return;
  const busy = () => !!window.nxTransfers || !!document.querySelector(".overlay, .drawer") || !!document.activeElement?.closest?.("input,textarea,select");
  if (refreshing || !shell || !navigator.onLine || busy()) return;
  refreshing = true;
  const seq = routeSeq, c = shell.content;
  const stage = h("div.content", { inert: true, "aria-hidden": "true", style: { position: "absolute", left: "-20000px", top: "0", visibility: "hidden", width: `${c.clientWidth}px` } });
  try {
    const r = parseRoute();
    if (!r.view) return;
    const node = await build(r);
    stage.append(...[hubBar(HUBS), node].filter(Boolean));
    document.body.append(stage);
    if (!(await settle(stage)) || seq !== routeSeq || busy()) return;
    patch(c, ...stage.childNodes);
  } finally { stage.remove(); refreshing = false; }
}

async function route() {
  const moved = newAddress(location.hash);
  if (moved) { location.replace(moved); return; }
  if (location.hash === "#/neues-event") { location.replace("#/projects?gruppe=events"); setTimeout(() => newEvent(), 400); return; }
  const seq = ++routeSeq;
  const r = parseRoute();
  markActive();
  document.querySelectorAll(".overlay, .drawer").forEach((x) => x.remove());
  const c = shell.content;
  if (!r.view) { clear(c, h("div.empty", icon("alert"), h("div.t", "Seite nicht gefunden"), h("a.btn", { href: "#/" }, "Zum Chat"))); return; }
  c.replaceChildren(h("div", { style: { padding: "60px 0", display: "grid", placeItems: "center" } }, h("div.spinner")));
  try {
    const node = await build(r);
    if (seq !== routeSeq) return;
    transition(() => {
      if (seq !== routeSeq) return;
      c.replaceChildren(...[hubBar(HUBS), node].filter(Boolean));
      const t = c.querySelector("h1")?.textContent;
      document.title = t ? `${t} · ${CONFIG.appName}` : CONFIG.appName;
      c.focus({ preventScroll: true }); window.scrollTo(0, 0);
    });
  } catch (e) {
    if (seq !== routeSeq) return;
    console.error(e);
    clear(c, h("div.empty", icon("alert"), h("div.t", "Konnte nicht geladen werden"), h("div.s", errMsg(e)), errorHelp(e, () => route())));
  }
}

// ---------------- Systemstatus & Benachrichtigungen ----------------
async function poll() {
  try {
    const [{ count }, { data: latest }, { data: servers }] = await Promise.all([
      sb.from("cc_notifications").select("id", { count: "exact", head: true }).eq("read", false),
      sb.from("cc_notifications").select("id,title,body,level").order("id", { ascending: false }).limit(1),
      sb.from("cc_servers").select("status,last_heartbeat,kind"),
    ]);
    unread = count || 0;
    shell.bellBadge.textContent = unread > 9 ? "9+" : unread;
    shell.bellBadge.classList.toggle("hidden", !unread);
    const n = latest?.[0];
    if (n && lastNotifId !== null && n.id > lastNotifId) {
      toast(n.title, n.level === "error" ? "err" : "info");
      if (local.get("browserNotif", false) && "Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible")
        new Notification(n.title, { body: n.body || "", icon: "icons/icon-192.png" });
    }
    if (n) lastNotifId = n.id; else lastNotifId ??= 0;
    const stale = (s) => s.last_heartbeat && Date.now() - new Date(s.last_heartbeat) > 3 * 60_000;
    const total = (servers || []).length;
    const bad = (servers || []).filter((s) => s.status === "offline" || s.status === "error" || ((s.status === "online" || s.status === "warning") && stale(s))).length;
    const warn = (servers || []).filter((s) => s.status === "warning").length;
    const nb = shell.nav.querySelector('[data-hub="geraete"] .nav-badge');
    if (nb) { nb.textContent = bad + warn; nb.classList.toggle("hidden", !(bad + warn)); }
    const [cls, txt] = !total ? ["b-ok", "Supabase verbunden"] : bad ? ["b-bad", `${bad} Server gestört`] : warn ? ["b-warn", `${warn} Server mit Warnung`] : ["b-ok", "Alle Systeme laufen"];
    shell.statusPill.firstChild.className = `badge plain ${cls}`;
    shell.statusPill.firstChild.style.background = `var(--${cls === "b-ok" ? "ok" : cls === "b-bad" ? "bad" : "warn"})`;
    shell.statusPill.lastChild.textContent = txt;
  } catch {
    shell.statusPill.lastChild.textContent = "Keine Verbindung";
    shell.statusPill.firstChild.style.background = "var(--bad)";
  }
}

async function openNotifications() {
  document.querySelector(".drawer.notifs")?.remove();
  const body = h("div.drawer-body", h("div.skel", { style: { height: "80px", marginTop: "12px" } }));
  const dr = h("aside.drawer.notifs", { role: "dialog", "aria-label": "Benachrichtigungen" },
    h("div.modal-head", h("h3", "Benachrichtigungen"), h("div.row",
      h("button.btn.sm.ghost", { onclick: async () => { await sb.from("cc_notifications").update({ read: true }).eq("read", false); poll(); load(); } }, "Alle gelesen"),
      h("button.icon-btn", { onclick: () => dr.remove(), "aria-label": "Schließen" }, icon("x")))), body);
  document.body.append(dr);
  async function load() {
    const { data, error } = await sb.from("cc_notifications").select("*").order("created_at", { ascending: false }).limit(60);
    if (error) return body.replaceChildren(h("div.empty", h("div.s", errMsg(error))));
    if (!data.length) return body.replaceChildren(h("div.empty", icon("bell"), h("div.t", "Keine Benachrichtigungen"), h("div.s", "Hier erscheinen z. B. Server-Ausfälle, Synchronisierungen und KI-Grenzen.")));
    const col = { error: "var(--bad)", warning: "var(--warn)", success: "var(--ok)", info: "var(--accent)" };
    body.replaceChildren(...data.map((n) => h("div.notif", { class: n.read ? "" : "unread", style: { cursor: n.link ? "pointer" : "default" },
      onclick: async () => { if (!n.read) { await sb.from("cc_notifications").update({ read: true }).eq("id", n.id); poll(); } if (n.link?.startsWith("#/")) { location.hash = n.link; dr.remove(); } } },
      h("span", { style: { width: "8px", height: "8px", borderRadius: "50%", background: col[n.level], marginTop: "7px", flex: "none" } }),
      h("div", { style: { minWidth: 0 } }, h("div.n-title", n.title), n.body ? h("div.n-body", n.body) : null, h("div.n-time", fmtAgo(n.created_at))))));
  }
  load();
}

function openQuick() {
  const items = [
    ["folder", "Neues Projekt erstellen", () => newProject()], ["layers", "Neues Modul hinzufügen", () => newModule()],
    ["upload", "Datei hochladen", () => uploadDialog()], ["server", "Server verbinden", () => connectServer()],
    ["check", "Neue Aufgabe", () => { location.hash = "#/aufgaben"; }], ["link", "Marketing-Link anlegen", () => { location.hash = "#/links"; }],
    ["calendar", "Event erstellen", () => newEvent()], ["sparkles", "Projekt-Assistent (Rechts-Check)", () => { location.hash = "#/studio/bogen"; }], ["external", "Website bauen (Profi-Baukasten)", () => { location.href = "bau.html"; }], ["book", "Rechtsfrage an die KI", () => { location.hash = "#/recht"; }], ["edit", "Muttizettel ausfüllen", () => { location.hash = "#/recht/formulare"; }], ["zap", "QR / Visitenkarte / Merch", () => { location.hash = "#/studio/marketing"; }], ["refresh", "Projekt synchronisieren", () => syncHelp()], ["book", "Handbuch öffnen", () => { location.hash = "#/hilfe"; }],
    ["sparkles", "KI-Wochenbericht", () => import("./lib/nextup.js").then((m) => m.weeklyReport())],
  ];
  const m = modal("Schnellaktionen", h("div.list", items.map(([ic, t, fn]) =>
    h("button.list-item", { style: { background: "none", border: 0, borderTop: "1px solid var(--line)", textAlign: "left", cursor: "pointer", width: "100%" }, onclick: () => { m.close(); fn(); } },
      h("div.li-icon", icon(ic)), h("div.li-main", h("div.li-title", t)), icon("chevronR", "faint")))));
}

function openProfile() {
  const meta = user.user_metadata || {};
  const theme = local.get("theme", "system");
  const setTheme = (t) => { local.set("theme", t); document.documentElement.dataset.theme = t === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : t; m.close(); };
  const m = modal("Profil", h("div.stack",
    h("div.row", { style: { gap: "14px" } }, meta.avatar_url ? h("img.avatar", { src: meta.avatar_url, alt: "", referrerpolicy: "no-referrer", style: { width: "48px", height: "48px" } }) : null,
      h("div", h("div", { style: { fontWeight: 600 } }, meta.full_name || "Admin"), h("div.muted", user.email), h("span.badge.b-pri", { style: { marginTop: "6px" } }, "Administrator"))),
    h("div.field", h("label", "Darstellung"), h("div.seg", [["dark", "Dunkel"], ["light", "Hell"], ["system", "System"]].map(([k, t]) => h("button", { class: theme === k ? "on" : "", onclick: () => setTheme(k) }, t)))),
    h("nav.list", { "aria-label": "Profilmenü" }, PROFILE.filter(([href]) => !["#/tarif", "#/feedback"].includes(href)).map(([href, t, ic]) => h("a.list-item", { href, onclick: () => m.close() }, icon(ic), h("div.li-main", h("div.li-title", t)), icon("chevronR", "faint")))),
    h("div.row", h("button.btn.danger", { onclick: async () => { await sb.auth.signOut({ scope: "local" }); location.reload(); } }, icon("logout"), "Abmelden"))));
}

// ---------------- Globale Suche (⌘K) ----------------
function openSearch() {
  if (document.querySelector(".palette")) return;
  const KIND = { project: ["folder", "Projekte"], module: ["layers", "Module"], server: ["server", "Server"], file: ["file", "Dateien"], event: ["calendar", "Events"], event_item: ["check", "Event-Einträge"], activity: ["activity", "Aktivitäten"], task: ["check", "Aufgaben"], link: ["link", "Marketing-Links"], app: ["rocket", "Gehostete Apps"], comment: ["users", "Kommentare"], page: ["chevronR", "Seiten"] };
  const pages = NAV.map(([href, t, , d]) => ({ kind: "page", title: `${t} – ${d}`, route: href }));
  const acts = [["Neues Event", () => newEvent()], ["Neues Projekt", () => newProject()], ["Server verbinden", () => connectServer()], ["Datei hochladen", () => uploadDialog()]]
    .map(([t, run]) => ({ kind: "page", title: `Aktion: ${t}`, run }));
  const inp = h("input.input", { placeholder: "Projekte, Aufgaben, Dateien, Events, Links … durchsuchen", "aria-label": "Suche", autocomplete: "off" });
  const res = h("div.results");
  let items = [], sel = 0;
  const ov = h("div.overlay", { onmousedown: (e) => e.target === ov && ov.remove() }, h("div.modal.palette", { role: "dialog", "aria-label": "Suche" }, inp, res));
  const draw = () => {
    res.replaceChildren();
    if (!items.length) { res.append(h("div.empty", { style: { padding: "22px" } }, h("div.s", inp.value.trim().length < 2 ? "Mindestens 2 Zeichen eingeben" : "Keine Treffer"))); return; }
    let lastKind = null;
    items.forEach((it, i) => {
      if (it.kind !== lastKind) { res.append(h("div.group", KIND[it.kind]?.[1] || it.kind)); lastKind = it.kind; }
      res.append(h("div.res", { class: i === sel ? "on" : "", onclick: () => pick(i), onmousemove: () => { if (sel !== i) { sel = i; draw(); } } },
        h("div.li-icon", { style: { width: "30px", height: "30px" } }, icon(KIND[it.kind]?.[0] || "box")),
        h("div.li-main", h("div.li-title", it.title), it.subtitle ? h("div.li-sub", it.subtitle) : null)));
    });
    res.querySelector(".res.on")?.scrollIntoView({ block: "nearest" });
  };
  const pick = (i) => { const it = items[i]; if (!it) return; ov.remove(); if (it.run) it.run(); else if (it.route.startsWith("#")) location.hash = it.route; else location.href = it.route; };
  const search = debounce(async () => {
    const qtxt = inp.value.trim();
    const pg = [...pages, ...acts].filter((p) => p.title.toLowerCase().includes(qtxt.toLowerCase()));
    if (qtxt.length < 2) { items = qtxt ? pg : pages; sel = 0; draw(); return; }
    try { items = [...pg, ...(await rpc("cc_search2", { q: qtxt }))]; } catch (e) { items = pg; toastErr(e); }
    sel = 0; draw();
  }, 180);
  inp.addEventListener("input", search);
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); draw(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
    else if (e.key === "Enter") { e.preventDefault(); pick(sel); }
    else if (e.key === "Escape") ov.remove();
  });
  document.body.append(ov); items = pages; draw(); inp.focus();
}

boot().catch(async (e) => { console.error(e); if (await serverUp()) renderLogin(errMsg(e)); else renderOffline(); });

// App sichtbar → Zähler am App-Symbol und alte Mitteilungen löschen
function clearBadge() {
  try { navigator.clearAppBadge?.(); } catch { /* egal */ }
  navigator.serviceWorker?.ready.then((r) => r.active?.postMessage("clear-badge")).catch(() => {});
}
clearBadge();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") clearBadge(); });
