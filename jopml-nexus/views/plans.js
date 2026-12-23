// #/tarife – Tarife & Limits (nur Admin): Tarife anlegen (Basis, Unterstützer, Pro …), Grenzen festlegen
// (-1 = unbegrenzt), Nutzern per E-Mail einen Tarif geben, optional befristet. Bezahlung ist (noch) nicht eingebaut:
// Ein späteres Abo oder eine Spende setzt nur den Tarif. Dazu „Mein Tarif“ für alle Nutzer (myPlanCard).
import { rpc } from "../lib/api.js";
import { aboBox } from "../lib/billing.js";
import { h, icon, clear, fmtNum, fmtBytes, fmtDate, formModal, confirmDialog, toast, toastErr, meter, naNote } from "../lib/ui.js";

export const LIMITS = [
  ["tasks", "Aufgaben"], ["events", "Events"], ["event_items", "Einträge in Events"], ["sites", "Websites"],
  ["drawings", "Zeichnungen"], ["ki_links", "KI-Links"], ["vault_mb", "Vault-Speicher (MB)"], ["writes_per_min", "Neue Einträge pro Minute (Flutschutz)"], ["ai_requests", "KI-Anfragen pro Tag"],
  ["school", "Schulthemen"], ["files", "Dateien"], ["storage_mb", "Server-Speicher (MB)"], ["links", "Kurzlinks"],
  ["shares", "Aktive Freigaben"], ["netz_min", "KI-Netz-Zeit (Minuten pro Monat)"], ["pc_transfer_mb", "PC-Übertragung (MB pro Monat)"],
];
const show = (v) => (v === undefined || v === null ? "Standard" : Number(v) < 0 ? "unbegrenzt" : fmtNum(v));

// Was „Mein Tarif“ zeigt: [Schlüssel, Name, Einheit]
const SHOWN = [
  ["ai_requests", "KI-Anfragen heute"], ["storage_mb", "Dateien auf dem Nexus-Server", "MB"], ["vault_mb", "Creator Vault", "MB"],
  ["sites", "Websites"], ["shares", "Aktive Freigaben"], ["netz_min", "KI-Netz diesen Monat", "Min."],
];
const MORE = [["tasks", "Aufgaben"], ["events", "Events"], ["event_items", "Event-Einträge"], ["drawings", "Zeichnungen"]];
const COMPARE = [["ai_requests", "KI pro Tag"], ["storage_mb", "Server MB"], ["vault_mb", "Vault MB"], ["sites", "Websites"], ["shares", "Freigaben"], ["netz_min", "KI-Netz Min."]];
const mb = (bytes) => Math.round((Number(bytes || 0) / 1048576) * 10) / 10;

function bar(label, used, lim, unit = "") {
  const u = unit ? ` ${unit}` : "", full = lim >= 0 && used >= lim;
  return h("div",
    h("div.row", { style: { justifyContent: "space-between", fontSize: "13px", gap: "8px" } }, h("span", label),
      h("span.faint", lim < 0 ? `${fmtNum(used)}${u} · unbegrenzt` : `${fmtNum(used)} von ${fmtNum(lim)}${u}`)),
    lim >= 0 ? meter(lim ? (used / lim) * 100 : 100) : null,
    full ? h("div.faint", { style: { fontSize: "12px" } }, "Grenze erreicht. Vorhandenes bleibt und ist lesbar, nur Neues geht gerade nicht.") : null);
}

// Wo die eigenen Sachen liegen
function places(p) {
  if (!p.used.storage_bytes && p.used.files === undefined) return null;
  const row = (ic, title, sub, href) => h(href ? "a.list-item" : "div.list-item", href ? { href } : {}, icon(ic),
    h("div.li-main", h("div.li-title", title), h("div.li-sub", { style: { whiteSpace: "normal" } }, sub)), href ? icon("chevronR", "faint") : null);
  return h("section.card", h("div.card-head", h("h3", "Wo liegt was")), h("div.card-body", h("div.list",
    row("server", "Dein PC (Meine Cloud)", p.pc?.files ? `${fmtNum(p.pc.files)} Dateien, ${fmtBytes(p.pc.bytes)} – zählt nicht zum Server-Speicher` : "Noch nichts. Verbinde deinen PC, dann liegen neue Dateien dort.", "#/cloud"),
    row("file", "Nexus-Server: Dateien", `${fmtNum(p.used.files || 0)} Dateien, ${fmtBytes(p.used.storage_bytes || 0)}`, "#/dateien"),
    p.vault ? row("lock", "Creator Vault", p.vault.mode === "pc" ? "Auf deinem PC gespeichert" : "Auf dem Nexus-Server, Speicherort auf „mein PC“ umstellbar") : null,
    row("sparkles", "Chat-Verlauf", "Nur auf diesem Gerät, im Browser"),
    row("layers", "Projekte, Aufgaben, Websites, Zeichnungen", "Auf dem Nexus-Server"))));
}

