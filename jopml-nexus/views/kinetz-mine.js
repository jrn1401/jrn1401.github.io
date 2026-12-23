// „Mein KI-Netz“ für alle: beitreten (kostenlos) oder Zugangsschlüssel einlösen, eigene PCs ins Netz bringen
// (Token + Setup), Verbrauch und Limit. Plus Live-Tracker der Creator Engine (CPU, RAM, GPU, Watt).
// Daten nur über die RPCs nx_ai_my_* / nx_ai_join / nx_ai_redeem (nx_ai_public.sql) und RLS auf nx_app_metrics.
import { sb, q, rpc } from "../lib/api.js";
import { h, icon, fmtAgo, fmtNum, stat, toast, toastErr, modal, confirmDialog, formModal, copyText, patch, liveUpdate } from "../lib/ui.js";
import { sparkline } from "../lib/charts.js";
import { joinFile } from "../lib/joinfile.js";

const RAW = "https://jrn1401.github.io/jopml-nexus/tools/ki-netz";
const TIER = { basis: ["Basis · kostenlos", "b-idle"], freund: ["Freund · Rechenleistung frei", "b-ok"], abo: ["Abo", "b-pri"] };
const JOB = { queued: ["Wartet", "b-idle"], running: ["Läuft", "b-pri"], done: ["Fertig", "b-ok"], failed: ["Fehler", "b-bad"], cancelled: ["Abgebrochen", "b-idle"] };
const card = (headKids, ...body) => h("div.card", h("div.card-head", ...headKids), h("div.card-body", ...body));
const reload = () => window.dispatchEvent(new Event("hashchange"));
const KEY_RE = /^nxz_[0-9a-f]{48}$/;
const PRIVACY = "Wer auf einem fremden PC rechnen lässt: Der Text ist dort grundsätzlich einsehbar. Dein eigener PC rechnet für andere nur, wenn er frei ist; beim Spielen und im Pausenzustand nimmt er nichts an.";

// null = Migration nx_ai_public.sql fehlt noch (dann blendet die Seite den Bereich aus)
export async function loadMine() {
  try { return await rpc("nx_ai_my_overview"); }
  catch (e) { if (/does not exist|Could not find the function/.test(String(e.message || e))) return null; throw e; }
}

// Nicht Mitglied: beitreten oder Schlüssel einlösen
export function joinCard() {
  const inp = h("input.input", { placeholder: "nxz_…", autocomplete: "off", spellcheck: "false", "aria-label": "Zugangsschlüssel", style: { fontFamily: "monospace" } });
  const redeem = h("button.btn.primary", { onclick: async () => {
    const code = inp.value.trim().toLowerCase();
    if (!KEY_RE.test(code)) return toast("Der Schlüssel beginnt mit nxz_ und hat 52 Zeichen", "err");
    redeem.disabled = true;
    try { const r = await rpc("nx_ai_redeem", { p_code: code }); if (!r.ok) throw new Error(r.error); toast("Freigeschaltet"); reload(); }
    catch (e) { toastErr(e); redeem.disabled = false; }
  } }, "Einlösen");
  const join = h("button.btn", { onclick: async () => {
    join.disabled = true;
    try { await rpc("nx_ai_join"); toast("Willkommen im KI-Netz"); reload(); } catch (e) { toastErr(e); join.disabled = false; }
  } }, icon("plus"), "Kostenlos beitreten");
  return card([h("h3", icon("key"), "Beim KI-Netz mitmachen")],
    h("p.muted", { style: { marginTop: 0 } }, "Entweder du löst einen Zugangsschlüssel von jrn ein (Rechenleistung kostenlos, 200 Anfragen am Tag) oder du trittst so bei (20 Anfragen am Tag, +100 für jeden eigenen PC im Netz)."),
    h("p.faint", { style: { marginTop: 0, fontSize: "13px" } }, PRIVACY),
    h("div.row", { style: { gap: "6px", flexWrap: "wrap" } }, h("div", { style: { flex: "1", minWidth: "240px" } }, inp), redeem),
    h("div.row", { style: { gap: "6px", marginTop: "10px", flexWrap: "wrap", alignItems: "center" } }, join,
      h("span.faint", { style: { fontSize: "12px" } }, "Du meldest dich mit deinem Google-Konto an, sonst wird nichts geteilt.")));
}

