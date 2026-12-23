// Projekte in Kategorien ordnen (reine Logik, ohne Seite): eigene Kategorien gehen vor,
// sonst sortiert die Art des Projekts. Ein Projekt steht immer in genau einer Kategorie.
export const ARCHIVE = "Archiv";
const LAST = ["Sonstiges", ARCHIVE];

/** items: [{ref, auto, archived}], own: [{id, name, members:[ref]}] → [{key, name, own, items}] */
export function groupItems(items, own = []) {
  const of = new Map();
  for (const g of own) for (const ref of g.members || []) of.set(ref, g.id);
  const groups = new Map(own.map((g) => [g.id, { key: g.id, name: g.name, own: true, items: [] }]));
  const auto = new Map();
  for (const it of items) {
    const g = !it.archived && groups.get(of.get(it.ref));
    if (g) { g.items.push(it); continue; }
    const name = it.archived ? ARCHIVE : it.auto || "Sonstiges";
    if (!auto.has(name)) auto.set(name, { key: `auto:${name}`, name, own: false, items: [] });
    auto.get(name).items.push(it);
  }
  const rank = (g) => (g.name === "Events" ? -1 : LAST.indexOf(g.name) + 1);
  return [...groups.values(), ...[...auto.values()].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, "de"))];
}

const words = (s) => String(s || "").toLowerCase().split(/[^a-z0-9äöüß]+/).filter((w) => w.length > 3);
const HINTS = [
  ["event", /rave|party|event|festival|konzert|feier|geburtstag|abiball/i],
  ["school", /schule|klausur|referat|abitur|\babi\b|hausaufgabe|unterricht/i],
  ["website", /website|webseite|homepage|landingpage|landing page|\.(de|com|app)\b/i],
  ["ai", /\bki\b|chatbot|claude|ollama|\bgpt\b/i],
  ["roblox", /roblox/i],
  ["server", /server|homelab|raspberry/i],
];
/** Vorschlag für die Art eines neuen Projekts aus dem Namen, sonst null. */
export const suggestCategory = (name) => HINTS.find(([, re]) => re.test(String(name || "")))?.[0] || null;

/** Vorschlag für eine eigene Kategorie: Name oder Inhalte der Kategorie teilen ein Wort mit dem neuen Projekt. */
export function suggestGroup(name, own = [], nameOf = () => "") {
  const w = new Set(words(name));
  if (!w.size) return null;
  let best = null, score = 0;
  for (const g of own) {
    const s = 3 * words(g.name).filter((x) => w.has(x)).length + (g.members || []).filter((ref) => words(nameOf(ref)).some((x) => w.has(x))).length;
    if (s > score) { best = g; score = s; }
  }
  return best;
}
