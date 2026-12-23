// Abos (vorbereitet, standardmäßig aus – CONFIG.aboLive und ABO.md). Zahlungen laufen nur über Stripe-Seiten.
import { CONFIG } from "../config.js";
import { sb, rpc } from "./api.js";
import { h, icon, fmtDate, formModal, toastErr } from "./ui.js";

async function call(route, body = {}) {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch(`${CONFIG.supabaseUrl}/functions/v1/nx-billing/${route}`, {
    method: "POST", headers: { "Content-Type": "application/json", apikey: CONFIG.supabaseKey, Authorization: `Bearer ${session?.access_token || CONFIG.supabaseKey}` },
    body: JSON.stringify(body), signal: window.AbortSignal.timeout(30_000),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Das hat gerade nicht geklappt.");
  return d;
}
export const declare = (b) => call("declare", b);
const go = (route, body) => call(route, body).then((d) => { location.href = d.url; });

/** Abschnitt unter „Mein Tarif“. */
export async function aboBox(my) {
  if (!CONFIG.aboLive) return h("p.faint", { style: { fontSize: "12.5px", margin: 0 } }, "Abos kommen noch. Alles ist wie bisher kostenlos, es wird nichts abgebucht.");
  let b = {};
  try { b = (await rpc("nx_my_billing")) || {}; } catch { return null; }
  const links = h("p.faint", { style: { fontSize: "12.5px", margin: 0 } }, h("a", { href: "#/kuendigen" }, "Verträge hier kündigen"), " · ", h("a", { href: "#/widerrufen" }, "Vertrag widerrufen"));
  if (["active", "trialing", "past_due", "unpaid"].includes(b.status)) {
    return h("div.stack",
      b.status === "past_due" || b.status === "unpaid" ? h("div.banner", icon("alert"), h("div", "Die letzte Zahlung ist fehlgeschlagen. Bitte prüfe dein Zahlungsmittel.")) : null,
      h("p", { style: { margin: 0, fontSize: "13.5px" } }, b.cancel_at_period_end ? `Gekündigt, läuft bis ${fmtDate(b.period_end)}. Deine Daten bleiben erhalten.` : `Abo läuft, nächste Verlängerung am ${fmtDate(b.period_end)}.`),
      h("div.row", h("button.btn.sm", { onclick: () => go("portal").catch(toastErr) }, "Abo verwalten")), links);
  }
  const offers = my.plans.filter((p) => p.key !== "basis" && p.key !== "unterstuetzer");
  return h("div.stack", h("div.row.wrap", offers.map((p) => h("button.btn.sm.primary", { onclick: () => order(p) }, `${p.name} abonnieren`))), links);
}

// Vor dem Bezahlen: Zustimmung zum sofortigen Beginn; Preis und Laufzeit zeigt die Stripe-Seite
function order(plan) {
  formModal(`${plan.name} abonnieren`, [
    { name: "ok", type: "checkbox", value: false, label: "Ich will, dass die Leistung sofort beginnt. Mir ist bekannt, dass ich bei einem Widerruf den Wert der bis dahin erbrachten Leistung zahlen muss. Ich habe AGB, Datenschutz und Widerrufsbelehrung gelesen." },
  ], async (v) => {
    if (!v.ok) throw new Error("Bitte zuerst zustimmen.");
    await go("checkout", { plan: plan.key, accept_start: true });
  });
}
