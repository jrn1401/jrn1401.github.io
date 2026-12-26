# KI-System ohne feste Bindung an einen Anbieter

Aus einem Kurzvideo (Datei 216, @patrickblumenschein, „Tag 31 von 100“). Aussagen aus dem Video, mit dem Stand vom 25.12.2026 nur dort geprüft, wo es dabeisteht.

## Das Problem
Arbeitest du nur in der Oberfläche eines Anbieters, liegen Wissen über dich, Kunden, Preise, Ton, Projekte, Skills und Konnektoren dort. Wird der Anbieter teurer oder ein anderes Modell besser, richtest du alles neu ein.

## Schritt 1: ein Ordner, den jede KI lesen kann („Second Brain“)
| Ordner | Beispieldateien | Inhalt |
|---|---|---|
| Wissen | ueber-mich.md, preise.md, kunden.md, schreibstil.md | wer du bist, was etwas kostet, für wen, in welchem Ton |
| Workflows | angebot.md, rechnung.md, newsletter.md, wochenplan.md | Abläufe Schritt für Schritt |
| Skills | SKILL.md | Anleitung, die die KI lädt, z. B. Angebot: 1. Projekt lesen, 2. Preis nachsehen, 3. Lieferzeit nennen, 4. fester Schlusssatz |

Alles sind Textdateien. Im Video lesen Claude Code und Codex denselben Ordner und kommen auf denselben Preis und dieselbe Lieferzeit.

In Nexus: Der Creator Vault ist dieser Stand, jede verbundene KI liest ihn.

## Schritt 2: Konnektoren an einer Stelle bündeln
Vorschlag im Video: Composio. Gmail, Kalender, Notion, Slack und Drive einmal dort verbinden, dann in Claude, ChatGPT oder Gemini CLI nur eine MCP-Adresse eintragen (https://connect.composio.dev/mcp).

Geprüft am 25.12.2026 auf composio.dev: kostenlos 10.000 Werkzeugaufrufe im Monat (die Startseite nennt an anderer Stelle 100.000), bezahlt 18 $ je Person angekündigt. **Composio speichert die Zugänge zu deinen Konten verschlüsselt in der eigenen Cloud und kann damit handeln.** Vorher überlegen, ob du das willst.

## Schritt 3: eine Oberfläche für mehrere KIs
Im Video: T3 Code. Aufgaben an Modelle verschiedener Anbieter (Gemini, Muse, Codex, Claude) gleichzeitig, alle mit demselben Wissen. Geprüft am 25.12.2026 auf GitHub: MIT-Lizenz, kostenlos, nutzt deine vorhandenen Anmeldungen.

Beispiel aus dem Video: Claude schreibt ein Angebot, Codex prüft ein altes und korrigiert Preis und Lieferzeit anhand des Ordners.

## Wo die Bindung entsteht
In der Oberfläche eines Anbieters liegen nach einiger Zeit: Chats, Projekte, Gedächtnis, Skills und Konnektoren. Alles, was im eigenen Ordner steht, zieht beim Wechsel mit, der Rest nicht.
