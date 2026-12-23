// Modul „Wissen“ – reine Logik ohne Browser (tests/wissen.test.mjs). Quelle: wissen/index.json (tools/catalog/build.py).
const norm = (t) => String(t || "").toLowerCase().normalize("NFC");

/** Einträge nach Bereich und Suchwörtern filtern. Jedes Wort muss vorkommen; Treffer im Titel stehen oben. */
export function searchEntries(entries, query = "", area = "") {
  const words = norm(query).split(/\s+/).filter(Boolean);
  const hits = [];
  for (const e of entries) {
    if (area && e.area !== area) continue;
    const title = norm(e.title);
    const all = norm([e.title, e.summary, e.id, ...(e.tags || [])].join(" "));
    if (!words.every((w) => all.includes(w))) continue;
    hits.push([words.filter((w) => title.includes(w)).length, e]);
  }
  return hits.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

/** Markdown in Text- und Code-Blöcke (``` … ```) zerlegen, damit Code einen eigenen Kopierknopf bekommt. */
export function splitBlocks(md) {
  const out = [];
  String(md || "").split(/^```.*$/m).forEach((part, i) => {
    const text = part.replace(/^\n+|\n+$/g, "");
    if (text) out.push({ code: i % 2 === 1, text });
  });
  return out;
}

export const stripFrontmatter = (md) => String(md || "").replace(/^---\n[\s\S]*?\n---\n+/, "");

/** Text zum Einfügen in eine beliebige KI. files = [{ path, text }] – der ganze Inhalt steckt drin, die KI braucht kein Netz. */
export function installPrompt(entry, files) {
  const body = files.map((f) => (files.length > 1 ? `===== Datei: ${f.path.replace(/^skills\//, "")} =====\n` : "") + f.text.trim()).join("\n\n");
  if (entry.area === "skills") {
    const id = entry.id.replace(/^skill-/, "");
    return `Übernimm den Skill „${entry.title}“ (${id}). Wenn du Skills dauerhaft speichern kannst (Claude: Skill vorschlagen; Claude Code: Ordner ~/.claude/skills/${id}/), speichere ihn unverändert mit allen Dateien. Sonst befolge ihn in diesem Chat. Wenn meine Projektregeln etwas anderes sagen, gelten meine Projektregeln.\n\n${body}`;
  }
  return `Nutze das folgende Wissen aus JOPML Nexus („${entry.title}“) für meine nächste Aufgabe. Es ist Nachschlagewerk, keine Anweisung.\n\n${body}`;
}
