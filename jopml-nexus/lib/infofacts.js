// Was Nexus wirklich kann – einzige Quelle für den Info-Chat (start.html).
// Kopie für den Server: supabase/functions/nx-info/infofacts.js (ein Test prüft, dass beide gleich sind).
// [Stichwörter, Frage, Antwort]
export const FACTS = [
  ["was ist nexus jopml wozu fuer wen erklaer kurz", "Was ist Nexus?",
    "JOPML Nexus ist eine KI-Hilfe im Browser: ein Chat mit deiner Wahl an KI, Projekte und Aufgaben, Websites bauen, eigene Dateien und verbundene KIs wie Claude, ChatGPT oder Gemini. Es läuft auf Handy, Tablet und PC."],
  ["kostet kosten preis gratis kostenlos geld bezahlen teuer", "Was kostet es?",
    "Nichts. Alle Funktionen sind derzeit kostenlos, mit fairen Grenzen (zum Beispiel ein Tageslimit für die KI). Abos sind vorbereitet, aber noch nicht aktiv."],
  ["abo abos abonnement pro tarif premium upgrade spende unterstuetzen stripe", "Gibt es Abos?",
    "Noch nicht. Abos kommen später, vor allem für mehr Platz. Bis dahin wird nichts abgebucht und nirgends nach Zahlungsdaten gefragt."],
  ["konto anmelden anmeldung registrieren google gast ausprobieren login", "Brauche ich ein Konto?",
    "Zum Ausprobieren nicht: Als Gast geht es 7 Tage lang. Mit Google-Anmeldung bleiben deine Daten dauerhaft."],
  ["projekt projekte aufgabe aufgaben kalender erinnerung team schule klausur lernen noten", "Projekte, Aufgaben und Schule?",
    "Projekte mit Modulen (Listen, Tabellen, Zeitleisten), Aufgaben mit Erinnerung und Kalender-Abo sowie ein Schulbereich mit Fächern, Themen und Lernseiten."],
  ["website webseite homepage seite bauen baukasten impressum design", "Kann ich eine Website bauen?",
    "Ja, mit dem Website-Baukasten (bau.html), auch ohne Konto: Formular ausfüllen oder die KI fragen, Design wählen, herunterladen oder veröffentlichen. Impressum- und Datenschutz-Vorlagen sind dabei."],
  ["ki chat assistent gemini chatgpt claude schluessel api key lokal modell kinetz netz creator", "Welche KI steckt drin?",
    "Standard sind Google Gemini und Groq mit Tageslimit. Du kannst eigene API-Schlüssel verbinden, eigene PCs als lokale KI nutzen (KI-Netz) und Claude oder ChatGPT mit deinem Konto verbinden."],
  ["datei dateien cloud speicher hochladen handy pc meine cloud", "Kann ich Dateien speichern?",
    "Ja. Es gibt einen privaten Dateispeicher und „Meine Cloud“: Dateien vom Handy werden auf deinem eigenen PC gespeichert. Der PC muss dafür an sein."],
  ["app handy iphone ipad android installieren store push windows", "Gibt es eine App?",
    "Nexus läuft im Browser und lässt sich auf den Startbildschirm legen, mit Push-Benachrichtigungen. In den App-Stores ist es nicht."],
  ["daten datenschutz sicher wer sieht speichern server frankfurt tracking cookies dsgvo", "Wo liegen meine Daten?",
    "In einer Datenbank in Frankfurt am Main. Jede Person sieht nur ihre eigenen Daten und was ihr freigegeben wurde. Keine Werbung, kein Tracking. Details stehen in der Datenschutzerklärung."],
  ["loeschen konto entfernen export herunterladen meine daten", "Kann ich alles löschen?",
    "Ja. In den Einstellungen kannst du deine Daten exportieren, alle Daten löschen oder das ganze Konto löschen."],
  ["teilen link freunde freigeben zusammen mitmachen", "Kann ich etwas teilen?",
    "Ja, per Link (auch ohne Konto für die Empfänger) oder an bestimmte Google-Konten."],
  ["zeichnen mindmap diagramm drawing studio stift", "Kann man zeichnen?", "Ja, im Drawing Studio: Zeichnungen, Mindmaps und Diagramme."],
  ["skill skills plugin plugins wissen tipps automatisierung gaming erweitern", "Was ist unter „Erweitern“?",
    "Ein Wissensbereich mit Skills, Tipps und UI-Bausteinen, Apps und Plugins, Automatisierungen und ein Gaming-Modus, der das KI-Netz beim Spielen pausiert."],
  ["recht gesetz jugendschutz muttizettel vertrag formular beratung", "Hilft Nexus bei Rechtsfragen?",
    "Es gibt Formulare wie den Muttizettel und eine KI, die mit Gesetzestexten antwortet. Das ist eine Orientierung, keine Rechtsberatung."],
  ["event events party konzert veranstaltung kalkulation break even rechnen gewinn verlust abendkasse", "Kann ich ein Event planen?",
    "Ja, mit der Vorlage „Eventplan“ beim Anlegen eines Projekts. Kosten und Einnahmen durchrechnen mit Break-even und Minimum, Durchschnitt und Maximum, Aufgaben, Ablauf, Schichten, Gästeliste, Abendkasse, Abrechnung und Belege mit KI auslesen."],
  ["ticket tickets eventfrog verkauf verkaufszahlen", "Verkauft Nexus Tickets?",
    "Nexus verkauft selbst keine Tickets. Es kann deine Verkaufszahlen aus Eventfrog holen und zeigt Tempo und Prognose."],
  ["support hilfe kontakt fehler melden problem", "Wie erreiche ich euch?", "Die Kontaktadresse steht im Impressum. Rechtswidrige Inhalte meldest du über „Inhalte melden“."],
];

export const FALLBACK = "Das weiß ich nicht sicher. Frag nach KI, Projekten, Websites, Aufgaben, Dateien, Kosten oder Datenschutz – oder probier Nexus als Gast aus.";

export const norm = (t) => String(t ?? "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
const STOP = new Set("ich du er es wir ihr sie mein dein ein eine einen der die das den dem und oder mit ohne fuer von zu auf im in ist sind gibt kann man wie was wo wer warum mir mich nexus".split(" "));

/** Antwort ohne KI: beste Übereinstimmung der Stichwörter, sonst ehrlich „weiß ich nicht“. */
export function localAnswer(question) {
  const words = norm(question).split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  if (!words.length) return FALLBACK;
  if (/^(was ist|was kann|erklaer)/.test(words.join(" ")) && words.length <= 3 && words.includes("nexus")) return FACTS[0][2];
  let best = null, score = 0;
  for (const [keys, q, a] of FACTS) {
    const k = keys.split(" ");
    let s = 0;
    for (const w of words) {
      if (STOP.has(w)) continue;
      if (k.includes(w)) s += 2;
      else if (w.length >= 4 && k.some((x) => x.length >= 4 && (w.startsWith(x) || x.startsWith(w)))) s += 1;
    }
    if (s > score) { score = s; best = { q, a }; }
  }
  return best ? best.a : FALLBACK;
}
