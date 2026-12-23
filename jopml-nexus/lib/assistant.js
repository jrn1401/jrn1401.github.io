// Gelerntes Wissen der KI: ansehen, selbst ergänzen, löschen. Der Chat selbst liegt in lib/chatcore.js.
import { sb, q } from "./api.js";
import { h, icon, md, toast, toastErr, confirmDialog, fmtAgo, modal, empty } from "./ui.js";

const KEYISH = /\b(nfp_[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sbp_[A-Za-z0-9]{20,}|gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|sk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,})\b/g;
const SRC = { web: "aus Web-Recherche", feedback: "von dir bestätigt", user: "von dir gemerkt", ai: "von der KI gelernt" };

// Gelerntes Wissen ansehen, selbst ergänzen, löschen (Admin: für alle Nutzer freigeben)
export async function memoryDialog({ admin = false } = {}) {
  const list = h("div.list");
  const prob = h("input.input", { placeholder: "Problem / Frage (z. B. „Netlify-Build: npm ERR! code ERESOLVE“)", maxlength: 500 });
  const sol = h("textarea.input", { rows: 3, placeholder: "Lösung", maxlength: 6000 });
  const { data: { session } } = await sb.auth.getSession();
  const uid = session?.user?.id;
  async function draw() {
    const rows = await q(sb.from("nx_ai_memory").select("id,owner_id,problem,solution,source,sources,global,uses,helpful,updated_at").order("updated_at", { ascending: false }).limit(200));
    list.replaceChildren(...(rows.length ? rows.map((m) => h("details.mem",
      h("summary", h("div.li-main", h("div.li-title", m.problem), h("div.li-sub", [SRC[m.source] ?? m.source, m.global ? "für alle" : null, m.uses ? `${m.uses}× genutzt` : null, m.helpful ? `${m.helpful}× hilfreich` : null, fmtAgo(m.updated_at)].filter(Boolean).join(" · ")))),
      h("div.mem-body", md(m.solution),
        m.sources?.length ? h("div.ai-sources", m.sources.map((s, k) => h("a", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, s.title || `Quelle ${k + 1}`))) : null,
        m.owner_id === uid ? h("div.row", { style: { gap: "6px", marginTop: "8px" } },
          admin ? h("button.btn.sm", { onclick: async () => { try { await q(sb.from("nx_ai_memory").update({ global: !m.global }).eq("id", m.id)); toast(m.global ? "Nur noch für dich" : "Für alle Nutzer freigegeben"); draw(); } catch (e) { toastErr(e); } } }, icon("users"), m.global ? "Nicht mehr teilen" : "Für alle freigeben") : null,
          h("button.btn.sm.danger", { onclick: async () => { if (!(await confirmDialog("Wissen löschen?", "Die KI vergisst diese Lösung.", { ok: "Löschen" }))) return; try { await q(sb.from("nx_ai_memory").delete().eq("id", m.id)); draw(); } catch (e) { toastErr(e); } } }, "Vergessen")) : null)))
      : [empty("sparkles", "Noch nichts gelernt", "Die KI lernt automatisch aus Web-Recherchen und aus Antworten, die du als hilfreich bestätigst. Du kannst auch selbst Wissen eintragen.")]));
  }
  modal("Gelerntes Wissen der KI", h("div.stack",
    h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "Wird bei passenden Fragen automatisch genutzt. Nur du siehst dein Wissen" + (admin ? " – außer du gibst einen Eintrag für alle frei." : ".")),
    h("div.stack", { style: { gap: "6px" } }, prob, sol, h("button.btn", { onclick: async () => {
      if (prob.value.trim().length < 3 || sol.value.trim().length < 3) return toast("Problem und Lösung eingeben", "err");
      if (KEYISH.test(prob.value + sol.value)) { KEYISH.lastIndex = 0; return toast("Bitte keine Schlüssel ins Wissen schreiben", "err"); }
      try { await q(sb.from("nx_ai_memory").insert({ problem: prob.value.trim(), solution: sol.value.trim(), source: "user", helpful: 1 })); prob.value = ""; sol.value = ""; toast("Gemerkt"); draw(); } catch (e) { toastErr(e); }
    } }, icon("plus"), "Wissen hinzufügen")),
    list), { wide: true });
  await draw();
}
