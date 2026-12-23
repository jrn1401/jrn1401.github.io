// #/neu – Was ist neu.
import { h, icon } from "../lib/ui.js";
import { NEWS } from "../lib/news.js";

export default async function newsView() {
  return h("div.stack",
    h("div.page-head", h("div", h("h1", "Was ist neu"), h("p.muted", "Die letzten Änderungen an Nexus.")),
      h("a.btn", { href: "#/feedback" }, icon("send"), "Rückmeldung geben")),
    NEWS.map(([date, title, items]) => h("section.card.card-pad",
      h("small.faint", date), h("h3", { style: { margin: "4px 0 8px" } }, title),
      h("ul", { style: { margin: 0, paddingLeft: "18px", lineHeight: 1.6 } }, items.map((t) => h("li", t))))));
}
