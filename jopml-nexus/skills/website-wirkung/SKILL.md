---
name: website-wirkung
description: "Warum eine Seite hochwertig wirkt: Aufbau, Schrift, Farbe, Rhythmus, echte Bilder, Bewegung und was man weglässt. Nutzen vor jeder neuen Startseite oder Infoseite."
---

# Was eine Seite hochwertig macht

Abgeleitet aus einer Infoseite, die gut ankam. Übernimm die Gründe, nicht das Aussehen: eigene Farbe, eigene Texte, eigene Bilder.

## Aufbau (in dieser Reihenfolge)
1. Ein Satz, der den Nutzen sagt, ein erklärender Absatz, zwei Knöpfe (Hauptaktion und „gleich ausprobieren“), eine Zeile zu Kosten und Daten.
2. Sofort darunter das echte Produkt, groß.
3. Heute gegen mit dir, in Zeilen aus dem Alltag der Leser.
4. Eine durchgehende Geschichte mit einem Beispiel, Schritt für Schritt, mit Ergebnis am Ende.
5. „Ich will …“: Anliegen der Leser statt Funktionsnamen.
6. Etwas zum Selbst-Ausprobieren ohne Konto.
7. Alles Weitere gesammelt zum Durchsuchen, dann Preise, Fragen, Schluss mit demselben Knopf wie oben.

## Schrift
- Eine Familie (Systemschrift reicht). Überschriften groß und eng (`clamp(34px,7vw,72px)`, `letter-spacing:-.02em`, `text-wrap:balance`), Fließtext 16 bis 19 px, Zeilen höchstens 65 Zeichen.
- Pro Abschnitt: kurze Überschrift, ein Satz darunter, dann Inhalt.

## Farbe
- Fast neutral, eine einzige Akzentfarbe für Handlung und Hervorhebung. Hell und dunkel nach Systemeinstellung, je eigene Werte, nicht einfach umgedreht.
- Kein Lila-Blau-Verlauf, keine bunten Kugeln, keine Emoji als Symbole.

## Rhythmus
- Viel Abstand zwischen Abschnitten (96 bis 140 px), innen knapp.
- Darstellungen wechseln: Text und Bild, Zeilen, Raster, stehendes Bild, seitliche Rolle. Nie dreimal dieselben drei Karten.
- Große Radien, dünne Linien, wenige weiche Schatten, überall gleich.

## Karten (Produkt, Angebot, Event)
- Alles an einer linken Kante, nichts zentriert.
- Zusammengehöriges eng gruppieren, zwischen den Gruppen mehr Abstand.
- Preis direkt neben dem Knopf, damit das Auge beides zusammen findet.

## Bilder
- Echte Aufnahmen mit Beispieldaten statt Zeichnungen oder Stockfotos, und dazuschreiben, dass es Beispiele sind.
- WebP, feste `width`/`height`, `loading="lazy"` außer beim ersten Bild; eigene Fassung für Handy und hell/dunkel.
- Videos kurz, stumm, nur wenn sichtbar.

## Bewegung
- Bewegung zeigt etwas (Ablauf, Teile, Vergleich) oder antwortet auf den Finger. Nichts wackelt nur so.
- Nur `transform` und `opacity`, ein gemeinsamer Scroll-Takt per `requestAnimationFrame`.
- Ohne Skript und bei „weniger Bewegung“ ist alles lesbar. Code dazu: Skill `website-effekte`.

## Bewusst weggelassen
Erfundene Kundenstimmen und Zahlen, Logoleisten ohne Grund, Pop-ups, Tracking, Cookie-Banner ohne Cookies, Countdown-Druck, „KI-gestützt“-Floskeln, Funktionen, die es noch nicht gibt (sonst sichtbar „Kommt bald“).

## Prompt
> Baue eine Startseite für [Angebot] für [Leser]. Nutze den Aufbau aus website-wirkung, eine Akzentfarbe [Farbe], meine echten Aufnahmen und höchstens zwei Effekte aus website-effekte. Keine erfundenen Aussagen. Prüfe am Handy, hell und dunkel.

## Prüfen
Verstehe ich nach fünf Sekunden, was das ist? Finde ich den Hauptknopf ohne Suchen? Könnte die Seite mit anderem Namen von jedem sein (dann fehlt Eigenes)?
