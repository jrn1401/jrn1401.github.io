---
name: website-bauen
description: "Plant und baut Websites, Landingpages und Infoseiten: Seitenaufbau, Titelbild, Farben, Navigation, Bewegung, Baukästen und Prüfung. Nutzen, wenn eine Seite neu entsteht oder überarbeitet wird."
---

# Websites und Infoseiten bauen

## 1. Vorher klären
Für wen ist die Seite, was soll man dort tun, welche Inhalte gibt es wirklich? Fehlt etwas, Platzhalter sichtbar kennzeichnen, nie Zahlen oder Zitate erfinden.

Nicht einfach „Bau mir eine Website“ abarbeiten. In sechs Schritten vorgehen und Fehlendes erfragen:
1. **Material:** Fotos, Logo, Texte, Preise, Öffnungszeiten.
2. **Besucher:** Wer kommt, was sucht die Person, was soll sie tun?
3. **Design:** Farben, Schrift, Vorbilder. Kein Standardaufbau aus lila Verlauf und drei Kacheln.
4. **Recht:** Impressum, Datenschutz, Bildrechte.
5. **Online:** Domain, Hosting, HTTPS, Formular wirklich abschicken und prüfen.
6. **Google:** siehe Abschnitt 9.

## 2. Aufbau wählen
| Ziel | Aufbau |
|---|---|
| Ein Knopf zählt | Z-Muster |
| Produktstart, Anmeldung | großer Einstieg |
| Lesen | eine Spalte oder F-Muster |
| Doku, Verwaltung | zwei Spalten |
| Galerie, Angebote | Raster oder Masonry |
| Funktionen zeigen | Bento-Kacheln |
| Bild gegen Text, Vergleich | geteilter Bildschirm |
| Mehrere Beiträge | Magazin |
| App | Holy Grail |
| Portfolio | asymmetrisch |

## 3. Titelbild
Eine Vorlage wählen: ruhiger Hero (Zeile, Nutzen, ein Satz, Haupt- und Nebenknopf), echtes Produktbild, Foto mit großer Schrift und Akzentzeile, Riesenwort, weicher Verlauf mit einem farbigen Wort, Logo-Wolke, Gegenüberstellung mit Preis und Prüfdatum, Illustration mit drei Spalten.
Überschrift am Handy höchstens drei Zeilen. Nur Bilder mit Lizenz.

## 4. Stil
Reihenfolge bei neuem Design: zwei bis drei Vorbilder mit Bildschirmfoto und dem, was genau gefällt; mehrere Entwürfe bauen und einen wählen; daraus `DESIGN.md` (Schriften, Farben, Verläufe, Abstände); bauen, Bildschirmfoto machen, mit `DESIGN.md` vergleichen, nachbessern. Vorbilder nicht kopieren (keine fremden Logos, Texte, Bilder).

- Eine Akzentfarbe nur für Aktionen. Vorhandene Marke geht vor.
- Verläufe zur Wahl: `#EEF1F6→#A9B4C6` ruhig, `#FFE3CC→#EE7D52` warm, `#E3E9D6→#5F7A52` Natur, `#8D99AE→#23253A` dunkel.
- Höchstens ein Trend je Seite: Liquid Glass, Bento, Riesenschrift oder Soft 3D.

## 5. Navigation und Bewegung
Feste, ruhige Leiste oben; am Handy unten mit Text unter den Symbolen. Bewegung sparsam: Scroll Reveal einmal, Hover-Feedback, höchstens ein Effekt wie Magnetic Button. `prefers-reduced-motion` beachten.

Effekte beim Namen nennen (Exploded View, Before/After, Image Accordion, 3D Parallax, Dither Explosion), höchstens zwei je Seite und nur, wenn sie etwas erklären. Am Handy prüfen, bei „weniger Bewegung“ und ohne Skript bleibt alles lesbar.

## 6. Baukasten oder selbst bauen
| Weg | Wann |
|---|---|
| Framer | hübsche Infoseite ohne Code |
| v0 | einzelne Oberflächen als Entwurf |
| Lovable, Bolt, Replit | schneller App-Prototyp |
| Selbst (HTML/CSS/JS) | Nexus, eigene Projekte, volle Kontrolle |
Vor dem Buchen Preis, Export des Codes und Datenschutz prüfen. Nichts Kostenpflichtiges ohne OK.

## 7. Verkaufen
Zahlungen und Abos über Stripe (Checkout und Billing). Preise, Kündigung und Widerruf sichtbar, Schlüssel nur auf dem Server.

## Login und Code-Eingabe
Eine Überschrift, eine Hauptaktion. Ecken konzentrisch (innen = außen minus Innenabstand). Zustände für Tippen, Fehler und Erfolg. Code-Feld mit `autocomplete="one-time-code"`.

## 8. Prüfen, bevor „fertig“
- Bildschirmfotos bei 390 px und am Desktop ansehen.
- Skill „ui-ohne-ki-look“ durchgehen.
- Wenn vorhanden, Impeccable als zweiten Prüfblick nutzen. Für eine einzelne Linien-Animation Hairline (MIT), sparsam.
- Lade-, Leer- und Fehlerzustand.
- Kontrast, Tastatur, Bilder mit Alt-Text.
- Bilder klein (WebP/AVIF), erst beim Scrollen laden.
- Titel, Beschreibung, Vorschaubild.
- Impressum und Datenschutz bei öffentlichen Seiten (Skill „website-compliance“).

## 9. Gefunden werden
- Je Seite eigener Titel und Beschreibung, dazu Open-Graph-Titel, -Text und -Bild.
- `robots.txt` muss im Hauptverzeichnis der Domain liegen. In einem Unterordner wird sie nicht gelesen, also auch bei GitHub-Pages-Projektseiten im Repository `<name>.github.io` anlegen. Darin die Sitemap nennen.
- Strukturierte Daten (schema.org) für Lokal, Restaurant, Veranstaltung oder Produkt, nur mit wahren Angaben.
- Lokale Geschäfte: Google-Unternehmensprofil. Seite in der Search Console anmelden.
