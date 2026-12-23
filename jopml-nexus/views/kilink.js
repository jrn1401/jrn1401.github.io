// #/ki-link – Persönlicher KI-Link: Claude, ChatGPT und Gemini arbeiten direkt im eigenen Nexus-Konto
// (Aufgaben, Events planen, Projekte, Websites lesen, Ideen in den Ideen-Vault). Für alle Nutzer, Admin und Gäste mit Konto.
// Technik: Remote-MCP-Server (Edge Function nx-mcp), Token nxm_… im Link, nur als Hash gespeichert, jederzeit widerrufbar.
import { rpc } from "../lib/api.js";
import { h, icon, clear, fmtAgo, fmtDate, formModal, confirmDialog, toast, toastErr, copyText, modal, naNote } from "../lib/ui.js";
import { CONFIG } from "../config.js";
import { CONNECTED_PROMPT, packageText, parseAnswer } from "../lib/aistand.js";
import { findAis, connectPrompt } from "../lib/kiconnect.js";

export const mcpUrl = (token) => `${CONFIG.supabaseUrl}/functions/v1/nx-mcp/${token}`;

const TOOLS_INFO = [
  ["check", "Aufgaben", "lesen, anlegen, abhaken"],
  ["calendar", "Events", "planen, Ablauf, Kosten, Einnahmen, Schichten, Technik"],
  ["folder", "Projekte", "lesen und anlegen"],
  ["globe", "Websites", "lesen und Verbesserungen vorschlagen"],
  ["sparkles", "Creator Vault", "lesen, eintragen, Arbeitsprotokoll für alle KIs"],
  ["folder", "Dateien", "Liste und Textdateien von deinen Geräten lesen"],
];

function showNewLink(token, admin) {
  const url = mcpUrl(token);
  const inp = h("input.input.mono", { value: url, readonly: true, onfocus: (e) => e.target.select(), "aria-label": "Dein KI-Link" });
  modal("Dein KI-Link", h("div",
    naNote("Dieser Link ist ein Schlüssel zu deinem Konto. Er wird nur jetzt angezeigt – kopiere ihn und gib ihn nicht weiter. Verloren? Einfach widerrufen und neu erzeugen.", "lock"),
    h("div.row", { style: { gap: "8px", margin: "12px 0" } }, inp, h("button.btn.primary", { onclick: () => copyText(url) }, icon("copy"), "Kopieren")),
    admin ? h("p.faint", { style: { fontSize: "13px" } }, "Du bist Admin: Die KI arbeitet mit den Daten des Control Centers (Aufgaben, Events, Projekte).") : null,
    h("p.faint", { style: { fontSize: "13px", marginBottom: 0 } }, "Die Schritte und den Prompt je KI findest du oben unter „KI verbinden“.")), { wide: true });
}

const areaStyle = { width: "100%", minHeight: "260px", fontFamily: "var(--mono, monospace)", fontSize: "13px" };

// Ein Tipp: laden und gleich kopieren (ClipboardItem mit Versprechen, geht auch am iPhone). Klappt das nicht: Fenster.
async function quickCopy() {
  const load = rpc("nx_ai_stand").then(packageText);
  try {
    await navigator.clipboard.write([new window.ClipboardItem({ "text/plain": load.then((t) => new window.Blob([t], { type: "text/plain" })) })]);
    toast("Stand kopiert – jetzt in deine KI einfügen");
  } catch { load.then(() => showStand(), toastErr); }
}

// „Stand ansehen“: erst laden, dann kopiert ein zweiter Tipp (iPhone erlaubt die Zwischenablage nur direkt beim Tippen)
async function showStand() {
  let text;
  try { text = packageText(await rpc("nx_ai_stand")); } catch (e) { return toastErr(e); }
  const file = window.File ? new window.File([text], "creator-vault-stand.md", { type: "text/markdown" }) : null;
  const canShare = file && navigator.canShare?.({ files: [file] });
  modal("Stand für deine KI", h("div",
    h("p.faint", { style: { fontSize: "13px", marginTop: 0 } }, "Enthält deine Notizen und Dateinamen. Füge ihn nur in KIs ein, denen du das geben willst."),
    h("textarea.input", { readonly: true, style: areaStyle, "aria-label": "Stand" }, text),
    h("div.row", { style: { gap: "8px", marginTop: "10px", flexWrap: "wrap" } },
      h("button.btn.primary", { onclick: () => copyText(text) }, icon("copy"), "Kopieren"),
      canShare ? h("button.btn", { onclick: () => navigator.share({ files: [file] }).catch(() => {}) }, "Teilen (z. B. Google Drive)") : null,
      h("button.btn.ghost", { onclick: () => {
        const a = h("a", { href: URL.createObjectURL(new Blob([text], { type: "text/markdown" })), download: "creator-vault-stand.md" });
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      } }, "Als Datei speichern"))), { wide: true });
}

