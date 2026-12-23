// Sprache: Diktieren (Spracherkennung des Browsers) und Vorlesen – für Barrierefreiheit und unterwegs.
// Läuft komplett im Browser/Betriebssystem, kein Server. Fehlt die Funktion, werden keine Knöpfe gezeigt.
// Gleiche Linien-Symbole wie im Rest der Oberfläche (ohne ui.js, damit die Tests ohne Browser laufen)
const MIC = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>';
const STOP = '<rect x="6" y="6" width="12" height="12" rx="2"/>';
function svg(paths) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) s.setAttribute(k, v);
  s.innerHTML = paths;
  return s;
}
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = () => !!Rec;
export const canSpeak = () => "speechSynthesis" in window;

const FATAL = {
  "not-allowed": "Mikrofon nicht erlaubt – in den Browser-Einstellungen freigeben.",
  "service-not-allowed": "Diktieren ist auf diesem Gerät abgeschaltet (z. B. unter Einstellungen › Siri & Diktat).",
  "audio-capture": "Kein Mikrofon gefunden.",
  "language-not-supported": "Deutsche Spracherkennung wird hier nicht unterstützt.",
};

// Gesprochene Satzzeichen. „Punkt“ nur, wenn es allein gesagt wird – sonst verschwindet das Wort aus Sätzen.
export function punctuate(text) {
  let t = String(text).trim();
  if (/^punkt$/i.test(t)) return ".";
  const word = (w) => new RegExp(`(^|\\s+)${w}(?=$|[\\s,.?!:])`, "gi");
  for (const [w, sign] of [["komma", ","], ["doppelpunkt", ":"], ["fragezeichen", "?"], ["ausrufezeichen", "!"]]) t = t.replace(word(w), sign);
  return t.replace(word("neuer absatz"), "\n\n").replace(word("neue zeile"), "\n").replace(/[ \t]*\n[ \t]*/g, "\n");
}

// Hängt ein Sprachstück an: Leerzeichen, Satzzeichen ohne Lücke, groß nach Satzende.
export function joinSpeech(before, piece) {
  let p = punctuate(piece);
  if (!p && !String(piece).trim()) return before;
  const head = before.replace(/[ \t]+$/, "");
  if (!head || /[.?!]$|\n$/.test(head)) p = p.replace(/^(\s*)(\p{Ll})/u, (_, w, ch) => w + ch.toUpperCase());
  p = p.replace(/([.?!]\s+|\n)(\p{Ll})/gu, (_, sep, ch) => sep + ch.toUpperCase());
  const gap = !head || /\n$/.test(head) || /^[,.:?!\n]/.test(p) ? "" : " ";
  return head + gap + p;
}

let active = null; // nur ein Diktat gleichzeitig

/**
 * Diktieren in ein Eingabefeld; gibt eine Stop-Funktion zurück. Läuft, bis man selbst beendet: Browser beenden die
 * Erkennung nach Sprechpausen von sich aus – dann wird sofort neu gestartet, ohne Text zu verlieren.
 * Wird der Text unterwegs geändert oder gesendet, macht das Diktat mit dem neuen Inhalt weiter.
 */
export function dictate(input, { onEnd, onError } = {}) {
  if (!Rec) return null;
  active?.();
  let wanted = true, ended = false, rec = null, timer = null, quickEnds = 0, netErrors = 0;
  let base = input.value; // Stand vor der laufenden Erkennung
  let written = input.value;
  let seen = 0, skip = 0; // Ergebnisse dieser Sitzung; bereits verbrauchte
  const rebase = () => {
    if (input.value === written) return;
    base = written = input.value; skip = seen;
  };
  const finish = (message) => {
    if (ended) return;
    ended = true; wanted = false;
    clearTimeout(timer); clearInterval(watch);
    if (active === stop) active = null;
    if (message) onError?.(message);
    onEnd?.();
  };
  const stop = () => {
    wanted = false;
    clearTimeout(timer);
    if (!rec) return finish();
    try { rec.stop(); } catch { finish(); }
    // manche Browser melden nach stop() kein Ende mehr
    timer = setTimeout(() => finish(), 2000);
  };
  const start = () => {
    if (!wanted) return;
    if (typeof document !== "undefined" && document.hidden) { timer = setTimeout(start, 500); return; }
    const r = new Rec();
    const began = Date.now();
    let heard = false;
    r.lang = "de-DE"; r.interimResults = true;
    r.continuous = !/android/i.test(globalThis.navigator?.userAgent || ""); // Android verdoppelt sonst Wörter
    r.onresult = (e) => {
      if (r !== rec || ended) return;
      rebase();
      heard = true; netErrors = 0;
      seen = e.results.length;
      let text = base;
      for (let i = skip; i < e.results.length; i++) text = joinSpeech(text, e.results[i][0].transcript);
      input.value = written = text;
      input.dispatchEvent(new Event("input"));
    };
    r.onerror = (e) => {
      if (r !== rec) return;
      if (FATAL[e.error]) finish(FATAL[e.error]);
      else if (e.error === "network" && ++netErrors >= 5) finish("Spracherkennung nicht erreichbar – Internetverbindung prüfen.");
    };
    r.onend = () => {
      if (r !== rec || ended) return;
      rec = null;
      rebase();
      base = written; seen = skip = 0;
      if (!wanted || input.isConnected === false) return finish();
      quickEnds = !heard && Date.now() - began < 400 ? quickEnds + 1 : 0;
      if (quickEnds >= 8) return finish("Spracherkennung startet hier nicht zuverlässig. Bitte die Diktierfunktion der Tastatur nutzen.");
      timer = setTimeout(start, 150 + 400 * (quickEnds + netErrors));
    };
    rec = r;
    try { r.start(); } catch { rec = null; if (++quickEnds >= 8) finish("Spracherkennung nicht verfügbar."); else timer = setTimeout(start, 500); }
  };
  // Fenster geschlossen → Mikrofon aus
  const watch = setInterval(() => { if (input.isConnected === false) stop(); }, 1000);
  active = stop;
  start();
  return stop;
}

// Text vorlesen (Markdown wird grob entfernt); erneuter Aufruf stoppt
export function speak(text) {
  if (!canSpeak()) return;
  if (window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); return; }
  const u = new window.SpeechSynthesisUtterance(String(text).replace(/[#*_`>|[\]()]/g, " ").replace(/https?:\/\/\S+/g, "Link").slice(0, 4000));
  u.lang = "de-DE"; u.rate = 1.02;
  const de = window.speechSynthesis.getVoices().find((v) => v.lang?.startsWith("de"));
  if (de) u.voice = de;
  window.speechSynthesis.speak(u);
}

// Mikrofon-Knopf für ein Eingabefeld (h = DOM-Helfer der App)
export function micButton(h, input, cls = "btn") {
  if (!canListen()) return null;
  let stop = null;
  const idle = () => { stop = null; b.classList.remove("rec"); b.replaceChildren(svg(MIC)); b.title = "Diktieren"; b.setAttribute("aria-pressed", "false"); };
  const b = h(`button.${cls}`, { type: "button", title: "Diktieren", "aria-label": "Spracheingabe", "aria-pressed": "false", onclick: () => {
    if (stop) { stop(); return; }
    b.classList.add("rec"); b.replaceChildren(svg(STOP), cls === "btn" ? " Stopp" : ""); b.title = "Diktat beenden"; b.setAttribute("aria-pressed", "true");
    stop = dictate(input, { onEnd: idle, onError: (m) => { input.placeholder = m; } });
  } }, svg(MIC));
  return b;
}
