// #/erweitern – App-, Skill- und Plugin-Center an einem Ort.
// Quelle: catalog/apps.json, catalog/skills.json, catalog/plugins.json (einheitliches Manifest, geprüft in tests/catalog.test.mjs).
// Aktivieren speichert pro Konto (nx_my_extensions); Plugins bekommen nur die Rechte, die du beim Aktivieren bestätigst.
import { h, icon, toast, toastErr, modal, empty, naNote, debounce, copyText, fmtDate } from "../lib/ui.js";
import { pickSkills, describePermissions } from "../lib/catalog.js";
import * as ext from "../lib/extensions.js";
import { findItems, ownSkills, ownPlugins, packOf, parseQuery, KINDS, VERDICTS } from "../lib/funde.js";

const TABS = [["finden", "Finden", "search"], ["apps", "Apps", "box"], ["skills", "Skills", "sparkles"], ["plugins", "Plugins", "layers"]];
const STATUS = { geplant: ["Geplant", "b-idle"], beta: ["Beta", "b-warn"], stabil: ["Stabil", "b-ok"], veraltet: ["Veraltet", "b-bad"] };
const badge = (s) => { const [t, c] = STATUS[s] || [s, "b-idle"]; return h("span.badge", { class: c }, t); };

export default async function centerView({ args = [], admin = true } = {}) {
  let tab = TABS.some(([k]) => k === args[0]) ? args[0] : "finden";
  const [apps, skills, plugins, funde, mine] = await Promise.all([ext.catalog("apps"), ext.catalog("skills"), ext.catalog("plugins"), ext.catalog("funde"), ext.list().catch(() => [])]);
  const visible = (x) => admin || x.audience !== "admin";
  const on = (kind, id) => mine.find((m) => m.kind === kind && m.item_id === id && m.enabled);
  const body = h("div");

  const refresh = async () => { mine.splice(0, mine.length, ...(await ext.list())); render(); };
  const toggle = async (kind, item, perms) => {
    try {
      if (on(kind, item.id)) { await ext.remove(kind, item.id); toast(`${item.name || item.title} deaktiviert`); }
      else { await ext.save({ kind, item_id: item.id, permissions: perms || [] }); toast(`${item.name || item.title} aktiviert`); }
      await refresh();
    } catch (e) { toastErr(e); }
  };
  // Rechte-Abfrage vor dem Aktivieren: jedes Recht einzeln sichtbar, sensible hervorgehoben.
  const askPermissions = (kind, item) => {
    const perms = describePermissions(item.permissions);
    if (!perms.length) return toggle(kind, item, []);
    const m = modal(`${item.name} aktivieren?`, h("div",
      h("p", "Diese Erweiterung bekommt nur diese Rechte – nichts darüber hinaus:"),
      h("ul", perms.map((p) => h("li", p.sensitive ? h("strong", p.label, " (sensibel)") : p.label))),
      h("p.muted", "Du kannst sie jederzeit wieder deaktivieren; dann erlöschen die Rechte.")), {
      foot: [h("button.btn.ghost", { onclick: () => m.close() }, "Abbrechen"), h("button.btn.primary", { onclick: () => { m.close(); toggle(kind, item, item.permissions); } }, "Erlauben und aktivieren")],
    });
  };

  const card = (kind, item, extra) => {
    const active = !!on(kind, item.id);
    return h("div.list-item", { style: { alignItems: "flex-start" } },
      h("div.li-icon", icon(kind === "app" ? "box" : kind === "plugin" ? "layers" : "sparkles")),
      h("div.li-main",
        h("div.li-title", item.name || item.title, " ", item.status ? badge(item.status) : null, active ? h("span.badge.b-ok", "Aktiv") : null),
        h("div.li-sub", { style: { whiteSpace: "normal" } }, item.description),
        extra || null),
      h("div.row", { style: { gap: "6px", flexWrap: "wrap", justifyContent: "flex-end" } },
        item.open ? h("a.btn.sm", { href: item.open }, icon("chevronR"), "Öffnen") : null,
        h("button.btn.sm", { class: active ? "ghost" : "primary", onclick: () => (active ? toggle(kind, item) : askPermissions(kind, item)) }, active ? "Deaktivieren" : "Aktivieren")));
  };

  const skillCard = (s) => {
    const active = !!on("skill", s.id);
    return h("div.list-item", { style: { alignItems: "flex-start" } },
      h("div.li-icon", icon("sparkles")),
      h("div.li-main",
        h("div.li-title", s.title, " ", h("span.badge.b-idle", s.area), active ? h("span.badge.b-ok", "Gemerkt") : null),
        h("div.li-sub", { style: { whiteSpace: "normal" } }, s.description),
        s.aliases?.length ? h("div.li-sub", `Fasst zusammen: ${s.aliases.join(", ")}`) : null),
      h("div.row", { style: { gap: "6px", flexWrap: "wrap", justifyContent: "flex-end" } },
        h("a.btn.sm", { href: `skills/${s.id}/SKILL.md`, target: "_blank", rel: "noopener" }, icon("book"), "Lesen"),
        h("a.btn.sm", { href: `skills/${s.id}.zip`, download: `${s.id}.zip` }, icon("download"), "ZIP"),
        h("button.btn.sm", { class: active ? "ghost" : "", onclick: () => toggle("skill", { ...s, permissions: [] }) }, active ? "Vergessen" : "Merken")));
  };

  // „Ich suche X“: Funde aus den Videos und eigene Skills, mit Themen, Filtern und Master-Paket je Thema.
  const all = [...ownSkills(skills.skills, funde), ...ownPlugins(funde), ...funde.items];
  const state = { q: "", topic: "", kind: "", free: false, good: false, max: 30 };
  const packName = (id) => skills.skills.find((s) => s.id === id)?.title || id;
  const code = (text) => h("div.row", { style: { gap: "8px", alignItems: "flex-start", flexWrap: "wrap" } },
    h("pre.code-box", { style: { flex: "1 1 220px", margin: 0 } }, text), h("button.btn.sm", { onclick: () => copyText(text) }, icon("copy"), "Kopieren"));
  const link = (href, label) => h("a.btn.sm", { href, target: "_blank", rel: "noopener" }, icon("chevronR"), label);

  const entry = (x) => {
    const pack = packOf(x, funde);
    const body = h("div", { style: { padding: "0 12px 12px" } });
    const fold = h("details.mem", { ontoggle: () => {
      if (!fold.open || body.childElementCount) return;
      body.append(...[
        x.note ? h("p", { style: { margin: "10px 0 0" } }, x.note) : null,
        h("p.faint", { style: { margin: "8px 0" } }, x.own ? "Aus Nexus, gratis." : `Lizenz: ${x.license} · Kosten: ${x.cost}${x.repo_stand ? ` · letzter Stand ${fmtDate(x.repo_stand)}` : ""}${x.archived ? " · nicht mehr gepflegt" : ""} · geprüft ${fmtDate(funde.checked)}`),
        pack ? h("p", { style: { margin: "0 0 8px" } }, pack.inPlugin ? "Wird mit installiert vom Paket " : "Genannt im Sammel-Skill ", h("b", packName(pack.id)), ".") : null,
        x.install && (admin || !x.install.includes("jrn1401/")) ? code(x.install) : null,
        x.own && x.plugin ? null : h("div.row", { style: { gap: "6px", flexWrap: "wrap", marginTop: "8px" } },
          x.own ? link(`skills/${x.id}/SKILL.md`, "Lesen") : null,
          x.own ? h("a.btn.sm", { href: `skills/${x.id}.zip`, download: `${x.id}.zip` }, icon("download"), "ZIP") : null,
          x.url ? link(x.url, "Original") : h("span.faint", "Original nicht gefunden")),
      ].filter(Boolean));
    } },
      h("summary",
        h("div.row", { style: { gap: "8px", flexWrap: "wrap" } }, h("b", x.name), h("span.badge.plain", KINDS[x.kind]),
          x.master ? h("span.badge.b-warn.plain", x.plugin ? "Sammel-Paket" : "Sammel-Skill") : x.own ? h("span.badge.plain", "Von Nexus") : h("span.badge.plain", { class: x.verdict === "nimm" ? "b-ok" : "" }, VERDICTS[x.verdict])),
        h("div.li-sub", { style: { whiteSpace: "normal" } }, x.desc)),
      body);
    return fold;
  };

  const masterCard = (t) => {
    const s = skills.skills.find((x) => x.id === t.master);
    const bundle = funde.bundles.find((b) => b.id === t.master);
    return h("div.card.card-pad", { style: { borderColor: "var(--primary)", marginBottom: "12px" } },
      h("h3", { style: { margin: "0 0 4px" } }, s.title),
      h("p.muted", { style: { margin: "0 0 10px" } }, s.description),
      h("div.row", { style: { gap: "6px", flexWrap: "wrap", marginBottom: "10px" } },
        h("a.btn.sm.primary", { href: `skills/${s.id}.zip`, download: `${s.id}.zip` }, icon("download"), "Sammel-Skill"),
        link(`skills/${s.id}/SKILL.md`, "Lesen")),
      // Das Repo ist privat: den Plugin-Befehl kann nur der Besitzer ausführen.
      admin && h("p.faint", { style: { margin: "0 0 6px" } }, `Als Plugin für Claude Code, alles auf einmal${bundle.deps.length ? `, mit ${bundle.deps.join(", ")}` : ""}:`),
      admin && code(`/plugin marketplace add jrn1401/jopml-nexus\n/plugin install ${bundle.id}@jopml`));
  };

  const finder = () => {
    const out = h("div"), chips = h("div.chips", { style: { margin: "10px 0 12px" } });
    const chip = (label, on, click) => h("button.chip", { class: on ? "on" : "", "aria-pressed": String(on), onclick: () => { click(); state.max = 30; draw(); } }, label);
    const draw = () => {
      const filtering = state.q.trim() || state.topic || state.kind || state.free || state.good;
      chips.replaceChildren(
        ...[["", "Alle Arten"], ...Object.entries(KINDS)].map(([k, label]) => chip(label, state.kind === k, () => { state.kind = k; })),
        chip("Nur gratis", state.free, () => { state.free = !state.free; }),
        chip("Nur empfohlene", state.good, () => { state.good = !state.good; }),
        ...(state.topic ? [chip(`${funde.topics.find((t) => t.id === state.topic).title} ✕`, true, () => { state.topic = ""; })] : []));
      if (!filtering) {
        out.replaceChildren(h("div.card.card-pad", funde.topics.map((t) => h("button.list-item.clickable", { style: { width: "100%", textAlign: "left", background: "none", border: 0, color: "inherit", font: "inherit" }, onclick: () => { state.topic = t.id; state.max = 30; draw(); } },
          h("div.li-main", h("div.li-title", t.title), h("div.li-sub", `${findItems(funde, all, { topic: t.id }).length} Einträge`)), icon("chevronR")))),
          h("p.faint", { style: { marginTop: "12px" } }, `${funde.items.length} Funde aus deinen Videos und Bildern und ${skills.skills.length} eigene Skills. Fremdes ist nur verlinkt und nicht in Nexus eingebaut.`));
        return;
      }
      const found = findItems(funde, all, state);
      const topic = funde.topics.find((t) => t.id === state.topic);
      // Bei einer Beschreibung in ganzen Sätzen zusätzlich die passenden eigenen Skills vorschlagen
      const suggest = !topic && parseQuery(state.q).words.length > 1 ? pickSkills(state.q, skills.skills).filter((p) => p.id !== "jopml-master").slice(0, 3) : [];
      out.replaceChildren(...[
        topic ? masterCard(topic) : null,
        suggest.length ? h("p.muted", "Für diesen Auftrag passen: ", suggest.map((p) => packName(p.id)).join(", ")) : null,
        found.length ? h("div", found.slice(0, state.max).map(entry)) : empty("search", "Nichts gefunden", "Versuch ein anderes Wort oder nimm einen Filter weg."),
        found.length > state.max ? h("button.btn", { style: { marginTop: "10px" }, onclick: () => { state.max += 60; draw(); } }, `Mehr zeigen (${found.length - state.max})`) : null,
      ].filter(Boolean));
    };
    const inp = h("input.input", { type: "search", value: state.q, placeholder: "Ich suche …  z. B. Video, Passwort, Farben", "aria-label": "Skills, Plugins und Apps suchen",
      oninput: debounce((e) => { state.q = e.target.value; state.max = 30; draw(); }, 180) });
    draw();
    return h("div", inp, chips, out);
  };

  function render() {
    let content;
    if (tab === "apps") content = apps.apps.filter(visible).map((a) => card("app", a, a.requires?.length ? h("div.li-sub", `Braucht: ${a.requires.join(", ")}`) : null));
    else if (tab === "plugins") content = plugins.plugins.filter(visible).map((p) => card("plugin", p, h("div.li-sub", `Rechte: ${describePermissions(p.permissions).map((x) => x.label).join(", ") || "keine"}`)));
    else if (tab === "skills") content = [...skills.skills].sort((a, b) => !!b.master - !!a.master).map(skillCard);
    else content = finder();
    body.replaceChildren(...[].concat(content.length === 0 ? empty("box", "Nichts gefunden") : content));
    bar.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.t === tab));
  }
  const bar = h("div.tabs", { role: "tablist" }, TABS.map(([k, label, ic]) => h("button.tab", { "data-t": k, role: "tab", onclick: () => { tab = k; history.replaceState(null, "", `#/erweitern/${k}`); render(); } }, icon(ic), label)));
  render();
  return h("div",
    h("div.page-head", h("div", h("h1", "Erweitern"), h("p", "Apps, Skills und Plugins – einheitlich beschrieben, mit klaren Rechten."))),
    ext.live() ? null : naNote("Deine Auswahl wird vorerst nur in diesem Browser gespeichert (Konto-Speicher folgt nach Freigabe)."),
    bar, body);
}
