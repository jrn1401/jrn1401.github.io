// Startseite: der eine Chat. Darunter „Weitermachen“ und „Was ansteht“. Alles Weitere liegt einen Klick daneben.
import { sb, q, projects } from "../lib/api.js";
import { h, icon, fmtAgo, fmtDateTime } from "../lib/ui.js";
import { chatPanel, focusFromHash } from "../lib/chatcore.js";
import { nextUp } from "../lib/nextup.js";
import { TOOLS } from "../lib/tools/catalog.js";
import { firstRunTour, startTour } from "../lib/tour.js";

// „Was geht“: je Werkzeug eine Karte mit Bild und Beispielsatz, der ins Eingabefeld kommt
const examples = (fill) => h("div.chat-examples", TOOLS.map((t) =>
  h("button.chat-example", { type: "button", title: t.desc, onclick: () => fill(t.example) }, h("span.chat-example-ic", icon(t.icon)), h("b", t.name), h("small", t.example))));

const row = (href, ic, title, sub) => h("a.list-item", { href }, icon(ic), h("div.li-main", h("div.li-title", title), sub ? h("div.li-sub", sub) : null));
const card = (title, href, link, body) => h("section.card", h("div.card-head", h("h3", title), h("a.btn.sm.ghost", { href }, link, icon("chevronR"))), h("div.card-body", body));

async function below(admin) {
  if (admin) {
    const list = (await projects().catch(() => [])).filter((p) => p.status !== "archived").sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))).slice(0, 4);
    return [list.length ? card("Weitermachen", "#/projects", "Alle Projekte", h("div.list", list.map((p) => row(`#/projects/${p.id}`, "folder", p.name, `aktualisiert ${fmtAgo(p.updated_at)}`)))) : null, nextUp()];
  }
  const [list, events] = await Promise.all([
    q(sb.from("nx_projects").select("id,name,updated_at").order("updated_at", { ascending: false }).limit(4)).catch(() => []),
    q(sb.from("nx_events").select("id,name,event_date").gte("event_date", new Date(Date.now() - 86400_000).toISOString()).order("event_date").limit(3)).catch(() => [])]);
  return [list.length ? card("Weitermachen", "#/projects", "Alle Projekte", h("div.list", list.map((p) => row(`#/p/${p.id}`, "folder", p.name, `aktualisiert ${fmtAgo(p.updated_at)}`)))) : null,
    card("Was ansteht", "#/aufgaben", "Aufgaben", events.length ? h("div.list", events.map((e) => row(`#/events/${e.id}`, "calendar", e.name, fmtDateTime(e.event_date))))
      : h("p.faint", { style: { margin: 0 } }, "Keine Termine in Sicht. Deine Aufgaben und Fristen findest du unter Aufgaben."))];
}

export default async function chatView({ user } = {}) {
  const admin = !!user, focus = focusFromHash();
  const panel = await chatPanel({ admin, examples });
  const extra = focus ? [] : (await below(admin)).filter(Boolean);
  // Rundgang nur für Neue: kein Projekt, noch nichts zum Weitermachen
  if (!focus && !extra.some((x) => x.querySelector?.(".list-item"))) setTimeout(() => { if (/^#?\/?$/.test(location.hash) && !document.querySelector(".overlay")) firstRunTour(); }, 600);
  return h("div.stack.chat-home",
    h("div.page-head.chat-head", h("div", h("h1", "Was brauchst du?"), h("p", "Schreib es einfach. Nexus hat das Werkzeug dazu oder antwortet selbst.")),
      h("div.actions", h("button.btn.sm.ghost", { type: "button", onclick: startTour }, icon("book"), "Einführung"), h("a.btn.sm.ghost", { href: "#/ueberblick" }, icon("dashboard"), "Überblick"), h("a.btn.sm.ghost", { href: "#/netz" }, icon("activity"), "Netz"))),
    panel,
    extra.length ? h("div.grid.g-2.chat-below", extra) : null);
}
