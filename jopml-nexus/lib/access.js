// Zugänge: eigene Sperren und Aktionen anzeigen, Codes einlösen, Konto-Code-Anmeldung, Glocke für Nachrichten (U10).
// Fehlt die Datenbank-Änderung nx_access.sql noch, bleibt alles unsichtbar bzw. erklärt das – nichts bricht.
import { sb, rpc, q, local } from "./api.js";
import { h, icon, modal, toast, fmtDate, fmtAgo, errMsg, empty } from "./ui.js";

export const FEATURE_NAMES = [["chat", "KI-Chat"], ["creator_suite", "Creator Suite"], ["ki_netz", "KI-Netz"], ["cloud", "Cloud & Dateien"], ["sites", "Websites"], ["share", "Teilen"], ["automation", "Automatisierungen"]];
const PENDING = "nx:code";

export async function loadAccess() {
  try { return await rpc("nx_access_me"); } catch { return null; }
}

// Hinweis oben: was gesperrt ist (mit Grund und Einspruch) und laufende Aktionen
export function accessBanner(state) {
  if (!state) return null;
  const rows = Object.values(state.blocked || {}).map((b) => h("div.banner.bad", { style: { margin: "0 0 12px" } }, icon("lock"),
    h("div", { style: { flex: 1 } }, h("strong", `${b.name} ist für dein Konto gesperrt`), b.until ? ` bis ${fmtDate(b.until)}` : "", b.reason ? `. Grund: ${b.reason}` : ""),
    h("button.btn.sm", { onclick: () => appeal(b.name) }, "Einspruch an Support")));
  if (state.boost_until) rows.push(h("div.banner.ok", { style: { margin: "0 0 12px" } }, icon("zap"), h("div", `Doppelte Grenzen bis ${fmtDate(state.boost_until)}`)));
  return rows.length ? h("div", rows) : null;
}
const appeal = (name) => import("./feedback.js").then((m) => m.feedbackDialog({ route: location.hash, message: `Einspruch zur Sperre „${name}“: ` })).catch((e) => toast(errMsg(e), "err"));

// ---------------- Codes ----------------
export const normCode = (s) => String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
export const isAccountCode = (s) => /^NXK[0-9A-Z]{26}$/.test(normCode(s));
export const accountEmail = async (code) => {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normCode(code)));
  return `k-${[...new Uint8Array(d)].slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("")}@konto.nexus.invalid`;
};
export const isCodeAccount = (email) => /@konto\.nexus\.invalid$/.test(email || "");

export async function redeem(code) {
  const r = await rpc("nx_code_redeem", { p_code: code });
  if (!r?.ok) throw new Error(r?.error || "Code konnte nicht eingelöst werden");
  return r.message;
}

// Vor der Anmeldung: Konto-Code meldet direkt an; andere Codes werden gemerkt und nach der Anmeldung eingelöst
export function loginCodeBox() {
  const input = h("input.input.mono", { placeholder: "NX-… oder NXK-…", "aria-label": "Code", autocomplete: "off", maxlength: 60 });
  const note = h("div.login-sub", { role: "status" });
  return h("details.login-fold", h("summary", "Ich habe einen Code"),
    h("form.login-link", { onsubmit: async (e) => {
      e.preventDefault();
      if (isAccountCode(input.value)) {
        const { error } = await sb.auth.signInWithPassword({ email: await accountEmail(input.value), password: normCode(input.value) });
        if (error) return toast(/invalid/i.test(error.message) ? "Dieser Konto-Code ist ungültig." : error.message, "err", 7000);
        return location.reload();
      }
      if (normCode(input.value).length < 20) return toast("Das ist kein gültiger Code", "err");
      local.set(PENDING, input.value.trim());
      note.textContent = "Gemerkt. Melde dich jetzt oben an, dann wird der Code eingelöst.";
    } }, input, h("button.btn", { type: "submit" }, "Weiter")), note);
}

export async function redeemPending(who) {
  const code = local.get(PENDING, null);
  if (!code || who?.anonymous) return;
  local.set(PENDING, null);
  try { toast(await redeem(code), "ok", 8000); } catch (e) { toast(errMsg(e), "err", 8000); }
}

export function codeCard(state) {
  const input = h("input.input.mono", { placeholder: "NX-XXXXX-XXXXX-…", "aria-label": "Code", autocomplete: "off", maxlength: 60, style: { flex: 1 } });
  return h("section.card", h("div.card-head", h("h3", "Code einlösen")), h("div.card-body.stack",
    h("form.row", { style: { gap: "8px" }, onsubmit: async (e) => {
      e.preventDefault();
      if (!input.value.trim()) return;
      try { toast(await redeem(input.value), "ok", 8000); input.value = ""; setTimeout(() => location.reload(), 1500); } catch (er) { toast(errMsg(er), "err", 7000); }
    } }, input, h("button.btn.primary", { type: "submit" }, "Einlösen")),
    state?.discount ? h("p.faint", { style: { margin: 0 } }, `${state.discount} % Rabatt sind für dich vorgemerkt. Er zählt, sobald es Abos gibt.`) : null));
}

// Eigenes Konto aus einem Konto-Code: Google verknüpfen, damit man den Code nicht mehr braucht
export function linkGoogleCard() {
  return h("section.card", h("div.card-head", h("h3", "Konto sichern")), h("div.card-body.stack",
    h("p", { style: { margin: 0, fontSize: "13.5px" } }, "Du bist mit einem Konto-Code angemeldet. Heb den Code gut auf oder verknüpfe dein Google-Konto."),
    h("button.btn", { onclick: async () => {
      const { error } = await sb.auth.linkIdentity({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
      if (error) toast(/manual linking/i.test(error.message) ? "Verknüpfen ist noch nicht freigeschaltet. Dein Code funktioniert weiter." : error.message, "err", 8000);
    } }, icon("link"), "Mit Google verknüpfen")));
}

// ---------------- Glocke ----------------
export function bellButton() {
  const dot = h("span.badge.b-acc.hidden", { style: { position: "absolute", top: "-4px", right: "-4px", fontSize: "10px" } });
  const load = () => q(sb.from("nx_notifications").select("id,title,body,read,link,created_at").order("created_at", { ascending: false }).limit(30)).catch(() => []);
  const count = async () => { const n = (await load()).filter((x) => !x.read).length; dot.textContent = n; dot.classList.toggle("hidden", !n); };
  count();
  return h("button.icon-btn", { title: "Nachrichten", "aria-label": "Nachrichten", style: { position: "relative" }, onclick: async () => {
    const list = await load();
    const dlg = modal("Nachrichten", list.length ? h("div.list", list.map((n) => h("div.list-item", { style: { cursor: n.link?.startsWith("#/") ? "pointer" : "default" }, onclick: () => { if (n.link?.startsWith("#/")) { location.hash = n.link; dlg.close(); } } }, h("div.li-main",
      h("div.li-title", n.title, n.read ? null : h("span.badge.b-acc", { style: { marginLeft: "8px" } }, "neu")),
      n.body ? h("div.li-sub", { style: { whiteSpace: "pre-wrap", userSelect: "text" } }, n.body) : null,
      h("div.li-sub", fmtAgo(n.created_at)))))) : empty("bell", "Keine Nachrichten"));
    const ids = list.filter((n) => !n.read).map((n) => n.id);
    if (ids.length) { await q(sb.from("nx_notifications").update({ read: true }).in("id", ids)).catch(() => {}); dot.classList.add("hidden"); }
  } }, icon("bell"), dot);
}
