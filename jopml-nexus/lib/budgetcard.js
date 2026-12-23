// Karte „Monatsgrenze“ auf den Verbrauchsseiten (nx_ai_budget.sql). Fehlt die SQL noch, erscheint nichts.
import { rpc } from "./api.js";
import { h, toast, toastErr } from "./ui.js";

const eur = (n) => Number(n || 0).toLocaleString("de-DE", { style: "currency", currency: "EUR" });

export async function budgetCard() {
  let data;
  try { data = await rpc("nx_my_ai_budget"); } catch { return null; }
  if (!data) return null;
  const box = h("section.card", { style: { marginBottom: "16px" } });
  const draw = (b) => {
    const limit = b.limit_eur === null || b.limit_eur === undefined ? null : Number(b.limit_eur), spent = Number(b.spent_eur) || 0;
    const stopped = limit !== null && spent >= limit, warn = limit !== null && !stopped && spent >= limit * b.warn_pct / 100;
    const inp = h("input.input", { type: "number", min: 0, max: 10000, step: "1", value: limit ?? "", placeholder: "keine", "aria-label": "Monatsgrenze in Euro", style: { width: "8rem" } });
    const pct = h("input.input", { type: "number", min: 1, max: 100, value: b.warn_pct, "aria-label": "Hinweis ab Prozent", style: { width: "6rem" } });
    box.replaceChildren(
      h("div.card-head", h("h3", "Kosten diesen Monat"), h("span.sub", "Geschätzt, nur Anfragen mit deinem eigenen Schlüssel")),
      h("div.card-body.stack",
        h("b", limit === null ? `${eur(spent)} · keine Grenze` : `${eur(spent)} von ${eur(limit)}`),
        limit ? h("progress", { max: limit, value: Math.min(spent, limit), style: { width: "100%" }, "aria-label": "Verbrauchte Grenze" }) : null,
        stopped ? h("div.banner.bad", "Grenze erreicht: Dein Schlüssel wird nicht mehr benutzt. Lokale KI und KI-Netz laufen weiter.") : null,
        warn ? h("div.banner.warn", `Schon über ${b.warn_pct} % deiner Grenze.`) : null,
        h("form.row.wrap", { style: { gap: "8px", alignItems: "flex-end" }, onsubmit: async (e) => {
          e.preventDefault();
          try { draw(await rpc("nx_ai_budget_set", { p_limit: inp.value === "" ? null : Number(inp.value), p_warn: Number(pct.value) || 80 })); toast("Gespeichert"); }
          catch (er) { toastErr(er); }
        } }, h("label", "Grenze in € (leer = keine)", h("br"), inp), h("label", "Hinweis ab %", h("br"), pct), h("button.btn.primary", { type: "submit" }, "Speichern")),
        (b.models || []).length ? h("div.list", b.models.map((m) => h("div.list-item", h("div.li-main", h("div.li-title", m.model), h("div.li-sub", `${m.provider} · ${m.calls} Anfragen · ${eur(m.eur)}`))))) : null,
        h("p.faint", { style: { margin: 0, fontSize: "12.5px" } }, "Nach Listenpreis eher zu hoch gerechnet. Verbindlich ist die Abrechnung deines Anbieters. Kostenlose Schlüssel kosten nichts.")));
  };
  draw(data);
  return box;
}
