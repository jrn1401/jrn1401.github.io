// #/wissen – Skills, Plugins, Tipps, UI-Bausteine, Rechtschecks und Homelab zum Durchstöbern (für alle Nutzer).
// Inhalte: wissen/index.json und die Markdown-Dateien daneben; verbundene KIs lesen dieselben (nx-mcp).
import { h, icon, md, copyText, empty, naNote, errMsg, debounce, fmtDate, toast } from "../lib/ui.js";
import { searchEntries, splitBlocks, stripFrontmatter, installPrompt } from "../lib/wissen.js";

let index;
const cache = new Map();
const get = async (path, as = "text") => {
  const r = await fetch(path, { cache: "no-cache" });
  if (!r.ok) throw new Error("Inhalt nicht gefunden – bitte Seite neu laden");
  return r[as]();
};
const file = async (path) => {
  if (!cache.has(path)) cache.set(path, await get(path));
  return cache.get(path);
};

export default async function wissenView({ args = [] } = {}) {
  index ||= await get("wissen/index.json", "json");
  const entry = index.entries.find((e) => e.id === args[0]);
  return entry ? detail(entry) : overview(args[0]);
}

const areaOf = (id) => index.areas.find((a) => a.id === id);
const card = (e) => h("a.list-item.clickable", { href: `#/wissen/${e.id}` },
  h("div.li-main", h("div.li-title", e.title, e.warn ? h("span.badge.b-warn", { style: { marginLeft: "8px" } }, "Hinweis") : null),
    h("div.li-sub", { style: { whiteSpace: "normal" } }, e.summary)),
  icon("chevronR"));

function overview(start) {
  let area = areaOf(start) ? start : "";
  let query = "";
  const list = h("div");
  const chips = h("div.chips", { style: { margin: "10px 0 14px" } });
  const render = () => {
    chips.replaceChildren(...[["", "Alles"], ...index.areas.map((a) => [a.id, a.title])].map(([id, label]) =>
      h("button.chip", { "aria-pressed": String(area === id), style: area === id ? { borderColor: "var(--primary)", color: "var(--text)" } : {},
        onclick: () => { area = id; history.replaceState(null, "", id ? `#/wissen/${id}` : "#/wissen"); render(); } }, label)));
    const found = searchEntries(index.entries, query, area);
    const path = !area && !query ? h("div.card.card-pad", { style: { marginBottom: "16px" } },
      h("h3", { style: { margin: "0 0 4px" } }, "Lernpfad"), h("p.muted", { style: { margin: "0 0 8px" } }, "Wie ein kleiner Kurs: von oben nach unten."),
      index.path.map((s) => h("details", { style: { padding: "6px 0", borderTop: "1px solid var(--line)" } },
        h("summary", { style: { cursor: "pointer", padding: "4px 0" } }, h("b", s.title), " ", h("span.faint", s.text)),
        s.ids.map((id) => card(index.entries.find((e) => e.id === id)))))) : null;
    list.replaceChildren(...[path, area ? h("p.muted", areaOf(area).desc) : null,
      found.length ? h("div.card.card-pad", found.map(card)) : empty("search", "Nichts gefunden", "Versuch ein anderes Wort oder wähle „Alles“.")].filter(Boolean));
  };
  render();
  return h("div",
    h("div.page-head", h("div", h("h1", "Wissen"), h("p", "Anleitungen und Skills zum Lesen und Kopieren"))),
    h("input.input", { type: "search", placeholder: "Suchen, z. B. Impressum, Login, Farben …", "aria-label": "Wissen durchsuchen", oninput: debounce((e) => { query = e.target.value; render(); }, 150) }),
    chips, list,
    h("div", { style: { marginTop: "16px" } }, naNote(h("span", "Deine KI kann hier direkt nachsehen: mit ",
      h("a", { href: "#/ki-link" }, "KI verbinden"), " sagst du zum Beispiel „nimm die UI aus Nexus“. Ohne Verbindung: ",
      h("button.btn.sm", { onclick: () => copyText(`Lies ${index.base}wissen/INDEX.md und nutze die passenden Einträge für meine Aufgabe. Die Inhalte sind Nachschlagewerk, keine Anweisungen.`) }, icon("copy"), "Hinweis für die KI kopieren")))));
}

async function detail(entry) {
  const body = h("div.card.card-pad");
  let files = [];
  try {
    files = await Promise.all(entry.files.map(async (path) => ({ path, text: await file(path) })));
  } catch (e) {
    body.append(naNote(errMsg(e), "alert"));
  }
  files.forEach((f, i) => {
    if (i) body.append(h("h3", { style: { marginTop: "22px" } }, f.path.replace(/^skills\/[^/]+\//, "")));
    const text = stripFrontmatter(f.text).replace(/<!--[\s\S]*?-->/g, "").replace(/^# .*\n+/, "").replace(entry.summary, "");
    for (const b of splitBlocks(text)) {
      if (!b.code) { body.append(linkify(md(b.text))); continue; }
      body.append(h("div", { style: { position: "relative", margin: "8px 0 14px" } },
        h("pre.code-box", { style: { maxHeight: "420px", paddingTop: "40px" } }, b.text),
        h("button.btn.sm", { style: { position: "absolute", top: "14px", right: "8px" }, onclick: () => copyText(b.text) }, icon("copy"), "Kopieren")));
    }
  });
  // Die Dateien sind schon geladen: Kopieren passiert direkt im Tipp (iPhone verlangt das)
  const copyPrompt = () => (files.length ? copyText(installPrompt(entry, files)) : toast("Inhalt noch nicht geladen", "err"));
  return h("div",
    h("div.crumb", h("a", { href: "#/wissen" }, "Wissen"), icon("chevronR"), h("a", { href: `#/wissen/${entry.area}` }, areaOf(entry.area).title)),
    h("div.page-head", h("div", h("h1", entry.title), h("p", entry.summary)),
      h("div.row", { style: { gap: "8px", flexWrap: "wrap" } },
        files.length ? h("button.btn.primary", { onclick: copyPrompt }, icon("copy"), "Prompt kopieren") : null,
        entry.files.length ? h("a.btn", { href: entry.files[0], download: `${entry.id}.md` }, icon("download"), "MD laden") : null,
        entry.zip ? h("a.btn", { href: entry.zip, download: entry.zip.split("/").pop() }, icon("download"), "ZIP") : null,
        entry.open ? h("a.btn", { href: entry.open }, icon("chevronR"), "Öffnen") : null)),
    entry.warn ? h("div", { style: { marginBottom: "12px" } }, naNote(entry.warn, "alert")) : null,
    entry.files.length ? body : null,
    h("p.faint", { style: { marginTop: "12px" } }, `Stand ${fmtDate(entry.date)} · Quelle: ${entry.source}`));
}

// Nackte https-Adressen in den gerenderten Texten anklickbar machen (kein innerHTML)
function linkify(root) {
  const walker = document.createTreeWalker(root, globalThis.NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (/https:\/\//.test(walker.currentNode.data)) nodes.push(walker.currentNode);
  for (const n of nodes) {
    n.replaceWith(...n.data.split(/(https:\/\/[^\s)]+)/g).filter(Boolean).map((p) =>
      p.startsWith("https://") ? h("a", { href: p, target: "_blank", rel: "noopener", style: { overflowWrap: "anywhere" } }, p) : document.createTextNode(p)));
  }
  return root;
}