// Mitglied: Stufe, Limit, Teilen, letzte Anfragen. Die eigenen PCs zeigt myWorkers.
export function mineCard(o) {
  const me = o.me;
  const [tt] = me.admin ? ["Admin", "b-acc"] : (TIER[me.tier] || [me.tier || "–", "b-idle"]);
  const share = h("input", { type: "checkbox", checked: !!me.community, onchange: (e) => rpc("nx_ai_set_community", { p_on: e.target.checked }).then(() => toast("Gespeichert"), toastErr) });
  return h("div.stack", { style: { gap: "16px" } },
    h("div.grid", { style: { gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 180px), 1fr))" } },
      stat("Mein Zugang", tt, { ic: "key" }),
      me.member ? stat("Anfragen heute", `${fmtNum(me.used_today)} / ${fmtNum(me.daily_limit)}`, { ic: "activity", sub: o.workers.length ? "inkl. Bonus für deine PCs" : "+100 je eigenem PC" }) : null,
      stat("KI-Netz gesamt", `${fmtNum(o.network.online)} PCs online`, { ic: "server", sub: `${fmtNum(o.network.members)} Mitglieder · ${fmtNum(o.network.models)} Modelle` })),
    me.member ? card([h("h3", icon("users"), "Teilen")],
      h("label.row", { style: { gap: "8px", alignItems: "flex-start" } }, share,
        h("span", "Meine Anfragen dürfen auch PCs anderer Mitglieder rechnen (schneller, mehr Modelle). Aus: nur vertrauenswürdige PCs von jrn und deine eigenen sehen deine Anfragen.")),
      h("p.faint", { style: { margin: "8px 0 0", fontSize: "13px" } }, PRIVACY),
      o.chat && !me.admin ? h("button.btn.ghost.sm", { style: { marginTop: "8px" }, onclick: async () => {
        if (await confirmDialog("KI-Netz verlassen?", "Deine PCs werden abgemeldet und offene Anfragen abgebrochen. Ein eingelöster Zugangsschlüssel ist verbraucht: Beim Wiederkommen beginnst du mit der Stufe „Basis“.", { ok: "Verlassen" })) {
          rpc("nx_ai_leave").then(reload, toastErr); } } }, "KI-Netz verlassen") : null) : null,
    myJobs(o.jobs));
}

// Zustand eines eigenen PCs: offline, pausiert, belegt (z. B. Spiel läuft), rechnet, bereit
function state(w) {
  if (!w.online) return h("span.badge.b-idle", w.last_seen ? `Offline · ${fmtAgo(w.last_seen)}` : "Noch nie verbunden");
  if (w.paused) return h("span.badge.b-idle", "Pausiert");
  if (w.busy) return h("span.badge.b-pri", { title: w.busy_reason || "" }, w.busy_reason ? `Wartet · ${w.busy_reason}` : "Belegt");
  return h("span.badge.b-ok", w.running ? `Online · ${w.running} läuft` : "Bereit");
}

// Eigenen PC anlegen: Name erfragen, Token erzeugen, Mitmach-Datei anbieten.
export function addPc() {
  formModal("Meinen PC verbinden", [
    { name: "name", label: "Name des PCs", placeholder: "z. B. Gaming-PC", required: true, max: 80 },
    { name: "par", label: "Gleichzeitige Aufgaben", type: "number", value: 1, min: 1 },
  ], async (v) => {
    const r = await rpc("nx_ai_my_worker_create", { p_name: v.name, p_max_parallel: Number(v.par) || 1 });
    setupModal(v.name, r.token);
  }, { submit: "Weiter" });
}

// Knopf „Meinen PC verbinden“. Wer noch nicht im KI-Netz ist, tritt nach Rückfrage zuerst bei.
export async function connectPc(me) {
  if (me.member || me.admin) return addPc();
  if (!await confirmDialog("Beim KI-Netz mitmachen?", `Zum Verbinden trittst du kostenlos bei (20 Anfragen am Tag, +100 je eigenem PC). ${PRIVACY}`, { ok: "Beitreten und verbinden" })) return;
  try { await rpc("nx_ai_join"); me.member = true; addPc(); } catch (e) { toastErr(e); }
}

// verbunden / aus / nie eingerichtet – über alle eigenen PCs
export function pcState(workers) {
  const on = workers.filter((w) => w.online).length;
  if (on) return { key: "on", cls: "b-ok", label: "Verbunden", text: on === 1 ? "1 PC ist online." : `${on} PCs sind online.` };
  if (workers.some((w) => w.last_seen)) return { key: "off", cls: "b-warn", label: "Aus", text: "Dein PC ist gerade nicht erreichbar. Ist er an und angemeldet?" };
  return { key: "none", cls: "b-idle", label: "Nie eingerichtet", text: workers.length ? "Angelegt, aber noch nie verbunden. Führe die Mitmach-Datei auf dem PC aus." : "Noch kein PC verbunden." };
}

