// Die Werkzeuge von Nexus: eine Liste für den Chat („Dafür hat Nexus schon etwas“), die „Was geht“-Karten und
// verbundene KIs (Kopie in supabase/functions/nx-mcp/funktionen.js, ein Test hält beide gleich).
// Reine Daten und Erkennung, ohne DOM. „hash“ ist die Seite, die das Werkzeug öffnet.
export const TOOLS = [
  { id: "verknuepfen", icon: "link", name: "Verknüpfen", hash: "#/projects",
    desc: "Zusammengehöriges in ein Projekt einfügen, mit Live-Kachel; Doppeltes zusammenführen mit Vorschau und Rückgängig.",
    example: "Füg den Plan in mein Projekt ein und rechne neu.",
    fragen: ["Was soll rein?", "In welches Projekt?"],
    match: /verknüpf|zusammenführ|doppelt\w* (projekt|event)|\b(füg\w*|pack\w*|zieh\w*|häng\w*|leg\w*)\b.{0,60}\b(ins|in das|in mein\w*|zum) .{0,20}projekt/i },
  { id: "website", icon: "globe", name: "Website bauen", hash: "#/studio/web",
    desc: "Website-Baukasten: Vorlage wählen, Angaben eintragen, Vorschau ansehen, als Nexus-Link veröffentlichen oder herunterladen.",
    example: "Baue mir eine Website für meinen Verein.",
    fragen: ["Wofür ist die Seite?", "Was soll darauf stehen?", "Gibt es Bilder oder Farben?", "Wer steht im Impressum?"],
    match: /website|webseite|homepage|landing ?page|internetseite|link-?seite/i },
  { id: "event", icon: "calendar", name: "Event planen", hash: "#/neues-event",
    desc: "Vorlage „Eventplan“: Fragebogen, Kalkulation mit Break-even, Ticketanalyse, Aufgaben mit Fristen, Rechts-Check.",
    example: "Ich will eine Party mit 120 Gästen planen.",
    fragen: ["Was wird gefeiert, wann und wo?", "Wie viele Gäste und welches Alter?", "Eintritt und Budget?"],
    match: /\b(events?|party|fest|feier|konzert|rave|hochzeit|turnier|veranstaltung)\b|geburtstagsfeier|abifeier/i },
  { id: "marketing", icon: "send", name: "Werbung & Druck", hash: "#/studio/marketing",
    desc: "QR-Codes, Visitenkarten, Plakate, Merch-Designs, Social-Posts und Marketingplan.",
    example: "Mach mir einen Flyer-Text und einen QR-Code.",
    fragen: ["Wofür wird geworben?", "Für wen?", "Welcher Link gehört in den QR-Code?"],
    match: /flyer|plakat|poster|visitenkarte|qr[- ]?code|merch|t-?shirt|social[- ]?post|instagram|tiktok|werbung|marketing/i },
  { id: "automation", icon: "zap", name: "Automatisieren", hash: "#/automationen", noGuest: true,
    desc: "Wenn etwas passiert (Zeitplan, fällige Aufgabe, Event, neuer Vault-Eintrag), dann benachrichtigen, Aufgabe, Vault-Notiz oder Makro. Mit Testlauf.",
    example: "Erinnere mich jeden Montag an die offenen Aufgaben.",
    fragen: ["Was soll passieren?", "Wann und wie oft?"],
    match: /automatisier|automation|\berinnere mich\b|\bjede[nsm]? (tag|woche|monat|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|\b(täglich|wöchentlich|monatlich)\b/i },
  { id: "summary", icon: "book", name: "Zusammenfassen", hash: "#/studio/summary",
    desc: "Die KI fasst ein Projekt oder alle Projekte zusammen, zum Teilen oder als Notiz.",
    example: "Fasse mir den Stand aller Projekte zusammen.",
    fragen: ["Welches Projekt oder alles?"],
    match: /zusammenfass|fass\w* .*zusammen|überblick über (alle|meine) projekt/i },
  { id: "lernen", icon: "book", name: "Lernen & Schule", hash: "#/schule",
    desc: "Fächer, Themen, Lernseiten und Klausuren mit Noten-Rechner.",
    example: "Erkläre mir die Photosynthese für die Klausur.",
    fragen: ["Welches Fach und Thema?", "Wann ist die Klausur?"],
    match: /klausur|hausaufgabe|\blern(en|plan|seite)|prüfung|\babitur\b|vokabel|referat|für die schule/i },
  { id: "zeichnen", icon: "draw", name: "Zeichnen & Mindmap", hash: "draw/",
    desc: "Drawing Studio: Skizzen, Mindmaps und Diagramme mit Stift oder Maus.",
    example: "Ich will eine Mindmap zu meiner Idee zeichnen.",
    fragen: ["Skizze, Mindmap oder Diagramm?"],
    match: /mind-?map|zeichne|zeichnung|skizz|diagramm/i },
  { id: "projekt", icon: "folder", name: "Projekt anlegen", hash: "#/projects",
    desc: "Projekt mit Aufgaben, Dateien und Website an einem Ort; auch ändern und teilen.",
    example: "Lege ein neues Projekt für meine App an.",
    fragen: ["Wie heißt das Projekt?", "Worum geht es?"],
    match: /(neues? projekt|projekt (anlegen|erstellen|ändern|umbenennen))|(lege|erstelle)\b.{0,30}\bprojekt\b/i },
  { id: "recht", icon: "lock", name: "Rechts-Check", hash: "#/studio/bogen",
    desc: "Fragebogen prüft Jugendschutz, GEMA, Impressum, Datenschutz und mehr, ohne KI-Anfrage. Keine Rechtsberatung.",
    example: "Was muss ich rechtlich bei meinem Projekt beachten?",
    fragen: ["Welche Art von Projekt?", "Wo und für welches Alter?"],
    match: /rechtlich|rechts-?check|jugendschutz|muttizettel|\bgema\b|impressum|datenschutz|\bgesetz|darf ich/i },
];

export const toolById = (id) => TOOLS.find((t) => t.id === id) || null;

// Höchstens zwei passende Werkzeuge; Reihenfolge der Liste entscheidet (Website und Event vor dem Rest)
export function detectTools(text, { guest = false } = {}) {
  const t = String(text ?? "");
  return TOOLS.filter((x) => x.match.test(t) && !(guest && x.noGuest)).slice(0, 2);
}
