// „Stand & weitermachen“ und „Passt zu diesem Projekt“ auf der Projektseite (Admin: cc_, Nutzer: nx_).
import { sb, q, rpc } from "./api.js";
import { h, icon, clear, copyText, modal, meter } from "./ui.js";
import { openChat } from "./chatcore.js";
import { projectState, handoffText, recommend } from "./toolkit.js";

const AIS = [["Claude", "https://claude.ai/new"], ["ChatGPT", "https://chatgpt.com/"], ["Gemini", "https://gemini.google.com/app"], ["Grok", "https://grok.com/"]];

async function loadTasks(project, admin) {
  const rows = await (admin
    ? q(sb.from("cc_tasks").select("title,done,due").eq("project_id", project.id).limit(500))
    : q(sb.from("nx_tasks").select("title,done,due").ilike("title", `${String(project.name).replace(/[\\%_]/g, "\\$&")}: %`).limit(500))
  ).catch(() => null);
  return rows;
}

function handoffDialog(project, state, ai, url, onDone) {
  let connected = false;
  const ta = h("textarea.input.mono", { rows: 9, readonly: true, "aria-label": "Übergabe-Text" });
  const sync = () => { ta.value = handoffText(project, state, { connected }); };
  sync();
  setTimeout(() => { ta.setSelectionRange(0, 0); ta.scrollTop = 0; }, 60); // der Dialog setzt den Cursor sonst ans Ende
  const m = modal(`Weitermachen mit ${ai}`, h("div.stack",
    h("label.row", { style: { gap: "8px" } }, h("input", { type: "checkbox", onchange: (e) => { connected = e.target.checked; sync(); } }), `${ai} ist schon mit Nexus verbunden`),
    ta,
    h("div.row.wrap", { style: { gap: "8px" } },
      h("button.btn.primary", { onclick: () => copyText(ta.value) }, icon("copy"), "Text kopieren"),
      h("a.btn", { href: url, target: "_blank", rel: "noopener noreferrer", onclick: () => copyText(ta.value) }, icon("external"), `Kopieren und ${ai} öffnen`),
      h("button.btn.ghost", { onclick: () => import("../views/kilink.js").then((x) => { m.close(); x.showImport(ai, onDone); }) }, icon("download"), "Antwort einfügen"))), { wide: true });
}

const column = (title, items, more, emptyText) => h("div.pk-col", h("h4", title),
  items.length ? h("ul", items.slice(0, 3).map((x) => h("li", x))) : h("p.faint", emptyText),
  more > 3 ? h("p.faint", `und ${more - 3} weitere`) : null);

function standCard(project, { admin, onState }) {
  const box = h("section.card.pk-card", h("div.card-body", h("div.skel", { style: { height: "120px" } })));
  async function load() {
    const [tasks, stand] = await Promise.all([loadTasks(project, admin), rpc("nx_ai_stand").catch(() => null)]);
    const state = projectState(project.name, tasks || [], stand || "");
    const { last } = state;
    onState(state);
    // Offene Aufgaben und was die letzte KI als offen notiert hat
    const openItems = [...state.open, ...(last?.open || "").split("\n").map((x) => x.replace(/^[-*]\s*/, "").trim()).filter(Boolean)];
    clear(box,
      h("div.card-head", h("h3", "Stand"), state.total ? h("span.sub", `${state.done.length} von ${state.total} erledigt`) : null),
      h("div.card-body.stack",
        state.total ? meter(state.percent, [101, 101]) : null,
        h("div.pk-cols",
          column("Fertig", state.done, state.done.length, "Noch nichts abgehakt."),
          column("Offen", openItems, openItems.length, tasks === null ? "Aufgaben konnten nicht geladen werden." : "Keine offenen Aufgaben."),
          h("div.pk-col", h("h4", "Zuletzt dran"),
            last ? [h("p", h("b", last.ai), h("span.faint", ` · ${last.when}`)), h("p.pk-clip", last.done)]
              : h("p.faint", stand === null ? "Der Vault ist gerade nicht erreichbar." : "Noch keine KI hat hier etwas eingetragen."),
            state.notes.length ? h("a", { href: "draw/#/vault" }, `${state.notes.length} Notiz${state.notes.length > 1 ? "en" : ""} im Vault`) : null)),
        h("div.pk-go", h("b", "Weitermachen mit"),
          h("div.row.wrap", { style: { gap: "8px" } },
            h("button.btn.primary.sm", { onclick: () => openChat({ prefill: `Lass uns an meinem Projekt „${project.name}“ weiterarbeiten.${state.open.length ? ` Offen: ${state.open.slice(0, 5).join("; ")}.` : ""}` }) }, icon("bot"), "Nexus-Chat"),
            AIS.map(([name, url]) => h("button.btn.sm", { onclick: () => handoffDialog(project, state, name, url, load) }, name))))));
  }
  load().catch((e) => clear(box, h("div.card-body", h("p.faint", `Stand konnte nicht geladen werden: ${e.message}`))));
  return box;
}

function toolCard(project, { hasLog }) {
  const tools = recommend(project, { hasLog });
  return h("details.card.pk-tools", { open: matchMedia("(min-width: 900px)").matches },
    h("summary", h("b", "Passt zu diesem Projekt"), h("span.faint", tools.map((t) => t.name.replace(/^Skill „|“$/g, "")).join(" · "))),
    h("div.pk-toolgrid", tools.map((t) => {
      const ext = t.href.startsWith("http");
      return h("a.pk-tool", { href: t.href, target: ext ? "_blank" : null, rel: ext ? "noopener noreferrer" : null },
        h("b", t.name, ext ? icon("external") : null), h("span", t.why), h("small", `Kosten: ${t.cost}`), h("small", t.saves));
    })));
}

/** Stand und darunter die Vorschläge. Ob schon eine KI dran war, zeigt erst der geladene Stand. */
export function projectKit(project, { admin = false } = {}) {
  const tools = h("div");
  const stand = standCard(project, { admin, onState: (state) => clear(tools, toolCard(project, { hasLog: !!state.last })) });
  return h("div", stand, tools);
}

/** „3 von 5 erledigt“ mit Balken auf den Projektkarten; ohne Aufgaben nichts. */
export function progressLine([done, total] = [0, 0]) {
  return total ? h("div.pk-progress", h("span", `${done} von ${total} erledigt`), meter((done / total) * 100, [101, 101])) : null;
}
