// Antwort aus dem Chat in ein Projekt speichern: erst Vorschau, dann speichern, danach zurücknehmbar.
import { sb, q, projects } from "../api.js";
import { h, icon, modal, toast, toastErr, errMsg } from "../ui.js";

export async function saveToProject({ text, admin, focus = null, onSaved }) {
  let list = [];
  try {
    list = admin ? (await projects(true)).filter((p) => p.status !== "archived")
      : await q(sb.from("nx_projects").select("id,name").order("updated_at", { ascending: false }).limit(100));
  } catch (e) { return toastErr(e); }
  if (!list.length) return toast("Lege zuerst ein Projekt an.", "info");
  const pick = h("select.input", { "aria-label": "Projekt" }, list.map((p) => h("option", { value: p.id, selected: focus?.type === "project" && focus.id === p.id }, p.name)));
  const title = h("input.input", { "aria-label": "Titel", maxlength: 80, value: String(text).replace(/[#*_`>\n]+/g, " ").trim().slice(0, 60) });
  const body = h("textarea.input", { rows: 10, "aria-label": "Inhalt", maxlength: 20000 }, String(text).slice(0, 20000));
  const ok = h("button.btn.primary", { type: "button", onclick: async () => {
    ok.disabled = true;
    try {
      const name = title.value.trim() || "Notiz aus dem Chat", pid = pick.value, pname = pick.selectedOptions[0].textContent;
      let undo;
      if (admin) {
        const row = await q(sb.from("cc_modules").insert({ project_id: pid, module_type: "notes", name, config: { text: body.value } }).select("id").single());
        undo = () => q(sb.from("cc_modules").delete().eq("id", row.id));
      } else {
        const p = await q(sb.from("nx_projects").select("metadata").eq("id", pid).single());
        const widget = { type: "markdown", title: name, content: body.value, chat: Date.now() };
        await q(sb.from("nx_projects").update({ metadata: { ...(p.metadata || {}), widgets: [...(p.metadata?.widgets || []), widget] } }).eq("id", pid));
        undo = async () => {
          const now = await q(sb.from("nx_projects").select("metadata").eq("id", pid).single());
          await q(sb.from("nx_projects").update({ metadata: { ...now.metadata, widgets: (now.metadata?.widgets || []).filter((w) => w.chat !== widget.chat) } }).eq("id", pid));
        };
      }
      m.close(); toast(`In „${pname}“ gespeichert`);
      onSaved?.({ project: pname, href: `#/${admin ? "projects" : "p"}/${pid}`, undo });
    } catch (e) { ok.disabled = false; toast(/23505|duplicate/i.test(errMsg(e)) ? "Eine Notiz mit diesem Titel gibt es dort schon." : errMsg(e), "err"); }
  } }, icon("check"), "Speichern");
  const m = modal("In Projekt speichern", h("div.stack", pick, title, body), { wide: true, foot: [ok] });
}
