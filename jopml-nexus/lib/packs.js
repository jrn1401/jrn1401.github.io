// Inhalt der Baukästen (ohne Browser, damit testbar). Beispieltexte zum Überschreiben, keine echten Zahlen.
export const PACKS = {
  website: {
    label: "Website", short: "Fertige Seite mit Farben, die du wählst", title: "Meine Website", category: "website", kind: "website",
    about: "Website aus dem Baukasten.",
    fields: { subtitle: "Ein Satz, worum es geht", highlights: "Was du anbietest\nWann und wo\nWie man dich erreicht", status: "Im Aufbau", text: "Hier steht deine Beschreibung. Sag deiner KI, was rein soll." },
    tasks: ["Texte durch eigene ersetzen", "Impressum prüfen", "Online stellen"],
  },
  modul: {
    label: "Modul", short: "Checkliste und Tabelle zum Ausfüllen", title: "Mein Modul", category: "other", kind: "other", module: "Modul",
    about: "Modul aus dem Baukasten: Checkliste und Tabelle.",
    widgets: [
      { type: "checklist", title: "Checkliste", items: [{ text: "Erster Schritt", done: false }, { text: "Zweiter Schritt", done: false }, { text: "Ergebnis prüfen", done: false }] },
      { type: "table", title: "Liste", columns: ["Was", "Wer", "Bis"], rows: [["Beispiel", "ich", "Freitag"], ["Beispiel 2", "Team", "offen"]] },
    ],
    tasks: ["Einträge durch eigene ersetzen", "Mit der KI weitere Spalten festlegen"],
  },
  uebersicht: {
    label: "Übersicht", short: "Kennzahlen, Fortschritt und Diagramm", title: "Meine Übersicht", category: "other", kind: "other", module: "Übersicht",
    about: "Übersicht aus dem Baukasten: Kennzahlen, Fortschritt und Diagramm (Beispielwerte).",
    widgets: [
      { type: "stats", title: "Kennzahlen (Beispiel)", items: [{ label: "Besucher", value: 120 }, { label: "Anfragen", value: 8 }, { label: "Einnahmen", value: 300, unit: "€" }] },
      { type: "progress", title: "Fortschritt (Beispiel)", items: [{ label: "Planung", value: 80, max: 100, unit: "%" }, { label: "Umsetzung", value: 30, max: 100, unit: "%" }] },
      { type: "chart", title: "Verlauf (Beispiel)", chart: "bar", labels: ["Jan", "Feb", "Mär", "Apr"], series: [{ name: "Wert", values: [3, 6, 5, 9] }] },
    ],
    tasks: ["Beispielwerte durch echte ersetzen", "Festlegen, was wöchentlich aktualisiert wird"],
  },
};