export function showImport(preset, onDone) {
  const src = h("select.input", { "aria-label": "Welche KI?" }, ["Gemini", "DeepSeek", "Copilot", "Mistral", "ChatGPT", "Claude", "Grok", "Andere KI"].map((n) => h("option", { value: n, selected: n === preset }, n)));
  const area = h("textarea.input", { style: areaStyle, placeholder: "Antwort der KI hier einfügen (mit dem Block ### NEXUS-EINTRAG)", "aria-label": "Antwort der KI" });
  const preview = h("div.list");
  let entries = [];
  const save = h("button.btn.primary", { disabled: true, onclick: async () => {
    save.disabled = true;
    try { const r = await rpc("nx_ai_import", { p_src: src.value, p_entries: entries }); toast(`${r.entries} Einträge im Vault`); m.close(); onDone?.(); }
    catch (e) { toastErr(e); save.disabled = false; }
  } }, "Ins Vault übernehmen");
  const paste = navigator.clipboard?.readText ? h("button.btn", { onclick: async () => {
    try { area.value = await navigator.clipboard.readText(); area.dispatchEvent(new window.Event("input")); }
    catch { toast("Bitte selbst in das Feld einfügen", "info"); }
  } }, icon("copy"), "Aus der Zwischenablage") : null;
  area.addEventListener("input", () => {
    entries = parseAnswer(area.value).slice(0, 30);
    save.disabled = !entries.length;
    clear(preview, entries.map((e) => h("div.list-item", h("div.li-main",
      h("div.li-title", e.type === "log" ? "Protokoll" : `${e.parent} > ${e.title}`),
      h("div.li-sub", (e.type === "log" ? [e.done, e.open && `Offen: ${e.open}`].filter(Boolean).join(" · ") : e.text).slice(0, 200))))),
      area.value.trim() && !entries.length ? h("p.faint", "Kein „### NEXUS-EINTRAG“-Block gefunden. Schreib der KI „eintragen“.") : null);
  });
  const m = modal("Antwort einfügen", h("div", src, h("div", { style: { height: "8px" } }), area, preview, h("div.row.wrap", { style: { gap: "8px", marginTop: "10px" } }, paste, save)), { wide: true });
}

const offlineCard = () => h("section.card", { style: { marginBottom: "16px" } },
  h("div.card-head", h("h3", "Ohne Verbindung"), h("span.sub", "Gemini · DeepSeek · Copilot · jede KI")),
  h("div.card-body",
    h("ol", { style: { paddingLeft: "20px", lineHeight: 1.6, marginTop: 0 } },
      h("li", "Stand kopieren und in die KI einfügen, darunter deine Frage."),
      h("li", "Am Ende der KI „eintragen“ schreiben."),
      h("li", "Ihre Antwort kopieren und hier einfügen. Du siehst vorher, was gespeichert wird.")),
    h("div.row", { style: { gap: "8px", flexWrap: "wrap" } },
      h("button.btn.primary", { onclick: quickCopy }, icon("copy"), "Stand kopieren"),
      h("button.btn.ghost", { onclick: showStand }, "Ansehen oder teilen"),
      h("button.btn", { onclick: () => showImport() }, icon("plus"), "Antwort einfügen")),
    h("p.faint", { style: { fontSize: "13px", marginBottom: 0 } }, "Ganz ohne Kopieren: einen eigenen Gemini- oder DeepSeek-Schlüssel unter Verbindungen eintragen und im ", h("a", { href: "#/" }, "Nexus-Chat"), " auf demselben Stand weiterarbeiten.")));

