---
name: ui-ohne-ki-look
description: "Prüft Oberflächen und Texte auf den typischen KI-Einheitslook und behebt ihn. Nutzen beim Bauen oder Überarbeiten von Webseiten, Apps und Landingpages."
---

# UI ohne KI-Look

## Vorgehen
1. Oberfläche wirklich ansehen (Handy- und Desktop-Breite), nicht nur den Code.
2. Vorhandene Farben, Schriften und Bausteine des Projekts verwenden.
3. Diese Zeichen suchen und beheben:
   - Lila oder bunte Verläufe überall: eine Akzentfarbe, nur für Aktionen.
   - Emoji oder Funkel-Symbole in Überschriften und Knöpfen: weg, Aktion benennen.
   - Drei gleiche Karten nebeneinander: die wichtigste Funktion hervorheben.
   - Slogans ohne Inhalt („Nicht X, sondern Y“): sagen, was die App tut.
   - Viele Gedankenstriche: kurze Sätze.
   - Erfundene Zahlen, Kundenstimmen oder Logos: entfernen.
   - Terminal-Bild bei Produkten für Nicht-Programmierer: echtes Produkt zeigen.
4. Lade-, Leer- und Fehlerzustände prüfen. Außerdem: Füll-Abzeichen, unnötige Trennlinien, Rahmen um alles, Monospace und Großbuchstaben als Zierde, ungleiche Icons, schwacher Kontrast.
5. Vorher und nachher als Bildschirmfoto zeigen und sagen, was geändert wurde.

## Ablauf bei größeren Umbauten
Erst nur Befund auflisten, dann Richtung aus der vorhandenen Marke, dann in Durchgängen ändern (Abstand, Farbe, Icons, Texte, Schrift, Layout, Details, Bewegung), danach Funktionen testen. Wenn installiert, hilft das Plugin „unslop“ (github.com/heydamir/unslop).

## Grenzen
Geschmack bleibt Sache der Besitzerin oder des Besitzers. Bestehende Marken-Entscheidungen nicht ohne Auftrag ändern.

## Feinschliff und Reaktion (Prüfregeln)
- Verschachtelte Ecken: innerer Radius = äußerer Radius minus Abstand.
- Linke Kanten fluchten, Abstände auf einem 4er-Raster.
- Die wichtigste Zahl oder Aktion fällt zuerst auf; die auffälligste Farbe nur dafür.
- Dialoge: abgedunkelter Hintergrund, Fokus bleibt drin und kehrt danach zurück.
- Knöpfe reagieren beim Drücken, ohne Nachbarn zu verschieben; Auswahl wechselt sofort; Zahlen mit `font-variant-numeric: tabular-nums`.
- Bei „Weniger Bewegung“ sofort umschalten. Prüfen bei 320 und 390 px Breite und nur mit Tastatur.

