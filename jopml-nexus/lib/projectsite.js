// Reiter „Website“ im Projekt: Vorschau, Baukasten (auch über den Chat), als Nexus-Link, als ZIP oder
// ins eigene Netlify/GitHub mit Domain-Anleitung. Die verknüpfte Seite steht in metadata.site_id.
import { sb, q } from "./api.js";
import { h, icon, clear, toast, toastErr, copyText, fmtAgo } from "./ui.js";
import { openChat } from "./chatcore.js";
import { zip } from "./zip.js";

const appBase = () => new URL(".", location.href).href;
const siteUrl = (slug) => new URL(`w.html?s=${encodeURIComponent(slug)}`, appBase()).href;

function downloadZip(site) {
  const a = h("a", { href: URL.createObjectURL(new Blob([zip([{ name: "index.html", text: site.html }])], { type: "application/zip" })), download: `${site.slug}.zip` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("ZIP geladen");
}

const guide = (title, steps, href, label) => h("details.site-guide", h("summary", title),
  h("ol", steps.map((s) => h("li", s))), h("a.btn.sm", { href, target: "_blank", rel: "noopener noreferrer" }, icon("external"), label));

export function siteSection(project, { table = "nx_projects" } = {}) {
  const box = h("section.card.site-tab", h("div.card-body", h("div.skel", { style: { height: "160px" } })));
  async function load() {
    let sites;
    try { sites = await q(sb.from("nx_sites").select("id,slug,title,published,updated_at,html,data").order("updated_at", { ascending: false })); }
    catch (e) { return clear(box, h("div.card-body", h("p.faint", `Websites konnten nicht geladen werden: ${e.message}`))); }
    draw(sites);
  }
  async function link(id) {
    const metadata = { ...(project.metadata || {}), site_id: id || null };
    try { await q(sb.from(table).update({ metadata }).eq("id", project.id)); project.metadata = metadata; await load(); }
    catch (e) { toastErr(e); }
  }
  const build = () => openChat({ prefill: `Baue mir eine Website für mein Projekt „${project.name}“.` });
  function draw(sites) {
    const site = sites.find((s) => s.id === project.metadata?.site_id);
    const external = /^https:\/\//.test(project.url || project.metadata?.url || "") ? project.url || project.metadata.url : null;
    const pick = sites.length ? h("select.input.sm", { "aria-label": "Seite zu diesem Projekt", onchange: (e) => link(e.target.value) },
      h("option", { value: "" }, "Seite auswählen …"), sites.map((s) => h("option", { value: s.id, selected: s.id === site?.id }, `${s.title}${s.published ? "" : " (Entwurf)"}`))) : null;
    const src = site?.published ? siteUrl(site.slug) : site ? null : external;
    clear(box,
      h("div.card-head", h("h3", "Website"), site ? h("span.sub", site.published ? `online · geändert ${fmtAgo(site.updated_at)}` : "Entwurf, noch nicht online") : null),
      h("div.card-body.stack",
        site || external ? null : h("p", { style: { margin: 0 } }, "Noch keine Seite zu diesem Projekt. Sag dem Chat, was du willst, oder wähle eine vorhandene Seite."),
        src ? h("div.site-frame", h("iframe", { src, title: `Vorschau ${site?.title || project.name}`, loading: "lazy", sandbox: "allow-scripts allow-same-origin" }))
          : site ? h("div.site-frame", h("iframe", { srcdoc: site.html, title: `Vorschau ${site.title}`, sandbox: "" })) : null,
        !site && external ? h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "Bleibt die Vorschau leer, erlaubt die Seite kein Einbetten. ", h("a", { href: external, target: "_blank", rel: "noopener noreferrer" }, "Direkt öffnen")) : null,
        h("div.row.wrap", { style: { gap: "8px" } },
          h("button.btn.primary", { onclick: build }, icon("bot"), "Im Chat bauen"),
          h("a.btn", { href: site?.data?.pro ? `bau.html?id=${site.id}` : "#/studio/web" }, icon("edit"), site ? "Bearbeiten" : "Baukasten"),
          site?.published ? h("button.btn", { onclick: () => copyText(siteUrl(site.slug)) }, icon("link"), "Nexus-Link kopieren") : null,
          site ? h("button.btn", { onclick: () => downloadZip(site) }, icon("download"), "ZIP laden") : null,
          pick),
        site && !site.published ? h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "Für den Nexus-Link im Baukasten auf „Online stellen“ tippen.") : null,
        site ? h("div.site-guides",
          h("h4", "Mit eigener Domain"),
          guide("Über dein Netlify-Konto", ["ZIP laden und entpacken.", "Netlify öffnen und den Ordner ins Feld „Drop“ ziehen.", "Unter „Domain management“ deine Domain eintragen und beim Domain-Anbieter die angezeigten DNS-Einträge setzen."], "https://app.netlify.com/drop", "Netlify Drop öffnen"),
          guide("Über dein GitHub-Konto", ["Neues öffentliches Repository anlegen und die index.html aus dem ZIP hochladen.", "Im Repository: Settings › Pages › Branch „main“ wählen.", "Bei „Custom domain“ deine Domain eintragen und beim Anbieter die DNS-Einträge aus der GitHub-Hilfe setzen."], "https://github.com/new", "Repository anlegen")) : null));
  }
  load();
  return box;
}
