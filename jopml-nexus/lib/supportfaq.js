// Standardantworten und Fehler-Erkennung für die Hilfe (Chat, Handbuch). Reine Daten, ohne DOM, läuft ohne KI-Anfrage.
export const FAQ = [
  { q: "Ich sehe noch eine alte Version", match: /alte version|nicht aktuell|änderung(en)? (fehlt|fehlen|nicht da)|update/i,
    a: "Lade die Seite neu. Erscheint unten „Neue Version“, tippe auf „Neu laden“. Am Handy die App einmal ganz schließen und wieder öffnen." },
  { q: "Die KI antwortet nicht oder das Limit ist erreicht", match: /(ki|chat|assistent)\b.{0,40}\bnicht\b|tageslimit|limit (erreicht|voll)|keine antwort/i,
    a: "Wähle unter dem Eingabefeld eine andere KI. Mit eigenem API-Schlüssel (Verbinden › API-Schlüssel) gilt das Gratis-Limit nicht." },
  { q: "Mein PC wird nicht angezeigt", match: /(pc|rechner|ki-?netz|meine cloud).{0,40}(nicht|offline)|offline.{0,30}(pc|rechner)/i,
    a: "Der PC muss an sein, nicht schlafen und das Programm muss laufen. Unter Verbinden › KI-Netz bzw. Ablage › Meine Cloud siehst du, wann er zuletzt da war." },
  { q: "Ich bekomme keine Benachrichtigungen", match: /(push|benachrichtigung|mitteilung)\w*.{0,40}(nicht|keine)|keine (push|benachrichtigung|mitteilung)/i,
    a: "Push muss einmal pro Gerät eingeschaltet werden. Am iPhone zuerst die Seite zum Home-Bildschirm hinzufügen und von dort öffnen." },
  { q: "Anmelden klappt nicht", match: /(anmeld|einlogg|login|passwort)\w*.{0,40}(nicht|fehler|vergessen)|(nicht|kann nicht).{0,30}(anmelden|einloggen)/i,
    a: "Prüfe E-Mail und Schreibweise, dann „Passwort vergessen“. Kamst du mit einem Code, melde dich mit dem Code an." },
  { q: "Hochladen geht nicht", match: /(hochlad|upload)\w*.{0,40}(nicht|fehler|abbricht|hängt)|(nicht|kann nicht).{0,30}hochladen/i,
    a: "Auf dem Server sind höchstens 50 MB je Datei möglich. Größere Dateien über Ablage › Meine Cloud auf deinen eigenen PC laden." },
];

export const faqFor = (text) => FAQ.find((f) => f.match.test(String(text ?? ""))) || null;

const BUG = /\b(bug|fehlermeldung|kaputt|abgest(ü|ue)rzt|st(ü|ue)rzt ab|(weiße|leere) seite)\b|\b(geht|funktioniert|klappt|l(ä|ae)dt|speichert|(ö|oe)ffnet|reagiert)\b[^.!?\n]{0,30}\b(nicht|nix|falsch)\b|\b(nicht|nix)\b[^.!?\n]{0,20}\b(geht|funktioniert|klappt|l(ä|ae)dt)\b|\bda ist ein fehler\b|\bfehler (in|bei|auf) (nexus|der seite|der app)\b/i;
export const looksLikeBug = (text) => BUG.test(String(text ?? ""));

// Fehler, die keine sind (Grenzen, Anmeldung, Netz): dafür gibt es keinen Melde-Knopf
export const isExpectedError = (text) => /limit|anmelden|angemeldet|keine verbindung|nicht erreichbar|failed to fetch|abgebrochen|berechtigung/i.test(String(text ?? ""));

const MARK = "\n\n— Mitgeschickt —\n";
const cut = (s, n) => (s.length > n ? `${s.slice(0, Math.max(0, n - 1))}…` : s);

/** Das, was zusätzlich zum eigenen Text gesendet wird. Genau dieser Text steht vorher in der Vorschau. */
export function attachment({ error = "", chat = null } = {}) {
  const parts = [];
  if (error) parts.push(`Fehlermeldung: ${cut(error, 300)}`);
  if (chat?.question) parts.push(`Meine Frage im Chat: ${cut(chat.question, 300)}`);
  if (chat?.answer) parts.push(`Antwort darauf: ${cut(chat.answer, 400)}`);
  return parts.length ? MARK + parts.join("\n") : "";
}
