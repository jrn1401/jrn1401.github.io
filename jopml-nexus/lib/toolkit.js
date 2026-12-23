// Projekt-Werkzeugkasten, reine Logik ohne Browser (tests/toolkit.test.mjs):
// Stand eines Projekts aus Aufgaben und Vault-Protokoll, Übergabe-Text an eine KI und passende Empfehlungen.
import { ANSWER_FORMAT } from "./aistand.js";

const norm = (t) => String(t || "").toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Projektname als ganzes Wort („Bar“ trifft nicht „Barrierefrei“)
export const mentions = (text, name) => {
  const n = norm(name);
  return n.length > 1 && new RegExp(`(^|[^\\p{L}\\p{N}])${reEsc(n)}($|[^\\p{L}\\p{N}])`, "u").test(norm(text));
};

/** Einträge aus dem Text von nx_ai_stand: „**TT.MM.JJJJ HH:MM · ki**“, dann „Getan:“ und „Offen:“. Neueste zuerst. */
export function parseLog(stand) {
  const out = [];
  let cur = null, key = null;
  for (const line of String(stand || "").replace(/\r/g, "").split("\n")) {
    const head = /^\*\*(\d\d)\.(\d\d)\.(\d{4}) (\d\d:\d\d) · (.+?)\*\*\s*$/.exec(line);
    if (head) {
      const [, d, m, y, time, ai] = head;
      cur = { at: `${y}-${m}-${d}T${time}`, when: `${d}.${m}. ${time}`, ai, done: "", open: "" }; key = null; out.push(cur); continue;
    }
    if (!cur) continue;
    if (/^#{2,4} /.test(line)) { cur = null; continue; }
    const part = /^(Getan|Offen):\s*(.*)$/.exec(line);
    if (part) { key = part[1] === "Getan" ? "done" : "open"; cur[key] = part[2]; }
    else if (key && line.trim()) cur[key] += `\n${line}`;
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

/** Notizen im Vault unter „Projekte > Name“ (nur die Pfade). */
export function projectNotes(stand, name) {
  return [...String(stand || "").matchAll(/^### (Projekte > .+)$/gm)].map((m) => m[1].trim()).filter((p) => norm(p.split(">")[1]) === norm(name));
}

/** Aufgaben + Vault → was ist fertig, was offen, wer war zuletzt dran. */
export function projectState(name, tasks = [], stand = "") {
  const strip = (t) => String(t || "").replace(new RegExp(`^${reEsc(String(name || ""))}:\\s*`, "i"), "");
  const done = tasks.filter((t) => t.done).map((t) => strip(t.title));
  const open = tasks.filter((t) => !t.done).sort((a, b) => String(a.due || "9999").localeCompare(String(b.due || "9999"))).map((t) => strip(t.title));
  const log = parseLog(stand).filter((e) => mentions(`${e.done}\n${e.open}`, name));
  const total = done.length + open.length;
  return { done, open, total, percent: total ? Math.round((done.length / total) * 100) : null, last: log[0] || null, log, notes: projectNotes(stand, name) };
}

const list = (title, items) => (items.length ? `${title}:\n${items.slice(0, 15).map((x) => `- ${x}`).join("\n")}\n` : "");

/** Text, mit dem jede KI genau an diesem Stand weiterarbeitet. connected: die KI hat den Nexus-Link. */
export function handoffText(project, state, { connected = false } = {}) {
  const n = project.name, last = state.last;
  const head = [
    `Arbeite mit mir an meinem Projekt „${n}“ weiter.`,
    project.description ? `Worum es geht: ${String(project.description).slice(0, 800)}` : "",
    list("Schon fertig", state.done), list("Noch offen", state.open),
    last ? `Zuletzt (${last.ai}, ${last.when}):\n${last.done}${last.open ? `\nOffen geblieben: ${last.open}` : ""}` : "",
    state.total || last ? "Mach bei den offenen Punkten weiter. Sag mir zuerst in zwei Sätzen, was du als Nächstes tust." : "Frag mich zuerst, was als Erstes fertig werden soll.",
  ].filter(Boolean).join("\n\n");
  const tail = connected
    ? `Du bist mit meinem Nexus verbunden: Ruf zuerst get_stand auf. Nach jedem fertigen Schritt rufst du log_work auf und beginnst „done“ mit „${n}:“, damit der Stand beim Projekt erscheint.`
    : `${ANSWER_FORMAT}\nBeginne die Zeile GETAN mit „${n}:“.`;
  return `${head}\n\n${tail}`;
}

// ---------- Empfehlungen ----------
// Nur aus dem Bestand unter wissen/ und catalog/. cost = was es kostet, saves = warum es Nutzung spart.
const FREE = "kostenlos in Nexus";
const skill = (id, name, why, saves) => ({ name, why, cost: FREE, saves, href: `#/wissen/skill-${id}` });
export const TOOLS = {
  website: skill("website-bauen", "Skill „Websites und Infoseiten bauen“", "Gibt deiner KI Seitenaufbau, Farben und Titelbild vor.", "Weniger Runden, weil die KI nicht raten muss. Er lädt nur, wenn er gebraucht wird."),
  look: skill("ui-ohne-ki-look", "Skill „UI ohne KI-Look“", "Prüft Oberflächen und Texte auf den typischen KI-Einheitslook.", "Spart Nachbesserungen am Aussehen."),
  recht: { name: "Rechtscheck „Impressum“", why: "Sagt, wann deine Seite eins braucht und was hineingehört.", cost: FREE, saves: "Kurz nachlesen statt die KI lange fragen.", href: "#/wissen/recht-impressum" },
  event: skill("event-management", "Skill „Events planen und rechnen“", "Kalkulation, Break-even, Pflichten und Fristen nach festem Ablauf.", "Du musst den Ablauf nicht jedes Mal neu erklären."),
  code: skill("testen-debuggen", "Skill „Testen und Debuggen“", "Fehler erst nachstellen, dann beheben.", "Verhindert Schleifen aus Versuch und Fehler."),
  t3: { name: "T3 Code", why: "Steuert Claude Code, Codex und andere in einer Oberfläche, auch vom Handy.", cost: "kostenlos (MIT), dein KI-Abo zahlst du wie bisher", saves: "Du wechselst den Anbieter, wenn ein Limit voll ist.", href: "https://github.com/pingdotgg/t3code" },
  context7: { name: "Context7", why: "Gibt der KI aktuelle Doku zu deinen Bibliotheken.", cost: "Open Source (MIT), Preise des Online-Dienstes nicht geprüft", saves: "Weniger falsche Aufrufe, also weniger Nacharbeit.", href: "https://github.com/upstash/context7" },
  app: skill("vibe-master", "Skill „Vibe-Coding Master“", "Kurze Checkliste für Apps, lädt nur die passende Teildatei.", "Kleine Teildateien statt eines langen Regelwerks."),
  schule: skill("schule-sync", "Skill „schule-sync“", "Macht aus deinem Schulordner eine Lernseite und trägt sie bei Schule ein.", "Einmal erzeugt, immer wieder gelesen."),
  sparen: { name: "Weniger Nutzung verbrauchen", why: "Sieben Handgriffe, damit dein Limit länger reicht.", cost: FREE, saves: "Kurze Dauer-Anweisungen, Skills statt langer Texte, neuer Chat je Thema.", href: "#/wissen/sparsam-mit-ki" },
  link: { name: "Deine KI verbinden", why: "Dann liest sie den Stand selbst und trägt ihre Arbeit ein.", cost: "kostenlos in Nexus, je nach KI ist deren Bezahltarif nötig", saves: "Du erklärst das Projekt nicht in jedem Chat neu.", href: "#/ki-link" },
};

const RULES = [
  [/web|seite|site|homepage|landing|netlify/, ["website", "look", "recht"]],
  [/event|party|rave|konzert|ticket|veranstalt/, ["event", "website", "recht"]],
  [/repo|software|app|code|programm|bot|skript|jopml|spiel|roblox|game/, ["code", "t3", "context7", "app"]],
  [/schul|lern|klausur|referat/, ["schule"]],
];

/** Höchstens drei passende Vorschläge. Die Art des Projekts zählt vor Wörtern in der Beschreibung. */
export function recommend(project, { hasLog = false } = {}) {
  const kind = norm(`${project.kind || project.category || ""} ${(project.tags || []).join(" ")}`);
  const text = norm(`${project.name || ""} ${project.description || ""}`);
  const ids = [];
  for (const hay of [kind, text]) for (const [re, add] of RULES) if (re.test(hay)) ids.push(...add);
  const picked = [...new Set(ids)].slice(0, hasLog ? 3 : 2);
  if (!hasLog) picked.push("link");
  if (picked.length < 2) picked.push("sparen");
  return picked.map((id) => TOOLS[id]);
}