export function myWorkers(list, me, canPause) {
  const st = pcState(list);
  return card([h("h3", icon("cpu"), "Mein PC"), h("span.badge", { class: st.cls }, st.label),
    h("button.btn.primary.sm", { onclick: () => connectPc(me) }, icon("plus"), list.length ? "Weiteren PC verbinden" : "Meinen PC verbinden")],
    h("p.muted", { style: { marginTop: 0 } }, st.text),
    list.length ? h("div.table-wrap", h("table.table", h("thead", h("tr", h("th", "PC"), h("th", "Status"), h("th", "Modelle"), h("th", "Erledigt (24 h)"), h("th", ""))),
      h("tbody", list.map((w) => h("tr", h("td", h("strong", w.name), h("div.faint", `${w.prefix}… · ${w.trusted ? "vertrauenswürdig" : "Community"}`)),
        h("td", state(w)),
        h("td", (w.models || []).join(", ") || "–"), h("td", fmtNum(w.done_24h)),
        h("td", canPause ? h("button.btn.sm", { onclick: () => rpc("nx_ai_my_worker_pause", { p_id: w.id, p_on: !w.paused }).then(reload, toastErr) }, w.paused ? "Fortsetzen" : "Pause") : null,
          h("button.btn.ghost.sm", { title: "Entfernen", onclick: async () => {
          if (await confirmDialog("PC entfernen?", `${w.name} holt danach keine Aufgaben mehr. Das Token wird ungültig. Das Programm auf dem PC entfernst du mit dem Befehl unter „Wieder entfernen“ oder lässt es einfach, es bekommt nichts mehr.`, { ok: "Entfernen" })) {
            rpc("nx_ai_my_worker_revoke", { p_id: w.id }).then(reload, toastErr); } } }, icon("trash"))))))))
      : h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "Dein PC rechnet dann mit seinen eigenen KI-Modellen (Ollama). Er holt sich Aufgaben selbst ab: kein offener Port, kein VPN. Du bekommst +100 Anfragen am Tag."));
}

function downloadJoinFile(name, token) {
  const url = URL.createObjectURL(new Blob([joinFile(name, token, RAW)], { type: "application/octet-stream" }));
  const a = h("a", { href: url, download: "KI-Netz-mitmachen.cmd" });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Token einmal zeigen + Einrichten für Windows, Mac und Linux, jeweils mit Weg zum Entfernen
function setupModal(name, token) {
  const ps = `powershell -ExecutionPolicy Bypass -Command "cd ~; iwr -useb ${RAW}/install-windows.ps1 -OutFile nexus-ki-setup.ps1; .\\nexus-ki-setup.ps1`;
  const mac = `curl -fsSL ${RAW}/setup-mac.sh -o ~/nexus-ki.sh && bash ~/nexus-ki.sh`;
  const lin = `curl -fsSL ${RAW}/setup-linux.sh -o ~/nexus-ki.sh && sudo bash ~/nexus-ki.sh`;
  const row = (label, how, cmd) => h("div.field", h("label", label), h("p.faint", { style: { margin: "0 0 4px", fontSize: "13px" } }, how),
    h("div.row", { style: { gap: "6px" } }, h("pre.code", { style: { flex: "1", whiteSpace: "pre-wrap", wordBreak: "break-all", margin: 0 } }, cmd), h("button.btn.sm", { onclick: () => copyText(cmd) }, "Kopieren")));
  const fold = (title, ...kids) => h("details", h("summary", { style: { cursor: "pointer", fontWeight: 600 } }, title), h("div.stack", { style: { gap: "10px", marginTop: "8px" } }, ...kids));
  modal(`Token für ${name}`, h("div.stack", { style: { gap: "10px" } },
    h("div.banner.warn", "Wird nur jetzt angezeigt. Nexus speichert nur einen Hash."),
    h("div.row", { style: { gap: "6px" } }, h("input.input", { value: token, readonly: true, style: { fontFamily: "monospace" }, onfocus: (e) => e.target.select() }),
      h("button.btn", { onclick: () => copyText(token) }, "Kopieren")),
    h("div.banner", h("div", { style: { flex: 1 } }, h("strong", "Windows: "), "Datei herunterladen und doppelklicken. Fehlt Python oder Ollama, holt sie es (ohne Admin-Rechte, sie fragt vorher). Fragt Windows nach: „Weitere Informationen“, dann „Trotzdem ausführen“. Die Datei enthält deinen PC-Schlüssel, also nicht weitergeben."),
      h("button.btn.primary", { onclick: () => downloadJoinFile(name, token) }, icon("download"), "Mitmach-Datei")),
    fold("Lieber selbst eintippen (Windows, Mac, Linux)",
      row("Windows", "Windows-Taste drücken, powershell tippen, Enter, Befehl einfügen.", `${ps}"`),
      row("Mac", "Cmd + Leertaste, Terminal tippen, Enter, Befehl einfügen.", mac),
      row("Linux (Ubuntu, Debian)", "Strg + Alt + T, Befehl einfügen.", `${lin} pc`),
      h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "Das Programm fragt dann nach dem Token oben. Den Befehl kannst du jederzeit wiederholen.")),
    fold("Wieder entfernen",
      row("Windows", "In PowerShell:", `${ps} -Entfernen"`),
      row("Mac", "Im Terminal:", `${mac} --entfernen`),
      row("Linux", "Im Terminal:", `${lin} entfernen`))), { onClose: reload });
}

