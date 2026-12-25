---
name: website-effekte
description: "35 Website-Effekte und Bausteine als lauffähiger eigener Code (HTML, CSS, JS) mit Prompt und Grenzen. Nutzen, wenn eine Seite lebendiger werden soll oder jemand einen Effekt nennt."
---

# Website-Effekte mit Code

Jeder Effekt ist eine Datei, die allein läuft. Alles ist selbst geschrieben, ohne Bibliotheken, Bilder oder Schriften von außen. Es gibt also keine fremden Lizenzen. Die Ideen zu einem Teil stammen aus Kurzvideos, der Code nicht.

## So nutzt du es
1. Höchstens zwei auffällige Effekte je Seite wählen. Der Effekt muss etwas erklären oder zum Handeln führen.
2. Die Datei lesen und drei Teile übernehmen: `<style id="effekt-css">`, den Block `[data-effekt="…"]`, `<script id="effekt-js">`. Die Farbvariablen aus `<style id="basis">` an die eigene Marke anpassen.
3. Elemente mit `data-bild` bekommen echte eigene Bilder (als `background-image` oder `img`).
4. Beispieltexte ersetzen. Nichts erfinden (keine falschen Zahlen, Stimmen oder Kunden).
5. Prüfen: 390 px breit ohne seitliches Scrollen, Bedienung mit Finger und Tastatur, „weniger Bewegung“, ohne Skript lesbar.

Liste als Daten: `effekte.json`. Warum eine Seite als Ganzes wirkt: Skill `website-wirkung`.

## Alle Effekte

### Scrollen
- **Zerlegter Stapel (Exploded View)** (`effekte/zerlegter-stapel.html`): Zeigen, woraus etwas besteht: Teile liegen als Stapel und gehen beim Scrollen auseinander. Prompt: „Zeig [Ding] als Stapel aus 4 bis 6 benannten Teilen, der sich beim Scrollen öffnet. Nur transform, ohne Bibliothek.“ Grenze: Höchstens 6 Teile mit je einer Zeile Text.
- **Titelbild mit Tiefe** (`effekte/hero-parallaxe.html`): Startbereich: Bild bewegt sich langsamer als der Text, unten läuft es in den Hintergrund aus. Prompt: „Baue einen Startbereich mit großem eigenem Bild hinter der Überschrift, das beim Scrollen langsamer mitläuft und unten in die Seitenfarbe ausläuft.“ Grenze: Bild klein halten (unter 250 KB), für hell und dunkel je eins.
- **Kippendes Bildschirmfenster** (`effekte/kipp-fenster.html`): Eine Bildschirmaufnahme liegt schräg und richtet sich beim Scrollen auf. Prompt: „Zeig eine echte Aufnahme meiner App in einem Fensterrahmen, der leicht nach hinten gekippt ist und sich beim Scrollen gerade stellt.“ Grenze: Nur ein Fenster pro Seite, echte Aufnahme statt Attrappe.
- **Gegenläufige Laufbänder** (`effekte/laufbaender.html`): Zwei große Textzeilen ziehen beim Scrollen in Gegenrichtungen, z. B. Partner oder Stichworte. Prompt: „Zwei große Zeilen mit [Stichworten], die sich beim Scrollen gegeneinander verschieben.“ Grenze: Reine Zierde, nichts Wichtiges nur dort nennen.
- **Nach und nach aufgehen** (`effekte/aufgehen.html`): Karten erscheinen versetzt, wenn sie ins Bild kommen. Prompt: „Lass die Karten beim Hineinscrollen leicht versetzt von unten erscheinen. Ohne Skript und bei weniger Bewegung sofort sichtbar.“ Grenze: Nur einmal je Element, kurz halten.
- **Scroll-Geschichte mit stehendem Bild** (`effekte/scroll-geschichte.html`): Links Schritte, rechts bleibt ein Bild stehen und wechselt je Schritt. Am Handy steht das Bild unter jedem Schritt. Prompt: „Erzähl [Ablauf] in 4 bis 6 Schritten; das Bild bleibt stehen und wechselt passend zum Schritt. Am Handy Bild unter dem Text.“ Grenze: Braucht je Schritt ein echtes Bild.
- **Seitliche Rolle beim Scrollen** (`effekte/seitliche-rolle.html`): Auf großen Bildschirmen bleibt der Abschnitt stehen und die Beispiele ziehen seitlich durch; am Handy normal wischen. Prompt: „Zeig [Beispiele] als seitliche Reihe, die am PC beim Scrollen durchläuft und am Handy gewischt wird.“ Grenze: Nur einmal je Seite, sonst nervt es.
- **Dither-Explosion** (`effekte/dither-explosion.html`, braucht Skript): Ein Bild aus Punkten platzt beim Scrollen in Lichtstrahlen. Prompt: „Zeig [Zahl oder Logo] als Punktraster, das beim Scrollen in Strahlen auseinanderfliegt und zurückkommt. Für Countdown oder Ankündigung.“ Grenze: Canvas nötig; Inhalt zusätzlich als Text nennen.

