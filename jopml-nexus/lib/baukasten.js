// Baukästen: fertige Startpakete (Website, Modul, Übersicht) mit Vorschau. Legt ein Projekt mit Inhalt und ersten
// Aufgaben an; weiterbauen geht auf der Projektseite mit der eigenen KI („Weitermachen mit“).
import { sb, q, rpc, invalidateProjects } from "./api.js";
import { h, icon, clear, modal, toast, toastErr } from "./ui.js";
import { buildSite, slugify, THEMES } from "./sitegen.js";
import { staticWidgets } from "./modules.js";
import { PACKS } from "./packs.js";

const siteData = (name) => ({ ...PACKS.website.fields, title: name });

// Die Vorschau ist genau das, was danach angelegt wird
function preview(id, name, theme) {
  if (id === "website") return h("div.site-frame", h("iframe", { srcdoc: buildSite("project", siteData(name), theme), title: "Vorschau der Website", sandbox: "" }));
  return h("div.bk-widgets", { inert: true }, staticWidgets(PACKS[id].widgets));
}

async function create(id, { name, theme, admin }) {
  const pack = PACKS[id];
  let project;
  if (admin) {
    const r = await rpc("cc_project_upsert", { p: {
      slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`, name, category: pack.category, status: "active", description: pack.about, tags: ["baukasten"], pinned: false,
      modules: [id === "website" ? { name: "Übersicht", module_type: "dashboard", config: { widgets: [{ type: "summary" }, { type: "files" }, { type: "activity" }] } }
        : { name: pack.module, module_type: "dashboard", config: { widgets: pack.widgets } }],
    } });
    project = await q(sb.from("cc_projects").select("id,metadata").eq("id", r.project_id).single());
  } else {
    project = await q(sb.from("nx_projects").insert({ name, kind: pack.kind, description: pack.about, provider: "manual", metadata: { widgets: pack.widgets || [], baukasten: id } }).select("id,metadata").single());
  }
  // Was nach dem Projekt kommt, darf scheitern (z. B. Tarifgrenze), ohne das Projekt zu verlieren
  const missed = [];
  const tasks = pack.tasks.map((t) => (admin ? { title: t, project_id: project.id } : { title: `${name}: ${t}` }));
  await q(sb.from(admin ? "cc_tasks" : "nx_tasks").insert(tasks)).catch((e) => missed.push(`Aufgaben (${e.message})`));
  if (id === "website") {
    try {
      const site = await q(sb.from("nx_sites").insert({ slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`, title: name.slice(0, 120), template: "project",
        data: { fields: siteData(name), theme, invite_code: null }, html: buildSite("project", siteData(name), theme), published: false }).select("id").single());
      await q(sb.from(admin ? "cc_projects" : "nx_projects").update({ metadata: { ...(project.metadata || {}), site_id: site.id } }).eq("id", project.id));
    } catch (e) { missed.push(`Website (${e.message})`); }
  }
  invalidateProjects(); window.dispatchEvent(new Event("cc:nav-refresh"));
  toast(missed.length ? `Projekt angelegt, aber ohne ${missed.join(" und ")}` : "Projekt angelegt", missed.length ? "err" : "ok", missed.length ? 8000 : undefined);
  location.hash = admin ? `#/projects/${project.id}` : `#/p/${project.id}`;
}

export function openBaukasten({ admin = false } = {}) {
  const body = h("div.stack");
  const m = modal("Baukasten", body, { wide: true });
  const pickList = () => clear(body,
    h("p.faint", { style: { margin: 0 } }, "Wähle ein Startpaket. Danach passt du es mit deiner KI an."),
    h("div.bk-grid", Object.entries(PACKS).map(([id, p]) => h("button.bk-pick", { type: "button", onclick: () => detail(id) },
      h("span.bk-thumb", { "aria-hidden": "true", inert: true }, preview(id, p.title, "nacht")),
      h("b", p.label), h("small", p.short)))));
  function detail(id) {
    const pack = PACKS[id];
    let theme = "nacht";
    const view = h("div");
    const name = h("input.input", { value: pack.title, maxlength: 80, "aria-label": "Name des Projekts", oninput: () => id === "website" && draw() });
    const draw = () => clear(view, preview(id, name.value.trim() || pack.title, theme));
    const themes = id === "website" ? h("div.row.wrap", { role: "group", "aria-label": "Farben", style: { gap: "6px" } },
      Object.entries(THEMES).map(([k, t]) => h("button.chip", { type: "button", class: k === theme ? "on" : "", "aria-pressed": k === theme, onclick: (e) => {
        theme = k; themes.querySelectorAll(".chip").forEach((b) => { b.classList.toggle("on", b === e.currentTarget); b.setAttribute("aria-pressed", b === e.currentTarget); }); draw(); } }, t.name))) : null;
    const go = h("button.btn.primary", { onclick: async () => {
      const n = name.value.trim(); if (!n) return name.focus();
      go.disabled = true;
      try { await create(id, { name: n, theme, admin }); m.close(); }
      catch (e) { toastErr(e); go.disabled = false; }
    } }, icon("check"), "So anlegen");
    clear(body, name, themes, view,
      h("p.faint", { style: { margin: 0, fontSize: "13px" } }, `Erste Aufgaben: ${pack.tasks.join(" · ")}`),
      h("div.row", { style: { justifyContent: "space-between", gap: "8px" } }, h("button.btn.ghost", { onclick: pickList }, icon("chevronL"), "Zurück"), go));
    draw();
  }
  pickList();
}
