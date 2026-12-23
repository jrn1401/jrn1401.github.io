// KI-Netz · Creator Suite: oben der eigene PC (verbunden / aus / nie eingerichtet), darunter die Creator Suite mit genau
// einem Weg hinein. Verwaltung (Schlüssel, Mitglieder, alle Rechner) nur für Admins in einem eigenen Reiter.
// Daten nur über RLS (eigene Zeilen) und die RPCs nx_ai_* / nx_app_*.
import { sb, q, local } from "../lib/api.js";
import { h, icon, fmtAgo } from "../lib/ui.js";
import { liveStatus } from "./apps.js";
import { loadOverview, kinetzStats, missingNote, myApps, invites, members, workers, recent, agentKeys } from "./kinetz.js";
import { loadMine, mineCard, joinCard, myWorkers, connectPc, trackerCard } from "./kinetz-mine.js";
import { loadHandoffs, handoffCard } from "./kinetz-handoff.js";
import { loadKeyLink, keyShareCard } from "./kinetz-keys.js";

const STUDIO = "studio/";
const AS_USER = "kinetz:alsNutzer"; // Admin sieht die Seite so, wie normale Nutzer sie sehen
const card = (headKids, ...body) => h("div.card", h("div.card-head", ...headKids), h("div.card-body", ...body));
const reload = () => window.dispatchEvent(new Event("hashchange"));
const stack = (...kids) => h("div.stack", { style: { gap: "16px" } }, ...kids);
const more = (title, ...kids) => {
  const list = kids.filter(Boolean);
  return list.length ? h("details", h("summary", { style: { cursor: "pointer", fontWeight: 600, padding: "6px 0" } }, title), h("div.stack", { style: { gap: "16px", marginTop: "10px" } }, ...list)) : null;
};

export default async function creatorView({ args }) {
  const want = args?.[0];
  if (want === "studio") { location.href = STUDIO; return h("div.spinner"); }
  const overview = await loadOverview();
  if (overview === "missing") return missingNote();
  const asUser = !!overview && local.get(AS_USER, false) === true;
  const admin = !!overview && !asUser;
  const tab = admin && want === "verwaltung" ? "verwaltung" : "pc";
  const [app, mine] = await Promise.all([creatorApp(), loadMine().catch(() => null)]);
  if (mine && asUser) mine.me = { ...mine.me, admin: false };

  // #/kinetz/pc (z. B. aus „KI verbinden“): Beitritt direkt öffnen. Adresse vorher zurücksetzen, sonst öffnet er nach dem Neuladen erneut.
  if (want === "pc" && mine) { history.replaceState(null, "", "#/kinetz"); setTimeout(() => connectPc(mine.me), 0); }

  return stack(head(overview, asUser),
    admin ? tabs(tab) : null,
    tab === "verwaltung" ? await verwaltung(overview, app) : await meinPc(mine, app, admin));
}

function head(overview, asUser) {
  return h("div.page-head", h("div", h("h1", "KI-Netz · Creator Suite"),
    h("p", "Verbinde deinen PC, damit seine KI für dich arbeitet.")),
    overview ? h("button.btn.ghost.sm", { onclick: () => { local.set(AS_USER, !asUser); reload(); } }, asUser ? "Zurück zur Admin-Ansicht" : "Ansehen wie ein Nutzer") : null);
}

function tabs(tab) {
  return h("div.tabs", { role: "tablist" }, [["pc", "Mein PC"], ["verwaltung", "Verwaltung"]].map(([k, t]) =>
    h("button", { role: "tab", class: tab === k ? "on" : "", "aria-selected": tab === k, onclick: () => { location.hash = k === "pc" ? "#/kinetz" : `#/kinetz/${k}`; } }, t)));
}

async function creatorApp() {
  try {
    const list = await q(sb.from("nx_apps").select("id,name,status,status_text,version,host,poll_seconds,last_seen").ilike("name", "%creator%").order("last_seen", { ascending: false, nullsFirst: false }).limit(1));
    return list[0] || null;
  } catch { return null; }
}

