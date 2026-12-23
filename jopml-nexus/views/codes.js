// #/codes – Codes & Aktionen (nur Admin): Codes erzeugen (Tarif, Funktion, doppeltes Limit, Rabatt, Konto),
// sehen wie oft sie benutzt wurden, abschalten, und „doppeltes Limit für alle“. Codes werden nur einmal angezeigt.
import { rpc, api } from "../lib/api.js";
import { h, icon, clear, modal, formModal, toast, toastErr, fmtDate, copyText, empty, naNote } from "../lib/ui.js";

const ARTS = { plan: "Tarif", feature: "Funktion", boost: "Doppeltes Limit", discount: "Rabatt", account: "Konto" };
const FEATS = [["events", "Modul Events"], ["ki_netz", "KI-Netz"]];
const describe = (c) => c.art === "plan" ? `Tarif ${c.wert.plan} für ${c.wert.days} Tage` : c.art === "feature" ? (FEATS.find(([k]) => k === c.wert.feature)?.[1] || c.wert.feature)
  : c.art === "boost" ? `Doppeltes Limit für ${c.wert.days} Tage` : c.art === "discount" ? `${c.wert.percent} % Rabatt (vorgemerkt)` : "Fertiges Konto";

function showCode(code, note) {
  modal("Neuer Code", h("div.stack",
    h("p", { style: { margin: 0 } }, note),
    h("code.mono", { style: { fontSize: "16px", userSelect: "all", wordBreak: "break-all" } }, code),
    h("button.btn.primary", { onclick: () => copyText(code) }, icon("copy"), "Kopieren"),
    h("p.faint", { style: { margin: 0 } }, "Der Code wird nur jetzt angezeigt. Gespeichert ist nur eine Prüfsumme.")));
}