### Navigation
- **Navigation mit Lesefortschritt** (`effekte/lese-navigation.html`, braucht Skript): Feste Leiste, die beim Scrollen milchig wird, den Fortschritt zeigt und den aktuellen Abschnitt markiert. Prompt: „Baue eine feste Navigation mit Milchglas nach dem ersten Scrollen, dünnem Fortschrittsbalken und markiertem aktuellem Abschnitt. Am Handy seitlich wischbar.“ Grenze: Höchstens 7 Punkte.
- **Schwebende Glasleiste mit Hauptknopf** (`effekte/glas-leiste.html`): Untere Leiste fürs Handy: Glas, Spotlight auf dem aktiven Eintrag, große Aktion in der Mitte (nur CSS). Prompt: „Baue eine schwebende untere Leiste mit Glas-Effekt, Text unter den Symbolen und einer großen Hauptaktion in der Mitte.“ Grenze: Höchstens 5 Einträge, immer mit Text.

### Aufbau
- **Heute gegen mit uns** (`effekte/heute-neu.html`): Zeilenweiser Vergleich: links das bekannte Problem, rechts die Lösung. Am Handy gestapelt mit Beschriftung. Prompt: „Baue einen Vergleich in Zeilen: Anlass, so ist es heute, so ist es mit [Angebot]. Am Handy untereinander mit kleinen Überschriften.“ Grenze: Höchstens 5 Zeilen, ehrlich bleiben.
- **Fließende Ablauflinie** (`effekte/fluss-linie.html`): Drei Stationen mit laufender Strichlinie dazwischen. Prompt: „Zeig den Weg von [Start] über [Mitte] zu [Ziel] mit fließenden Linien.“ Grenze: Zierde; der Text daneben erklärt es auch ohne.
- **Zehn Seitenaufbauten** (`effekte/seitenaufbauten.html`): Schaubild gängiger Layouts mit CSS grid-template-areas zum Übernehmen. Prompt: „Baue die Seite im Aufbau [Z-Muster, Magazin, …] mit grid-template-areas; am Handy eine Spalte.“ Grenze: Am Handy immer eine Spalte.