// ---------------- Mein PC (für alle) ----------------
async function meinPc(mine, app, admin) {
  if (!mine) return stack(suiteCard(app, admin));
  const me = mine.me;
  const [hand, keys] = await Promise.all([loadHandoffs().catch(() => null), loadKeyLink().catch(() => null)]);
  return stack(
    myWorkers(mine.workers, me, !!mine.chat),
    // Noch nicht im KI-Netz: Beitritt oder Zugangsschlüssel
    me.member || me.admin ? suiteCard(app, admin) : joinCard(),
    me.member || me.admin ? more("Verbrauch, Teilen und Übergaben",
      mineCard(mine), hand ? handoffCard(hand) : null, keys ? keyShareCard(keys) : null, app ? trackerCard(app) : null) : null);
}

// Creator Suite: Zustand der eigenen Engine und der eine Weg hinein. Vorerst läuft sie nur beim Admin (Entscheidung
// 23.12.: andere geben ihren PC nur als Rechner ins KI-Netz).
function suiteCard(app, admin) {
  if (!app && !admin) return card([h("h3", icon("film"), "Creator Suite")],
    h("p.muted", { style: { margin: 0 } }, "Das Studio für Video, Bild und Ton ist noch nicht für andere freigegeben. Dein PC kann aber oben schon als Rechner mitmachen."));
  const s = app ? liveStatus(app) : null;
  return card([h("h3", icon("film"), "Creator Suite"), s ? h("span.badge", { class: s.cls }, s.label) : null],
    h("p.muted", { style: { marginTop: 0 } }, `Das Studio für Video, Bild und Ton auf deinem PC${app?.last_seen ? `, zuletzt gemeldet ${fmtAgo(app.last_seen)}` : ""}. Die Anmeldung läuft über dein Nexus-Konto, unterwegs braucht dein Gerät Tailscale.`),
    h("a.btn.primary", { href: STUDIO }, icon("film"), "Creator Suite öffnen"));
}

// ---------------- Verwaltung (nur Admin) ----------------
async function verwaltung(o, app) {
  const apps = await myApps();
  return stack(kinetzStats(o), invites(o.invites), members(o.members), workers(o.workers),
    more("Warteschlange, Agenten und Notizen", recent(o.recent), agentKeys(apps), app ? await notes(app) : null),
    more("So kommen Leute hinein", zugang()));
}

function zugang() {
  return card([h("h3", icon("key"), "Zwei Wege")],
    h("ul", { style: { margin: 0, paddingLeft: "18px", lineHeight: 1.7 } },
      h("li", "Freunde: oben einen Zugangsschlüssel erzeugen und den Link verschicken. Stufe „Freund“, 200 Anfragen am Tag."),
      h("li", "Alle anderen: in Nexus anmelden und kostenlos beitreten. 20 Anfragen am Tag, +100 je eigenem PC."),
      h("li", "Sperren oder Entfernen bei den Mitgliedern wirkt sofort.")));
}

// Letzte Nachrichten zwischen Claude (Chat) und Claude Code über den Agenten-Schlüssel.
async function notes(app) {
  let list = [];
  try { list = await q(sb.from("nx_app_logs").select("at,source,message").eq("app_id", app.id).like("source", "agent:%").order("at", { ascending: false }).limit(6)); } catch { return null; }
  if (!list.length) return null;
  return card([h("h3", icon("bot"), "Notizen von Claude und Claude Code")],
    h("div.stack", { style: { gap: "8px" } }, list.map((n) => h("div", h("div.faint", { style: { fontSize: "12px" } }, `${n.source.replace(/^agent:/, "")} · ${fmtAgo(n.at)}`), h("div", { style: { whiteSpace: "pre-wrap" } }, n.message)))));
}