// Assistent: KI wählen → Prompt kopieren und einfügen → Nexus prüft von selbst, ob die KI angekommen ist
function wizard(admin, onChange) {
  const box = h("section.card.kw", { style: { marginBottom: "16px" } });
  let ai = null, token = null, since = 0, state = "", timer = 0;
  const step = (n, title, done, ...kids) => h("div.kw-step", { class: done ? "done" : "" },
    h("span.kw-n", done ? icon("check") : String(n)), h("div.kw-body", h("b", title), ...kids));
  const reset = () => { clearInterval(timer); timer = 0; token = null; state = ""; };
  const check = async () => {
    const links = await rpc("nx_mcp_links_list");
    return links.some((l) => !l.revoked_at && l.last_used_at && new Date(l.last_used_at).getTime() >= since && token?.startsWith(l.prefix));
  };
  // Alle 5 Sekunden nachsehen, höchstens 10 Minuten und nur solange die Seite offen ist
  const watch = () => {
    const end = Date.now() + 600_000;
    timer = setInterval(async () => {
      if (!box.isConnected || Date.now() > end) return clearInterval(timer);
      if (await check().catch(() => false)) { clearInterval(timer); state = "ok"; draw(); onChange(); }
    }, 5000);
  };
  const create = async (btn) => {
    btn.disabled = true;
    try { const r = await rpc("nx_mcp_link_create", { p_label: ai.name, p_write: true, p_days: 90 }); token = r.token; since = Date.now() - 5000; state = ""; draw(); onChange(); watch(); }
    catch (e) { toastErr(e); btn.disabled = false; }
  };

  const list = h("div.row.wrap.kw-ais", { style: { gap: "8px" }, role: "group", "aria-label": "KI wählen" });
  const search = h("input.input", { type: "search", placeholder: "KI suchen …", "aria-label": "KI suchen", oninput: () => chips() });
  function chips() {
    const found = findAis(search.value);
    clear(list, found.map((a) => h("button.chip", { type: "button", class: ai?.id === a.id ? "on" : "", "aria-pressed": ai?.id === a.id, onclick: () => { reset(); ai = a; draw(); } }, a.name)),
      found.length ? null : h("span.faint", "Nicht dabei? Nimm „Andere“."));
  }
  const how = { auto: "Richtet sich selbst ein", guide: "Du klickst, die KI erklärt", copy: "Ohne Verbindung: kopieren und einfügen", local: "Deine eigene KI im KI-Netz" };
  const prompt = (text) => [h("textarea.input.mono.kw-prompt", { readonly: true, rows: 7, "aria-label": "Prompt" }, text),
    h("button.btn.primary", { type: "button", style: { alignSelf: "flex-start" }, onclick: () => copyText(text) }, icon("copy"), "Prompt kopieren")];
  const note = (text) => h("p.faint", { style: { margin: 0, fontSize: "13px" } }, text);

  function body() {
    if (ai.mode === "copy") return [step(2, "Stand kopieren und einfügen", false, note(ai.note),
      h("div.row.wrap", { style: { gap: "8px" } }, h("button.btn.primary", { onclick: quickCopy }, icon("copy"), "Stand kopieren"),
        h("button.btn", { onclick: () => showImport(ai.name, onChange) }, icon("plus"), "Antwort einfügen"),
        h("button.btn.ghost", { onclick: showStand }, "Ansehen oder teilen")),
      note("Im Stand steht schon, was die KI tun soll. Kein Schlüssel nötig."))];
    if (ai.mode === "local") return [localStep()];
    const url = token ? mcpUrl(token) : null, ok = state === "ok", auto = ai.mode === "auto";
    const make = h("button.btn.primary", { onclick: (e) => create(e.currentTarget), style: { alignSelf: "flex-start" } }, icon("link"), auto ? "Prompt erzeugen" : "Link erzeugen");
    return [step(2, auto ? `Prompt in ${ai.name} einfügen` : `In ${ai.name} eintragen`, ok,
      ai.plan ? note(ai.plan) : null,
      !url ? [note(auto ? `Der Prompt enthält deinen persönlichen Link, also einen Schlüssel zu deinem Konto. Gib ihn nur in ${ai.name}. Er gilt 90 Tage, du kannst ihn unten jederzeit widerrufen.` : "Dein persönlicher Link ist ein Schlüssel zu deinem Konto. Er gilt 90 Tage, du kannst ihn unten jederzeit widerrufen."), make]
        : auto ? [prompt(connectPrompt(ai, url)), note(`Enthält deinen Schlüssel und wird nur jetzt angezeigt. Nur in ${ai.name} einfügen.${admin ? " Als Admin arbeitet die KI mit den Daten des Control Centers." : ""}`)]
          : [h("div.row", { style: { gap: "8px" } }, h("input.input.mono", { value: url, readonly: true, onfocus: (e) => e.target.select(), "aria-label": "Dein KI-Link" }), h("button.btn.primary", { onclick: () => copyText(url) }, icon("copy"), "Link kopieren")),
            note(ai.path),
            note(`Den Link trägst du selbst ein. Dieser Prompt (ohne Schlüssel) lässt ${ai.name} dich dabei führen und bringt die Regeln für deinen Vault mit:`),
            prompt(connectPrompt(ai, url)),
            note(ai.tested ? `${ai.tested} Klappt das Eintragen bei dir nicht, gibt die KI einen Block aus, den du hier einfügst.` : `Ob ${ai.name} auch eintragen darf, hängt vom Anbieter und Tarif ab. Wenn nicht, gibt die KI einen Block aus, den du hier einfügst.`),
            h("button.btn.sm", { style: { alignSelf: "flex-start" }, onclick: () => showImport(ai.name, onChange) }, icon("plus"), "Antwort einfügen")]),
    token ? step(3, "Verbunden?", ok,
      h("p", { role: "status", style: { margin: 0 } }, ok ? `Verbunden. ${ai.name} ist angekommen.` : "Nexus prüft von selbst. Frag deine KI zum Beispiel „Was steht in meinem Vault?“."),
      ok ? h("div.row.wrap", { style: { gap: "8px" } }, h("a.btn.primary", { href: "draw/#/vault" }, icon("book"), "Vault ansehen"), h("button.btn", { onclick: () => copyText(CONNECTED_PROMPT) }, icon("copy"), "Start-Text kopieren"))
        : h("button.btn.sm", { style: { alignSelf: "flex-start" }, onclick: async () => { try { if (await check()) { state = "ok"; draw(); onChange(); } else toast("Noch kein Aufruf angekommen", "info"); } catch (e) { toastErr(e); } } }, icon("refresh"), "Jetzt prüfen")) : null];
  }

  function localStep() {
    const status = h("p", { role: "status", style: { margin: 0 } }, "Prüfe deine PCs …");
    rpc("nx_ai_my_overview").then((o) => {
      const on = (o?.workers || []).filter((w) => w.online);
      status.textContent = on.length ? `Verbunden: ${on.map((w) => w.name).join(", ")}. Wähle im Chat „KI-Netz“.` : "Noch kein PC von dir online.";
    }, () => { status.textContent = "Der Stand deiner PCs ist gerade nicht abrufbar."; });
    return step(2, "PC ins KI-Netz bringen", false,
      note("Geht mit Ollama. LM Studio kann das KI-Netz noch nicht. Kein Link, kein offener Port."),
      h("a.btn.primary", { href: "#/kinetz/pc", style: { alignSelf: "flex-start" } }, icon("cpu"), "Meinen PC verbinden"),
      status,
      h("details.site-guide", h("summary", "Noch kein Ollama? Prompt für eine KI mit Zugriff auf deinen Rechner"), h("div.stack", prompt(connectPrompt(ai)))));
  }

  function draw() {
    const ok = state === "ok";
    chips();
    clear(box,
      h("div.card-head", h("h3", "In drei Schritten")),
      h("div.card-body",
        h("div.kw-path", { "aria-hidden": "true", class: ok ? "ok" : "" }, h("span", icon("bot"), ai?.name || "Deine KI"), h("i"), h("span", icon(ai?.mode === "copy" ? "copy" : "link"), ai?.mode === "copy" ? "Kopieren" : ai?.mode === "local" ? "KI-Netz" : "Link"), h("i"), h("span", icon("logo"), "Nexus")),
        step(1, "Welche KI?", !!ai, search, list, ai ? h("span.tag", { style: { alignSelf: "flex-start" } }, how[ai.mode]) : null),
        ai ? body() : null,
        note("Die Wege stammen aus den Anleitungen der Anbieter (Stand 23.12.2026). Mit einem echten Konto ist bisher nur ChatGPT ausprobiert.")));
  }
  draw();
  return box;
}