### Antippen
- **Vorher-Nachher-Regler** (`effekte/vorher-nachher.html`): Trennlinie ziehen: links Skizze oder Vorher, rechts Ergebnis. Prompt: „Zwei deckungsgleiche Bilder übereinander mit Regler zum Vergleichen, mit Finger und Tastatur bedienbar.“ Grenze: Beide Bilder gleich groß.
- **Antippbare Auswahl mit Antwort** (`effekte/antipp-auswahl.html`): Ein paar Knöpfe, darunter erscheint die passende Erklärung; ganz ohne Skript. Prompt: „Lass mich zwischen [Möglichkeiten] antippen; darunter steht sofort, was dann passiert, mit kleinen Schritt-Schildern.“ Grenze: 2 bis 3 Möglichkeiten (sonst Regel ergänzen).
- **Reiter und Suche über Karten** (`effekte/such-kacheln.html`): Viele Funktionen ohne lange Liste: Bereiche als Reiter, dazu Suche, Details zum Aufklappen. Prompt: „Zeig alle Leistungen als Karten mit Bereichs-Reitern und Suchfeld; Details klappen auf.“ Grenze: Lohnt ab etwa 12 Einträgen.
- **Leitungen von der Mitte** (`effekte/leitungs-karte.html`, braucht Skript): Eine Mitte, viele Verbindungen; die gewählte Leitung läuft. Prompt: „Zeig [Mitte] mit Knöpfen darunter, verbunden durch geschwungene Linien; die angetippte Linie fließt.“ Grenze: Höchstens 8 Knöpfe.
- **Gerätewechsler** (`effekte/geraete-wechsler.html`): Ein Rahmen verformt sich zwischen Handy, Tablet und PC; ganz ohne Skript. Prompt: „Zeig meine Seite in einem Rahmen, den man zwischen Handy, Tablet und PC umschalten kann, mit weichem Größenwechsel.“ Grenze: Je Gerät am besten ein eigenes echtes Bild.
- **Regeln als Schalter** (`effekte/schalter-regeln.html`): Automationen als Zeilen mit großem Schalter. Prompt: „Zeig Wenn-dann-Regeln als Liste mit Schaltern zum Antippen.“ Grenze: Echte Checkboxen mit role=switch lassen.
- **Bild-Akkordeon** (`effekte/bild-akkordeon.html`): Ein Bild klappt breit auf, die anderen rücken zusammen; ganz ohne Skript. Prompt: „Zeig 4 Bilder nebeneinander; das angetippte klappt breit auf. Mit Finger und Tastatur.“ Grenze: 3 bis 5 Bilder; Beschriftung kurz.

### Maus
- **Bento-Kacheln mit Zeigerlicht** (`effekte/bento-licht.html`): Unterschiedlich große Kacheln; ein weiches Licht folgt der Maus. Prompt: „Baue ein Bento-Raster mit [Funktionen], eine breite Kachel oben, Licht folgt dem Zeiger.“ Grenze: Am Handy ohne Wirkung, muss auch so gut aussehen.
- **Knopf mit Fäden (Venom)** (`effekte/faeden-knopf.html`): Dem Knopf wachsen zähe Fäden, die dem Zeiger folgen (Gooey-Filter). Prompt: „Gib meinem wichtigsten Knopf zähflüssige Fäden, die dem Mauszeiger folgen; am Handy beim Antippen.“ Grenze: Laut: nur für einen Knopf je Seite.
- **3D-Parallaxe aus Ebenen** (`effekte/tiefen-parallaxe.html`): Ein Bild aus drei Ebenen wirkt räumlich und folgt Zeiger oder Finger. Prompt: „Mach aus meinem Titelbild (Hintergrund, Motiv, Vordergrund getrennt) ein räumliches Bild, das dem Zeiger folgt.“ Grenze: Braucht freigestellte Ebenen (PNG mit Transparenz).
- **Magnetischer Knopf** (`effekte/magnet-knopf.html`): Der wichtigste Knopf wird zum Zeiger gezogen und federt zurück. Prompt: „Mach meinen Hauptknopf magnetisch: zieht leicht zur Maus und federt zurück.“ Grenze: Nur ein Knopf; am Handy ohne Wirkung.
- **Kippende Karte** (`effekte/kipp-karte.html`): Karten kippen räumlich zum Zeiger. Prompt: „Lass die Produktkarten beim Überfahren leicht räumlich zum Zeiger kippen.“ Grenze: Höchstens 8 Grad.

