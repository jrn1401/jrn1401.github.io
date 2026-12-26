# Roblox-Spiel mit KI bauen

Von der Idee bis zum Test. Du brauchst Roblox Studio (kostenlos) und eine KI. Die Angaben zu den Werkzeugen stammen aus den Seiten der Anbieter, Stand 24.12.2026. Nichts davon wurde hier ausprobiert.

## Der Ablauf

1. Idee in drei Sätzen: Was macht man, warum kommt man wieder, was ist die kleinste spielbare Version?
2. Plan: in kleine Schritte zerlegen, je Schritt ein prüfbares Ziel.
3. Wissen sammeln: Spielregeln, Ideen und Technik-Notizen in den Creator Vault (draw/#/vault). Verbundene KIs lesen dort mit.
4. Bauen: immer nur ein Schritt, danach im Playtest prüfen.
5. Fehler: Meldung aus der Ausgabe kopieren, Ursache suchen lassen, dann erst ändern.
6. Modelle und Oberfläche: Blender für 3D, Figma für Menüs.

## Claude mit Roblox Studio verbinden

Roblox Studio bringt selbst einen MCP-Server mit. In Studio den Assistant öffnen, dann … > Manage MCP Servers > „Enable Studio as MCP server“. Unter „Quick connect“ Claude Code oder Claude Desktop einschalten, danach beide neu starten. Ein grüner Punkt zeigt, dass es steht.

Anleitung: https://create.roblox.com/docs/studio/mcp

Vorsicht: Eine verbundene KI kann jedes Spiel lesen und ändern, das du in Studio öffnen kannst, nicht nur das offene. Verbinde nur Programme, denen du traust, und sichere vorher eine Kopie.

## Werkzeuge und Kosten

- Creator Vault (statt Obsidian): steckt in Nexus. Obsidian-Ordner abgleichen, Markdown einlesen und als ZIP ausgeben geht dort auch.
- GitHub: hält Versionen deiner Skripte. Die KI braucht dafür einen Zugangsschlüssel (Token). Gib ihn nie in einen Chat ein, sondern nur in die Einstellung des Programms. https://github.com/github/github-mcp-server
- Context7: aktuelle Doku zu Bibliotheken. Kostenlos 1.000 Abfragen im Monat, mit Konto und Schlüssel; deine Fragen gehen an deren Server. https://context7.com/docs/plans-pricing
- Figma: liest deine Entwürfe. Im kostenlosen Tarif nur 20 Lese-Aufrufe im Monat. https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/
- Blender: kostenlos, ab Version 4.2. Der Connector braucht Claude Desktop, im Browser geht er nicht. Er führt Python in deiner offenen Datei aus, also vorher speichern. https://claude.com/resources/tutorials/using-the-blender-connector-in-claude
- Superpowers: Plugin für Claude Code mit festem Ablauf (planen, bauen, testen). Verbraucht mehr. https://github.com/obra/superpowers

## Fertige Aufträge

Planen:

```
Ich baue ein Roblox-Spiel. Idee: [in 3 Sätzen].
Stell mir höchstens 3 Fragen. Zerlege es dann in kleine Schritte, jeder mit einem Ziel, das ich im Playtest prüfen kann.
Beginne mit der kleinsten spielbaren Version. Schreib noch keinen Code.
```

Einen Schritt bauen:

```
Baue nur Schritt [Nummer] aus dem Plan. Sieh zuerst nach, was im Spiel schon da ist.
Prüfe unsichere Roblox-Funktionen in der aktuellen Doku auf create.roblox.com.
Alles, was Punkte, Geld oder Gegenstände ändert, entscheidet der Server, nie der Client.
Sag mir am Ende, wie ich es im Playtest prüfe, und was du nicht testen konntest.
```

Fehler suchen:

```
Im Playtest passiert das: [was du siehst]. Erwartet: [was passieren soll].
Ausgabe: [Fehlermeldung einfügen]
Stell den Fehler erst nach, nenn die Ursache, dann ändere so wenig wie möglich.
```

Menü nach Entwurf:

```
Baue dieses Menü in Roblox Studio nach: [Figma-Link oder Bild].
Übernimm Aufbau, Farben und Abstände. Es muss am Handy und am PC passen (Scale statt Offset).
```

3D-Modell:

```
Schreib ein Blender-Python-Skript, das [Gegenstand] als Low-Poly-Modell erzeugt.
Ursprung unten mittig, wenige Dreiecke, ein Material je Farbe. Danach als FBX exportieren.
Sag mir, was ich beim Import in Roblox Studio prüfen muss.
```

## Du hast nur den Browser oder das Handy

Dann planst und schreibst du mit dem Nexus-Chat oder deiner KI und fügst die Skripte selbst in Studio am PC ein. Die Verbindung zu Studio, Blender und Claude Code läuft nur am PC.