export async function kiLinkPage() {
  const root = h("div");
  let kw = null;
  async function load() {
    let links;
    try { links = await rpc("nx_mcp_links_list"); }
    catch (e) { return clear(root, head(), offlineCard(), naNote(`KI-Links sind noch nicht freigeschaltet (${e.message}).`, "alert")); }
    const active = links.filter((l) => !l.revoked_at && !(l.expires_at && new Date(l.expires_at) < new Date()));
    kw ??= wizard(await rpc("cc_whoami").then((w) => !!w?.admin, () => false), () => load());
    clear(root, head(), kw,
      h("section.card", { style: { marginBottom: "16px" } }, h("div.card-head", h("h3", "Das kann deine KI jetzt")), h("div.card-body", h("div.list",
          TOOLS_INFO.map(([ic, t, s]) => h("div.list-item", h("div.li-icon", icon(ic)), h("div.li-main", h("div.li-title", t), h("div.li-sub", s))))),
          h("p.faint", { style: { fontSize: "13px", marginTop: "8px" } }, "Löschen ist über den KI-Link nie möglich. Pro Link höchstens 120 Aufrufe pro Minute."))),
      h("section.card", h("div.card-head", h("h3", `Deine KI-Links (${active.length} aktiv)`), newBtn()), h("div.card-body",
        links.length ? h("div.list", links.map((l) => {
          const dead = l.revoked_at || (l.expires_at && new Date(l.expires_at) < new Date());
          return h("div.list-item", { style: dead ? { opacity: 0.55 } : null },
            h("div.li-icon", icon(dead ? "x" : "link")),
            h("div.li-main",
              h("div.li-title", l.label, " ", h("span.tag", l.can_write ? "lesen + eintragen" : "nur lesen"), l.revoked_at ? h("span.tag", "widerrufen") : dead ? h("span.tag", "abgelaufen") : null),
              h("div.li-sub", `${l.prefix}… · erstellt ${fmtDate(l.created_at)}${l.expires_at ? ` · gültig bis ${fmtDate(l.expires_at)}` : ""} · ${l.last_used_at ? `zuletzt ${fmtAgo(l.last_used_at)}${l.last_client ? ` von ${l.last_client}` : ""} · ${l.calls} Aufrufe` : "noch nie benutzt"}`)),
            dead ? null : h("button.btn.sm.ghost", { onclick: async () => {
              if (!(await confirmDialog("KI-Link widerrufen?", `„${l.label}“ funktioniert danach sofort nicht mehr. Die KI, die ihn nutzt, verliert den Zugriff.`, { ok: "Widerrufen" }))) return;
              try { await rpc("nx_mcp_link_revoke", { p_id: l.id }); toast("Widerrufen"); load(); } catch (e) { toastErr(e); }
            } }, "Widerrufen"));
        })) : h("div.empty", icon("link"), h("div.t", "Noch kein KI-Link"), h("div.s", "Wähle oben deine KI oder erzeuge hier einen Link."), newBtn()))));
  }
  const newBtn = () => h("button.btn.primary", { onclick: () => formModal("Neuer KI-Link", [
    { name: "label", label: "Name (für welche KI?)", value: "ChatGPT", required: true, max: 60 },
    { name: "days", label: "Gültig für", type: "select", value: "90", options: [["30", "30 Tage"], ["90", "90 Tage"], ["365", "1 Jahr"]] },
    { name: "ro", label: "Nur lesen (die KI darf nichts eintragen)", type: "checkbox", value: false },
  ], async (v) => {
    const r = await rpc("nx_mcp_link_create", { p_label: v.label, p_write: !v.ro, p_days: Number(v.days) });
    showNewLink(r.token, r.admin); load();
  }, { submit: "Link erzeugen" }) }, icon("plus"), "Neuer KI-Link");
  const head = () => h("div.page-head",
    h("div", h("h1", "KI verbinden"), h("p", "Wähle deine KI. Wo es geht, arbeitet sie direkt in deinem Nexus, sonst über Kopieren und Einfügen.")));
  await load();
  return root;
}

export default async function kiLinkView() { return kiLinkPage(); }