export default async function codesView() {
  const root = h("div");
  const head = () => h("div.page-head", h("div", h("h1", "Codes & Aktionen"), h("p", "Zugänge verschenken, befristen und wieder abschalten")),
    h("div.actions", h("button.btn", { onclick: () => accountForm() }, icon("users"), "Konto-Code"), h("button.btn.primary", { onclick: () => codeForm() }, icon("plus"), "Code erzeugen")));
  let plans = [];
  async function load() {
    let d;
    try { [d, plans] = await Promise.all([rpc("nx_admin_codes"), rpc("nx_admin_plans").then((x) => x.plans).catch(() => [])]); }
    catch (e) { return clear(root, head(), naNote(`Codes brauchen die Datenbank-Datei „admin-zugaenge“ im SQL-Editor (${e.message}).`, "alert")); }
    clear(root, head(),
      h("section.card", { style: { marginBottom: "16px" } }, h("div.card-head", h("h3", "Aktion für alle")),
        h("div.card-body.row.wrap", { style: { gap: "10px", justifyContent: "space-between" } },
          h("div", d.boost_until ? `Doppelte Grenzen laufen bis ${fmtDate(d.boost_until)}.` : "Gerade läuft keine Aktion. Eine Ankündigung dazu schreibst du unter Nutzer."),
          h("div.row.wrap", { style: { gap: "8px" } }, d.boost_until ? h("button.btn.ghost", { onclick: () => boost(null) }, "Beenden") : null,
            h("button.btn", { onclick: () => formModal("Doppeltes Limit für alle", [{ name: "until", label: "Bis einschließlich", type: "date", required: true }],
              (v) => boost(new Date(`${v.until}T23:59:59`).toISOString()), { submit: "Starten" }) }, icon("zap"), "Doppeltes Limit")))),
      h("section.card", h("div.card-head", h("h3", "Codes")), h("div.card-body", d.codes.length ? h("div.list", d.codes.map(row)) : empty("key", "Noch keine Codes"))));
  }
  async function boost(until) { try { await rpc("nx_admin_boost", { p_until: until }); toast(until ? "Aktion läuft" : "Aktion beendet"); load(); } catch (e) { toastErr(e); } }
  function row(c) {
    const over = c.valid_until && new Date(c.valid_until) < new Date();
    return h("div.list-item", h("div.li-main",
      h("div.li-title", c.label || describe(c), " ", h("span.tag", ARTS[c.art])),
      h("div.li-sub", [c.label ? describe(c) : null, `…${c.hint}`, c.art === "account" ? `angelegt ${fmtDate(c.created_at)}` : `${c.uses} von ${c.max_uses} eingelöst`,
        c.valid_until ? `gültig bis ${fmtDate(c.valid_until)}` : null, !c.active ? "abgeschaltet" : over ? "abgelaufen" : null].filter(Boolean).join(" · "))),
      c.art === "account" ? h("a.btn.sm.ghost", { href: "#/users" }, "Unter Nutzer sperren") : h("button.btn.sm.ghost", { onclick: async () => {
        try { await rpc("nx_admin_code_set", { p_id: c.id, p_active: !c.active }); load(); } catch (e) { toastErr(e); }
      } }, c.active ? "Abschalten" : "Einschalten"));
  }
  const planOptions = () => plans.map((p) => [p.key, p.name]);
  function codeForm() {
    formModal("Code erzeugen", [
      { name: "what", label: "Was gibt der Code?", type: "select", options: [...planOptions().map(([k, t]) => [`plan:${k}`, `Tarif ${t}`]), ...FEATS.map(([k, t]) => [`feature:${k}`, t]), ["boost:", "Doppeltes Limit"], ["discount:", "Rabatt in % (vorgemerkt)"]] },
      { name: "days", label: "Tage (Tarif, Limit)", type: "number", value: 30, half: true },
      { name: "percent", label: "Rabatt %", type: "number", value: 10, half: true },
      { name: "max", label: "Wie oft einlösbar?", type: "number", value: 1, half: true },
      { name: "until", label: "Einlösbar bis (leer = immer)", type: "date", half: true },
      { name: "label", label: "Notiz (nur für dich)", max: 80 },
    ], async (v) => {
      const [art, key] = v.what.split(":");
      const wert = art === "plan" ? { plan: key, days: Number(v.days) } : art === "feature" ? { feature: key } : art === "boost" ? { days: Number(v.days) } : { percent: Number(v.percent) };
      const r = await rpc("nx_admin_code_create", { p_art: art, p_wert: wert, p_max: Number(v.max) || 1, p_until: v.until ? new Date(`${v.until}T23:59:59`).toISOString() : null, p_label: v.label });
      await load();
      showCode(r.code, "Die Person gibt ihn unter Einstellungen › Code einlösen ein, oder beim Anmelden unter „Ich habe einen Code“.");
    }, { submit: "Erzeugen" });
  }
  function accountForm() {
    formModal("Fertiges Konto per Code", [
      { name: "name", label: "Name der Person", required: true, max: 60 },
      { name: "plan", label: "Tarif", type: "select", options: [["", "Standard"], ...planOptions()] },
      { name: "days", label: "Tarif für wie viele Tage? (leer = immer)", type: "number" },
      { name: "cloud", label: "Cloud & Dateien sperren", type: "checkbox", value: true },
      { name: "sites", label: "Websites sperren", type: "checkbox", value: true },
      { name: "share", label: "Teilen sperren", type: "checkbox", value: true },
      { name: "ki_netz", label: "KI-Netz sperren", type: "checkbox", value: true },
      { name: "creator_suite", label: "Creator Suite sperren", type: "checkbox", value: true },
      { name: "chat", label: "KI-Chat sperren", type: "checkbox", value: false },
    ], async (v) => {
      const blocked = ["cloud", "sites", "share", "ki_netz", "creator_suite", "chat"].filter((k) => v[k]);
      let r;
      try { r = await api("create", { name: v.name, blocked, plan: v.plan || null, days: Number(v.days) || null }, "nx-konto"); }
      catch (e) { throw /Failed to fetch|not.?found|404/i.test(e.message) ? new Error("Die Server-Funktion nx-konto ist noch nicht eingespielt.") : e; }
      await load();
      showCode(r.code, `Konto für ${v.name}. Die Person wählt beim Anmelden „Ich habe einen Code“.`);
    }, { submit: "Konto anlegen" });
  }
  await load();
  return root;
}
