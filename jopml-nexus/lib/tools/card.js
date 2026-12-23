// Karte im Chat: „Dafür hat Nexus schon etwas“ mit Knopf zum Werkzeug
import { h, icon } from "../ui.js";
import { openHref } from "../hubs.js";

export function toolCard(tool, text = "") {
  // Verknüpfen öffnet keine Seite, sondern gleich die Vorschau mit den genannten Einträgen
  const open = () => (tool.id === "verknuepfen" ? import("../relations.js").then((m) => m.linkFromText(text)) : openHref(tool.hash));
  return h("div.tool-card",
    h("span.chat-example-ic", icon(tool.icon)),
    h("div.tool-card-text", h("b", tool.name), h("small", tool.desc), h("small.faint", `Gefragt wird: ${tool.fragen.join(" ")}`)),
    h("button.btn.sm.primary", { type: "button", onclick: open }, "Öffnen", icon("chevronR")));
}