function compare(p) {
  if (p.plans.length < 2) return null;
  const rows = COMPARE.filter(([k]) => p.plans.some((x) => x.limits[k] !== undefined));
  const cell = { padding: "8px 6px", fontSize: "12.5px" };
  return h("section.card", h("div.card-head", h("h3", "Tarife im Vergleich"), h("span.tag", "Abos kommen noch")),
    h("div.card-body", h("div.table-wrap", h("table.table",
      h("thead", h("tr", h("th", { style: cell }, ""), p.plans.map((x) => h("th.num", { style: { ...cell, textTransform: "none", letterSpacing: 0, fontWeight: x.key === p.plan.key ? 700 : 500 } }, x.name)))),
      h("tbody", rows.map(([k, t]) => h("tr", h("td", { style: cell }, t), p.plans.map((x) => h("td.num", { style: cell }, show(x.limits[k])))))))),
      h("p.faint", { style: { fontSize: "12px", margin: "8px 0 0" } }, "Fett: dein Tarif. Preise stehen noch nicht fest.")));
}

// Für Nutzer: aktueller Tarif mit Verbrauch, Speicherorten und Vergleich. Kein Kaufknopf, solange aboLive aus ist.
export async function myPlanCard() {
  let p;
  try { p = await rpc("nx_my_plan"); } catch { return null; }
  const vault = p.vault ? { used: mb(p.vault.bytes), lim: p.vault.limit_bytes < 0 ? -1 : mb(p.vault.limit_bytes) } : null;
  const item = ([k, t, unit]) => {
    if (k === "vault_mb") return vault ? bar(t, vault.used, vault.lim, unit) : null;
    const lim = p.admin ? -1 : p.limits[k];
    return lim === undefined || p.used[k] === undefined ? null : bar(t, Number(p.used[k]), Number(lim), unit);
  };
  return h("div.stack",
    h("section.card", h("div.card-head", h("h3", p.plan.name), h("span.sub", p.admin ? "Admin: ohne Grenzen" : p.until ? `bis ${fmtDate(p.until)}` : "dein Tarif")),
      h("div.card-body.stack",
        p.plan.description ? h("p", { style: { margin: 0, fontSize: "13.5px" } }, p.plan.description) : null,
        p.factor > 1 ? h("span.tag", { style: { alignSelf: "start" } }, "Aktion: doppelte Grenzen") : null,
        SHOWN.map(item),
        h("details", h("summary", { style: { cursor: "pointer", fontSize: "13px" } }, "Weitere Grenzen"), h("div.stack", { style: { marginTop: "8px" } }, MORE.map(item))),
        await aboBox(p))),
    places(p), compare(p));
}

// Eingegangene Widerrufe und Kündigungen (nur sichtbar, wenn es welche gibt)
async function declarationsCard(reload) {
  let list = [];
  try { list = (await rpc("nx_admin_declarations")) || []; } catch { return null; }
  if (!list.length) return null;
  return h("section.card", { style: { marginBottom: "16px" } }, h("div.card-head", h("h3", "Widerrufe & Kündigungen"), h("span.sub", `${list.filter((d) => !d.done_at).length} offen`)),
    h("div.card-body", h("div.list", list.map((d) => h("div.list-item",
      h("div.li-main", h("div.li-title", `${d.kind === "widerruf" ? "Widerruf" : "Kündigung"} · ${d.data.name} · ${d.data.email}`),
        h("div.li-sub", { style: { whiteSpace: "normal" } }, `${fmtDate(d.created_at)} · ${d.data.contract}${d.user_id ? "" : " · ohne Anmeldung – in Stripe prüfen"}`)),
      d.done_at ? h("span.tag", "erledigt") : h("button.btn.sm", { onclick: async () => { try { await rpc("nx_admin_declarations", { p_done: d.id }); reload(); } catch (e) { toastErr(e); } } }, "Erledigt"))))));
}

