// Fehlerzentrale – Meldeseite: Fehler aus Website und Handy-App gesammelt an den Admin melden.
// Ohne Abhängigkeiten (ui.js nutzt es), die Sendefunktion wird beim Start gesetzt. Pro Sitzung höchstens 25 Meldungen,
// gleiche Meldung nur einmal; Netz-, Rechte- und Limit-Hinweise sind keine Fehler und werden nicht gemeldet.
let sink = null, source = "web", sent = 0;
const seen = new Set();
// Installierte Version = Name des Service-Worker-Caches (cc-v…)
let version = null;
try { globalThis.caches?.keys().then((k) => { version = k.filter((x) => x.startsWith("cc-v")).sort().pop() || null; }).catch(() => {}); } catch { /* ohne Cache */ }
export const appVersion = () => version;

// Schlüssel, Tokens, E-Mails, Werte aus Adressen und Datenbankmeldungen entfernen, bevor etwas das Gerät verlässt.
// Die Datenbank filtert noch einmal (nx_scrub in supabase/migrations/nx_feedback.sql).
export const scrub = (t) => String(t || "")
  .replace(/[0-9a-f]{32,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_.-]+|\b(?:sk|gsk|ghp|gho|ghs|nfp|sbp|nvapi|cck|nx[a-z])[-_][A-Za-z0-9_-]{8,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{20,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "…")
  .replace(/\b(bearer) +[A-Za-z0-9._~+/=-]{8,}/gi, "$1 …")
  .replace(/([?#&])[A-Za-z0-9_.%-]+=[^ :"'()&#…]+/g, "$1…")
  .replace(/(=\()[^)]*\)/g, "$1…)")
  .replace(/(invalid input [^:"]*: )"[^"]*"/g, "$1…");
const QUIET = /(Failed to fetch|NetworkError|Load failed|Keine Verbindung|Keine Berechtigung|Tageslimit|Gast-Limit|Bitte anmelden|Nicht angemeldet|abgebrochen|AbortError|ResizeObserver loop|Script error\.?$)/i;

export function reportError(e, extra = {}) {
  try {
    if (!sink || sent >= 25) return;
    if (e?.gemeldet) return;
    const message = scrub(String(e?.message || e || "").replace(/^Error:\s*/, "").slice(0, 2000)).slice(0, 600);
    if (message.length < 3 || QUIET.test(message)) return;
    const key = message.slice(0, 160);
    if (seen.has(key)) return;
    seen.add(key); sent++;
    sink({ source, message, stack: scrub(String(e?.stack || "").slice(0, 6000)).slice(0, 3000), route: scrub(location.hash || location.pathname).slice(0, 200),
      ua: navigator.userAgent.slice(0, 200), screen: `${window.innerWidth}x${window.innerHeight}`, version: appVersion(), kind: extra.kind || "error", status: extra.status ? String(extra.status) : undefined })
      ?.catch?.(() => {});
  } catch { /* Melden darf nie selbst einen Fehler werfen */ }
}

// KI ohne Antwort oder zu langsam. Gemeldet werden nur Art und Weg, nie Frage, Antwort oder Servertext.
// Kein Fehler: abgebrochen, Limit erreicht, PC aus, nicht angemeldet, eigener Schlüssel ungültig, Gerät offline.
const KEIN_KI_FEHLER = /(abgebrochen|AbortError|cancel|Limit|quota|429|zu viele|höchstens|verbraucht|nicht erreichbar, pausiert|kein Rechner|Rechner online|anmelden|angemeldet|gesperrt|Schlüssel|nur für|Google-Konto|Nicht gefunden|Failed to fetch|NetworkError|Load failed|Keine Verbindung)/i;
export const SLOW_MS = { cloud: 60000, netz: 240000 };
export function aiProblem(e, ms, weg = "cloud") {
  const text = String(e?.message || e || "");
  if (e && KEIN_KI_FEHLER.test(text)) return null;
  const name = weg === "netz" ? "KI-Netz" : "Cloud-KI";
  if (e) return /Zeitüberschreitung|time(d)? ?out|zu lange|504/i.test(text) ? `KI hat zu lange gebraucht und nicht geantwortet (${name})` : `KI hat nicht geantwortet (${name})`;
  return ms > SLOW_MS[weg === "netz" ? "netz" : "cloud"] ? `KI hat sehr lange gebraucht (${name})` : null;
}
export function reportAi(e, ms, weg) {
  if (globalThis.navigator?.onLine === false) return;
  const message = aiProblem(e, ms, weg);
  if (message) reportError(message, { kind: "ki" });
  if (message && e && typeof e === "object") e.gemeldet = true; // toastErr meldet denselben Fehler nicht noch einmal
}

// Einmal beim Start aufrufen: src = "web" | "mobile", send = (p) => rpc("nx_log_error", { p })
export function installErrorLog(src, send) {
  source = src; sink = send;
  window.addEventListener("error", (ev) => { if (ev?.error || ev?.message) reportError(ev.error || ev.message, { kind: "js" }); });
  window.addEventListener("unhandledrejection", (ev) => reportError(ev?.reason, { kind: "promise" }));
}
