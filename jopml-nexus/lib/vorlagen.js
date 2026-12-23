// Vorlagen beim Anlegen eines Projekts. „Eventplan“ ist die Eventplanung von Nexus: Fragebogen, Kalkulation,
// Ticketanalyse und Ticket-Shop per API-Schlüssel – für alle erreichbar, ohne eigenes Menü.
import { h, icon } from "./ui.js";

export function eventTemplate({ close, keysHref }) {
  return h("div.stack", { style: { gap: "6px", marginBottom: "14px" } },
    h("button.list-item", { type: "button", onclick: () => { close(); location.hash = "#/neues-event"; } }, h("div.li-icon", icon("calendar")),
      h("div.li-main", h("div.li-title", "Vorlage „Eventplan“"), h("div.li-sub", "Fragebogen, Kalkulation und Ticketanalyse, die KI plant mit"))),
    h("div.faint", { style: { fontSize: "12.5px" } }, "Ticketverkäufe automatisch holen? ", h("a", { href: keysHref, onclick: () => close() }, "API-Schlüssel des Ticket-Shops verbinden"), "."),
    h("div.faint", { style: { fontSize: "12.5px" } }, "Oder ein leeres Projekt:"));
}