export default async function plansView() {
  const root = h("div");
  async function load() {
    let d;
    try { d = await rpc("nx_admin_plans"); }
    catch (e) { return clear(root, head(), naNote(`Tarife sind noch nicht freigeschaltet (${e.message}).`, "alert")); }
    const names = Object.fromEntries(d.plans.map((p) => [p.key, p.name]));
    clear(root, head(),
      h("div.grid.g-3", { style: { alignItems: "start", marginBottom: "16px" } }, d.plans.map((p) => h("section.card",
        h("div.card-head", h("h3", p.name), h("span.sub", [p.is_default ? "Standard" : null, p.public ? null : "versteckt", `${p.users} Nutzer`].filter(Boolean).join(" · "))),
        h("div.card-body.stack",
          p.price_note ? h("span.tag", { style: { alignSelf: "start" } }, p.price_note) : null,
          p.description ? h("p", { style: { margin: 0, fontSize: "13px" } }, p.description) : null,
          h("div.list", LIMITS.map(([k, t]) => h("div.list-item", { style: { padding: "4px 0" } }, h("div.li-main", h("div.li-sub", t)), h("strong", show(p.limits[k]))))),
          h("div.row", h("button.btn.sm", { onclick: () => edit(p) }, icon("edit"), "Bearbeiten"),
            p.is_default ? null : h("button.btn.sm.ghost", { onclick: async () => {
              if (!(await confirmDialog("Tarif löschen?", `„${p.name}“ wird entfernt.`, { ok: "Löschen" }))) return;
              try { await rpc("nx_admin_plan_delete", { p_key: p.key }); toast("Gelöscht"); load(); } catch (e) { toastErr(e); }
            } }, "Löschen")))))),
      await declarationsCard(load),
      h("section.card", h("div.card-head", h("h3", "Nutzer mit eigenem Tarif"), h("button.btn.sm.primary", { onclick: () => assign(d.plans) }, icon("plus"), "Tarif vergeben")),
        h("div.card-body", d.assignments.length ? h("div.list", d.assignments.map((a) => h("div.list-item",
          h("div.li-main", h("div.li-title", a.email || a.user_id), h("div.li-sub", `${names[a.plan_key] || a.plan_key}${a.until ? ` · bis ${fmtDate(a.until)}` : " · unbefristet"}${a.note ? ` · ${a.note}` : ""}`)),
          h("button.btn.sm.ghost", { onclick: async () => {
            try { await rpc("nx_admin_plan_assign", { p_user: a.user_id, p_plan: null }); toast("Zurück auf Standard"); load(); } catch (e) { toastErr(e); }
          } }, "Auf Standard")))) : h("p.faint", { style: { margin: 0 } }, "Alle Nutzer haben den Standard-Tarif."))));
  }
  function edit(p) {
    formModal(p ? `Tarif „${p.name}“` : "Neuer Tarif", [
      { name: "key", label: "Kürzel (a-z, 0-9, -)", value: p?.key || "", required: true, half: true, max: 31 },
      { name: "name", label: "Name", value: p?.name || "", required: true, half: true, max: 40 },
      { name: "price_note", label: "Preis-Hinweis (z. B. kostenlos, Spende, 3 €/Monat)", value: p?.price_note || "", max: 80 },
      { name: "description", label: "Beschreibung", type: "textarea", rows: 2, value: p?.description || "", max: 500, ai: false },
      ...LIMITS.map(([k, t]) => ({ name: "l_" + k, label: `${t} (leer = Standard, -1 = unbegrenzt)`, type: "number", value: p?.limits?.[k] ?? "", half: true, step: 1, min: -1 })),
      { name: "is_default", label: "Standard-Tarif für alle", type: "checkbox", value: !!p?.is_default },
      { name: "public", label: "Für Nutzer sichtbar", type: "checkbox", value: p ? p.public : true },
    ], async (v) => {
      const limits = {};
      for (const [k] of LIMITS) if (v["l_" + k] !== "") limits[k] = Number(v["l_" + k]);
      await rpc("nx_admin_plan_save", { p: { key: v.key, name: v.name, price_note: v.price_note, description: v.description, limits, is_default: v.is_default, public: v.public, sort: p?.sort ?? 9 } });
      toast("Gespeichert"); load();
    }, { wide: true });
  }
  function assign(plans) {
    formModal("Tarif vergeben", [
      { name: "user", label: "E-Mail des Nutzers", required: true, max: 200 },
      { name: "plan", label: "Tarif", type: "select", options: plans.map((p) => [p.key, p.name]), value: plans.find((p) => !p.is_default)?.key },
      { name: "until", label: "Gültig bis (leer = unbefristet)", type: "date" },
      { name: "note", label: "Notiz (z. B. Spende 12/2026)", max: 200 },
    ], async (v) => {
      await rpc("nx_admin_plan_assign", { p_user: v.user, p_plan: v.plan, p_until: v.until ? new Date(v.until + "T23:59:59").toISOString() : null, p_note: v.note });
      toast("Tarif vergeben"); load();
    });
  }
  const head = () => h("div.page-head",
    h("div", h("h1", "Tarife & Limits"), h("p", "Alle Funktionen für alle, du legst nur die Grenzen fest")),
    h("div.actions", h("button.btn.primary", { onclick: () => edit(null) }, icon("plus"), "Neuer Tarif")));
  await load();
  return root;
}