### Medien
- **Video, das nur sichtbar läuft** (`effekte/sicht-video.html`, braucht Skript): Stumme Aufnahme startet beim Ansehen, hält außerhalb an und hat einen Knopf. Prompt: „Binde eine kurze stumme Bildschirmaufnahme ein, die nur sichtbar läuft, mit Standbild und Anhalten-Knopf.“ Grenze: Unter 2 MB, immer mit poster. Bei weniger Bewegung kein Autostart.
- **Flüssige Verzerrung** (`effekte/wellen-verzerrung.html`): Ein Bild wellt sich wie Wasser (SVG-Filter, kein WebGL). Prompt: „Lass mein Titelbild leicht wie unter Wasser wabern, beim Antippen stärker. Ohne Bibliothek.“ Grenze: Teuer auf alten Handys: nur ein Bild, kleine Fläche.
- **Spiral-Galerie** (`effekte/spiral-galerie.html`): Projekte kreisen langsam in einer Spirale um die Überschrift (nur CSS). Prompt: „Ordne meine Projektbilder als langsam drehende Spirale um die Überschrift an; bei weniger Bewegung als Raster.“ Grenze: Schlecht anzutippen: daneben immer eine normale Liste anbieten.
- **Partikel-Porträt** (`effekte/partikel-bild.html`, braucht Skript): Ein Bild oder Wort wird zur Punktwolke, die sich dem Zeiger ausweicht und dreht. Prompt: „Mach aus meinem Foto oder Namen eine Punktwolke, die leicht im Raum dreht und dem Finger ausweicht.“ Grenze: Braucht Skript und Akku; Punkte unter 4000 halten. Fotos nur von derselben Adresse (sonst gesperrt).
- **ASCII-Animation** (`effekte/ascii-video.html`, braucht Skript): Ein bewegtes Bild wird Bild für Bild aus Textzeichen gezeichnet. Prompt: „Zeichne mein kurzes Video (oder eine Form) live als ASCII-Zeichen im Terminal-Look.“ Grenze: Braucht Skript; unter 100 Spalten bleiben. Für Vorleser mit aria-label beschreiben.

### Spielerei
- **Zeichnung wird 3D** (`effekte/zeichnen-3d.html`, braucht Skript): Besucher zeichnet Linien und dreht sie als räumliches Modell (Canvas 2D, ohne Bibliothek). Prompt: „Baue eine Zeichenfläche, aus deren Linien auf Knopfdruck ein drehbares 3D-Modell wird.“ Grenze: Kein echtes 3D, reine Extrusion; für Demos.
- **Beat-Pult** (`effekte/beat-pult.html`, braucht Skript): Kleines Instrument mit Raster und Tempo (Web Audio, ohne Dateien). Prompt: „Baue ein kleines Beat-Pult mit 4 Spuren, 8 Schlägen und Tempo-Regler.“ Grenze: Ton erst nach Antippen; nur wo es zum Thema passt.
- **Ablauf, der sich selbst erzählt** (`effekte/kette-protokoll.html`, braucht Skript): Ein Auftrag antippen, die Schritte erscheinen nacheinander. Prompt: „Spiel den Ablauf [Bestellung, Anmeldung …] als Liste nach, deren Zeilen nacheinander erscheinen.“ Grenze: Als Beispiel kennzeichnen, keine echten Daten vortäuschen.
- **Per Satz umbauen** (`effekte/satz-umbau.html`, braucht Skript): Besucher tippt Sätze an und sieht die Vorschau sich ändern. Prompt: „Zeig eine kleine Vorschau, die sich ändert, wenn man Befehle wie „Mach es heller“ antippt, mit Rückgängig.“ Grenze: Gespielt; ehrlich so benennen.

### Formular
- **Code-Eingabe mit Zuständen** (`effekte/code-eingabe.html`): Sechs Ziffern in zwei Gruppen, SMS-Vorschlag, automatisch absenden, falsch und richtig sichtbar. Prompt: „Baue eine Code-Eingabe (3 + 3 Ziffern), die nach der letzten Ziffer selbst prüft, „Falscher Code“ rot zeigt und bei Erfolg einen Haken.“ Grenze: Die Prüfung gehört auf den Server; die Demo nimmt 123456.
