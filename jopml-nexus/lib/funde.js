// „Ich suche X“ – Funde aus den Videos (catalog/funde.json) und eigene Skills durchsuchen. Reine Logik (tests/funde.test.mjs).
export const KINDS = { skill: "Skill", plugin: "Plugin", connector: "Connector", app: "App" };
export const VERDICTS = { nimm: "Lohnt sich", bedarf: "Bei Bedarf", da: "Schon da", nein: "Nicht nötig" };
const RANK = { nimm: 0, da: 1, bedarf: 2, nein: 3 };

const norm = (t) => String(t || "").toLowerCase().normalize("NFC");
const STOP = new Set("ich suche such brauche will möchte hätte gerne etwas was für fuer ein eine einen einem der die das den und oder mit zum zur zu von im in am an gibt es haben unsere welche welches tool tools werkzeug werkzeuge mehr".split(" "));
const KIND_WORDS = { skill: "skill", skills: "skill", plugin: "plugin", plugins: "plugin", connector: "connector", connectoren: "connector", app: "app", apps: "app" };
// Mehrzahl und Beugung grob abschneiden, damit „Videos“ auch „Video“ findet
const stem = (w) => (w.length > 4 ? w.replace(/(en|er|es|n|s|e)$/, "") : w);

/** Suchtext in Suchwörter und gewünschte Art zerlegen („ich suche Plugins für Videos“ → Art plugin, Wort video). */
export function parseQuery(q) {
  const words = [];
  let kind = "";
  for (const w of norm(q).split(/[^a-z0-9äöüß.+-]+/).filter(Boolean)) {
    if (KIND_WORDS[w]) kind = KIND_WORDS[w];
    else if (!STOP.has(w)) words.push(stem(w));
  }
  return { words, kind };
}

/** Eigene Skills wie Funde darstellen; das Thema kommt aus dem ersten Themen-Paket, das den Skill enthält. */
export function ownSkills(skills, data) {
  return skills.map((s) => {
    const bundle = data.bundles.find((b) => b.id !== "jopml" && b.skills.includes(s.id));
    return { id: s.id, name: s.title, kind: "skill", topic: s.topic || bundle?.id.replace(/^master-/, "") || "", verdict: "da", cost: "gratis",
      desc: s.description, own: true, master: !!s.master, tags: (s.triggers || []).join(" ") };
  });
}

/** Unsere Themen-Pakete als Plugin-Einträge, damit die Suche nach „Plugin“ sie findet. */
export function ownPlugins(data) {
  return data.topics.map((t) => {
    const b = data.bundles.find((x) => x.id === t.master);
    return { id: `plugin-${b.id}`, name: `Paket ${t.title}`, kind: "plugin", topic: t.id, verdict: "da", cost: "gratis", own: true, master: true, plugin: true,
      desc: b.description, tags: [...b.skills, ...b.deps].join(" "), install: `/plugin marketplace add jrn1401/jopml-nexus\n/plugin install ${b.id}@jopml` };
  });
}

/** In welchem Master-Paket steckt ein Eintrag? inPlugin = wird mitinstalliert, sonst im Sammel-Skill des Themas genannt. */
export function packOf(item, data) {
  if (item.own && item.plugin) return null; // ist selbst ein Paket
  const bundle = data.bundles.find((b) => b.id !== "jopml" && (item.own ? b.skills.includes(item.id) : b.deps.includes(item.plugin)));
  if (bundle) return { id: bundle.id, inPlugin: true };
  const master = data.topics.find((t) => t.id === item.topic)?.master;
  return !item.own && master && (item.verdict === "nimm" || item.verdict === "bedarf") ? { id: master, inPlugin: false } : null;
}

/** Filtern und sortieren. Jedes Suchwort muss vorkommen; Treffer im Namen und Empfohlenes stehen oben. */
export function findItems(data, items, { q = "", topic = "", kind = "", free = false, good = false } = {}) {
  const parsed = parseQuery(q);
  const wanted = kind || parsed.kind;
  const titles = Object.fromEntries(data.topics.map((t) => [t.id, t.title]));
  const hits = [];
  for (const x of items) {
    if (topic && x.topic !== topic) continue;
    if (wanted && x.kind !== wanted) continue;
    if (free && x.cost !== "gratis") continue;
    if (good && x.verdict !== "nimm" && x.verdict !== "da") continue;
    const name = norm(x.name);
    const all = norm([x.name, x.id, x.desc, x.note, x.tags, titles[x.topic], KINDS[x.kind]].join(" "));
    if (!parsed.words.every((w) => all.includes(w))) continue;
    hits.push([parsed.words.filter((w) => name.includes(w)).length, x]);
  }
  return hits.sort((a, b) => b[0] - a[0] || (b[1].master === true) - (a[1].master === true) || RANK[a[1].verdict] - RANK[b[1].verdict] || a[1].name.localeCompare(b[1].name, "de")).map((h) => h[1]);
}