function myJobs(list) {
  if (!list.length) return null;
  return card([h("h3", icon("activity"), "Meine letzten Anfragen")],
    h("div.table-wrap", h("table.table", h("thead", h("tr", h("th", "Wann"), h("th", "Modell"), h("th", "Dauer"), h("th", "Status"))),
      h("tbody", list.map((j) => { const [t, c] = JOB[j.status] || [j.status, "b-idle"];
        const dur = j.finished_at ? Math.max(0, Math.round((new Date(j.finished_at) - new Date(j.created_at)) / 1000)) : null;
        return h("tr", h("td", fmtAgo(j.created_at)), h("td", j.model || j.kind), h("td", dur === null ? "–" : `${dur} s`), h("td", h("span.badge", { class: c, title: j.error || "" }, t))); })))));
}

// ---------------- Live-Tracker der Creator Engine ----------------
const TRACK = [
  ["cpu_pct", "Prozessor", "%", "cpu"], ["mem_pct", "Arbeitsspeicher", "%", "server"], ["gpu_util_pct", "Grafikkarte", "%", "zap"],
  ["gpu_power_w", "Strom (Grafikkarte)", "W", "zap"], ["gpu_temp_c", "Temperatur (GPU)", "°C", "activity"], ["gpu_mem_pct", "Grafikspeicher", "%", "layers"],
];
const derive = (m) => ({ ...m,
  mem_pct: m.memory_total_mb ? Math.round((m.memory_used_mb / m.memory_total_mb) * 100) : null,
  gpu_mem_pct: m.gpu_mem_total_mb ? Math.round((m.gpu_mem_used_mb / m.gpu_mem_total_mb) * 100) : null });

export function trackerCard(app) {
  const body = h("div", h("div.spinner"));
  const draw = async () => {
    let rows = [], cur = null;
    try {
      const since = new Date(Date.now() - 2 * 3600e3).toISOString();
      [rows, cur] = await Promise.all([
        q(sb.from("nx_app_metrics").select("at,data").eq("app_id", app.id).gt("at", since).order("at").limit(240)),
        q(sb.from("nx_apps").select("metrics,last_seen").eq("id", app.id).maybeSingle())]);
    } catch (e) { if (body.querySelector(".spinner")) body.replaceChildren(h("div.faint", `Tracker nicht verfügbar: ${e.message || e}`)); return; }
    const now = derive(cur?.metrics || {});
    const series = (k) => rows.map((r) => derive(r.data || {})[k]).filter((x) => typeof x === "number");
    const tiles = TRACK.filter(([k]) => typeof now[k] === "number" || series(k).length);
    patch(body, tiles.length ? h("div.grid", { style: { gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 170px), 1fr))" } },
      tiles.map(([k, label, unit, ic]) => { const s = series(k);
        return h("div.card", { style: { padding: "12px" } }, h("div.faint", { style: { fontSize: "12px", display: "flex", gap: "6px", alignItems: "center" } }, icon(ic), label),
          h("div", { style: { fontSize: "20px", fontWeight: 650 } }, typeof now[k] === "number" ? fmtNum(now[k]) : "–", h("small.faint", ` ${unit}`)),
          s.length > 1 ? sparkline(s, { height: 28 }) : null); }))
      : h("div.faint", "Noch keine Messwerte. Sie kommen, sobald die Creator Engine (neue Version) mit der App-Zentrale verbunden ist."));
  };
  draw();
  // Live: alle 30 s neu, solange die Karte zu sehen ist
  liveUpdate(body, draw, 30_000);
  return card([h("h3", icon("activity"), "Live-Tracker · PC der Creator Suite"), h("span.faint", { style: { fontSize: "12px" } }, cur(app))], body);
}
const cur = (app) => app.last_seen ? `zuletzt ${fmtAgo(app.last_seen)} · Verlauf 2 h` : "noch kein Lebenszeichen";
