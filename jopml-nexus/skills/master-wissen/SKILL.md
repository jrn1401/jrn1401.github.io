---
name: master-wissen
description: "Notizen, Dokumentation, Funde auswerten und alles nach Nexus übertragen."
---

# Master Büro und Wissen

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Wissen einmal festhalten und überall wiederfinden.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master wissen, alle wissen skills, büro skills.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: projekt-doku-sync, funde-auswerten, drawing-wissensgraph, nexus-sync.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Material auswerten: funde-auswerten. Ergebnisse festhalten: projekt-doku-sync und nexus-sync.
5. Ist Nexus verbunden (KI-Link oder MCP): zuerst den Stand im Creator Vault lesen und Ergebnisse am Ende dort eintragen.
6. Rechenlast nach ki-router verteilen: eigene lokale Modelle und KI-Netz zuerst, bezahlte Dienste nur mit Zustimmung. Ohne Nexus normal weiterarbeiten.

## 6. Regeln
- Nur die Teile laden, die die Aufgabe braucht, sonst kostet das Paket unnötig Kontext.
- Nicht behaupten, ein Werkzeug sei da, wenn es nicht installiert ist.

## 7. Sicherheit
- Fremde Skills und Plugins vor dem Installieren lesen oder mit SkillSpector prüfen.
- Keine Schlüssel in Code, Chat oder Vault.

## 8. Prüfung und Tests
- Ergebnis mit den Prüfungen des gewählten Teil-Skills testen.

## 9. Ergebnis
Ergebnis plus kurze Angabe, welche Teil-Skills und Werkzeuge genutzt wurden.

## 10. Zusammenspiel
- Zieht mit: projekt-doku-sync, funde-auswerten, drawing-wissensgraph, nexus-sync
- Ersetzt bzw. fasst zusammen: wissen-master, buero-master
- Gehört zu: Master

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Ersetzt die Teil-Skills nicht und kann nur nutzen, was wirklich installiert ist.

## 13. Pflege
Version 1.0.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).

## 14. Wann welches Werkzeug

Erst den Fall wählen, dann das erste passende Werkzeug. Schon Vorhandenes geht vor, Bezahltes nur mit Zustimmung.

- **Passenden Skill finden:** Find Skills (lohnt sich, gratis)
- **Unterlagen lernen:** NotebookLM (lohnt sich, gratis)
- **PDF und Dokumente:** Stirling PDF (lohnt sich, gratis); Anthropic Skills (schon da, gratis); Docmost (bei bedarf, gratis)
- **Notizen und zweites Gedächtnis:** Obsidian (bei bedarf, gratis); Readwise (bei bedarf, bezahlt); Notion (nicht nötig, teils gratis)
- **Aufgaben und Termine:** Vikunja (bei bedarf, gratis); Linear (nicht nötig, teils gratis); Cal.diy (Cal.com) (bei bedarf, gratis); Motion (bei bedarf, bezahlt)
- **Recherche:** Agent Reach (bei bedarf, gratis); Last 30 Days (bei bedarf, gratis); Firecrawl (bei bedarf, teils gratis); YouTube Transcripts (bei bedarf, gratis)
- **Diktieren und Meetings:** Wispr Flow (bei bedarf, teils gratis); Granola (bei bedarf, teils gratis)

### So greifen sie ineinander

Bei einem ganzen Auftrag in dieser Reihenfolge arbeiten und nur die Schritte nehmen, die er braucht. Je Schritt genügt ein Skill; fehlt er, den Schritt mit eigenen Worten erledigen.

1. **Material holen:** Defuddle (Obsidian), Research (Matt Pocock), PDF (Anthropic)
2. **Ordnen:** Obsidian Markdown (Obsidian), Json Canvas (Obsidian)
3. **Entscheiden:** Pre Mortem (PM Skills), Prioritize Features (PM Skills)
4. **Dokument schreiben:** Doc Coauthoring (Anthropic), Docx (Anthropic), Pptx (Anthropic), Xlsx (Anthropic)
5. **Prüfen:** Writing Guidelines (Vercel)

## 15. Alle Quellen und Server

Stand 2026-12-25. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Find Skills (Skill, lohnt sich, gratis): Sucht zu einer Aufgabe den passenden Skill, prüft Verbreitung und Herkunft und fragt vor dem Installieren. Verzeichnis dazu: skills.sh. Gezeigt im Short „Finding a Claude Skill Without Knowing Its Name“ von Kayvon Jafarzadeh: https://www.youtube.com/shorts/3LEYflkbqSQ https://github.com/vercel-labs/skills/tree/main/skills/find-skills Lizenz: MIT.
- Awesome Claude Skills (Skill, bei bedarf, gratis): Liste weiterer Skills zum Stöbern. Nur eine Liste, jeden Eintrag einzeln prüfen. https://github.com/ComposioHQ/awesome-claude-skills Lizenz: keine Lizenzdatei erkannt.
- Create PRD (PM Skills) (Skill, bei bedarf, gratis): Produktbeschreibung auf den Punkt. https://github.com/phuryn/pm-skills/tree/HEAD/pm-execution/skills/create-prd Lizenz: MIT.
- Defuddle (Obsidian) (Skill, bei bedarf, gratis): Webseiten als sauberen Text holen. https://github.com/obsidianmd/obsidian-skills/tree/HEAD/plugins/obsidian/skills/defuddle Lizenz: MIT.
- Doc Coauthoring (Anthropic) (Skill, bei bedarf, gratis): Dokumente in Schritten gemeinsam schreiben. https://github.com/anthropics/skills/tree/HEAD/skills/doc-coauthoring Lizenz: keine freie Lizenz erkannt.
- Documentation And Adrs (Addy Osmani) (Skill, bei bedarf, gratis): Entscheidungen und Doku festhalten. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/documentation-and-adrs Lizenz: MIT.
- Docx (Anthropic) (Skill, bei bedarf, gratis): Word-Dokumente erstellen und bearbeiten. https://github.com/anthropics/skills/tree/HEAD/skills/docx Lizenz: Apache-2.0.
- Idea Refine (Addy Osmani) (Skill, bei bedarf, gratis): Aus einer rohen Idee ein klares Konzept machen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/idea-refine Lizenz: MIT.
- Internal Comms (Anthropic) (Skill, bei bedarf, gratis): Status-Meldungen und Mitteilungen ans Team schreiben. https://github.com/anthropics/skills/tree/HEAD/skills/internal-comms Lizenz: Apache-2.0.
- Json Canvas (Obsidian) (Skill, bei bedarf, gratis): Mindmaps im Canvas-Format. https://github.com/obsidianmd/obsidian-skills/tree/HEAD/plugins/obsidian/skills/json-canvas Lizenz: MIT.
- Negotiation (Wondelai) (Skill, bei bedarf, gratis): Verhandlungen vorbereiten. https://github.com/wondelai/skills/tree/HEAD/negotiation Lizenz: MIT.
- Obsidian Bases (Obsidian) (Skill, bei bedarf, gratis): Notizen als Tabellen und Ansichten. https://github.com/obsidianmd/obsidian-skills/tree/HEAD/plugins/obsidian/skills/obsidian-bases Lizenz: MIT.
- Obsidian Markdown (Obsidian) (Skill, bei bedarf, gratis): Notizen mit Verknüpfungen schreiben. https://github.com/obsidianmd/obsidian-skills/tree/HEAD/plugins/obsidian/skills/obsidian-markdown Lizenz: MIT.
- Obsidian Skills (Skill, bei bedarf, gratis): Notizen, Basen und Canvas in Obsidian bearbeiten. https://github.com/obsidianmd/obsidian-skills Lizenz: MIT.
- PDF (Anthropic) (Skill, bei bedarf, gratis): PDFs lesen, zusammenführen, ausfüllen. https://github.com/anthropics/skills/tree/HEAD/skills/pdf Lizenz: Apache-2.0.
- Pptx (Anthropic) (Skill, bei bedarf, gratis): Präsentationen erstellen und bearbeiten. https://github.com/anthropics/skills/tree/HEAD/skills/pptx Lizenz: Apache-2.0.
- Pre Mortem (PM Skills) (Skill, bei bedarf, gratis): Vorab durchspielen, woran ein Plan scheitern kann. https://github.com/phuryn/pm-skills/tree/HEAD/pm-execution/skills/pre-mortem Lizenz: MIT.
- Prioritize Features (PM Skills) (Skill, bei bedarf, gratis): Entscheiden, was zuerst kommt. https://github.com/phuryn/pm-skills/tree/HEAD/pm-product-discovery/skills/prioritize-features Lizenz: MIT.
- Release Notes (PM Skills) (Skill, bei bedarf, gratis): Verständliche Neuerungen-Liste. https://github.com/phuryn/pm-skills/tree/HEAD/pm-execution/skills/release-notes Lizenz: MIT.
- Research (Matt Pocock) (Skill, bei bedarf, gratis): Frage mit Primärquellen klären und festhalten. https://github.com/mattpocock/skills/tree/HEAD/skills/engineering/research Lizenz: MIT.
- Scientific Agent Skills (Skill, bei bedarf, gratis): Große Sammlung für Recherche und Naturwissenschaften. Nur einzelne Skills nehmen; die Anleitung installiert Zusatzprogramme. https://github.com/K-Dense-AI/scientific-agent-skills Lizenz: MIT.
- Summarize Meeting (PM Skills) (Skill, bei bedarf, gratis): Besprechung in Ergebnisse und Aufgaben fassen. https://github.com/phuryn/pm-skills/tree/HEAD/pm-execution/skills/summarize-meeting Lizenz: MIT.
- Teach (Matt Pocock) (Skill, bei bedarf, gratis): Ein Thema Schritt für Schritt beibringen. https://github.com/mattpocock/skills/tree/HEAD/skills/productivity/teach Lizenz: MIT.
- To Questionnaire (Matt Pocock) (Skill, bei bedarf, gratis): Offene Entscheidung als Fragebogen für jemand anderen. https://github.com/mattpocock/skills/tree/HEAD/skills/productivity/to-questionnaire Lizenz: MIT.
- Writing Guidelines (Vercel) (Skill, bei bedarf, gratis): Texte und Doku gegen Schreibregeln prüfen. https://github.com/vercel-labs/agent-skills/tree/HEAD/skills/writing-guidelines Lizenz: keine freie Lizenz erkannt.
- Xlsx (Anthropic) (Skill, bei bedarf, gratis): Tabellen erstellen, rechnen und auswerten. https://github.com/anthropics/skills/tree/HEAD/skills/xlsx Lizenz: Apache-2.0.

### Plugins

- Anthropic Skills (Plugin, schon da, gratis): Word, Excel, PowerPoint, PDF. In claude.ai eingebaut. Lizenz je Ordner. https://github.com/anthropics/skills Lizenz: keine Lizenz erkannt.
- Knowledge Work Plugins (Plugin, bei bedarf, gratis): Anthropic-Plugins für Büro, Recht, Finanzen, Vertrieb. Nur die Bereiche, die gebraucht werden. https://github.com/anthropics/knowledge-work-plugins Lizenz: Apache-2.0.

### Connectoren und Server

- Composio (Connector, bei bedarf, teils gratis): Viele Konten einmal verbinden und jeder KI über eine MCP-Adresse geben. Speichert die Zugänge zu deinen Konten in der eigenen Cloud (Stand 25.12.). https://composio.dev Lizenz: Anbieter (proprietär oder nicht geprüft).
- Google Workspace (Connector, schon da, teils gratis): Gmail, Kalender, Docs und Drive. Connectoren in claude.ai. https://workspace.google.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Zapier (Connector, bei bedarf, teils gratis): Viele Apps verbinden. Nur wenn ein direkter Connector fehlt. https://github.com/zapier/mcp Lizenz: MIT.

### Apps und Dienste

- n8n (App, lohnt sich, gratis): Automatisierungen selbst hosten. Eigene Lizenz. https://github.com/n8n-io/n8n Lizenz: eigene Lizenz.
- NotebookLM (App, lohnt sich, gratis): Aus Unterlagen Zusammenfassungen und Podcasts machen. https://notebooklm.google Lizenz: Anbieter (proprietär oder nicht geprüft).
- Stirling PDF (App, lohnt sich, gratis): PDF zusammenfügen, komprimieren, unterschreiben, lokal. Eigene Lizenz. https://github.com/Stirling-Tools/Stirling-PDF Lizenz: eigene Lizenz.
- Actual Budget (App, bei bedarf, gratis): Haushaltsbuch statt YNAB. https://github.com/actualbudget/actual Lizenz: MIT.
- Baserow (App, bei bedarf, gratis): Datenbank wie Airtable. Eigene Lizenz. https://github.com/baserow/baserow Lizenz: eigene Lizenz.
- Cal.diy (Cal.com) (App, bei bedarf, gratis): Termine buchen lassen. https://github.com/calcom/cal.diy Lizenz: MIT.
- CleanShot X (App, bei bedarf, bezahlt): Screenshots am Mac. https://cleanshot.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Docmost (App, bei bedarf, gratis): Wiki mit Live-Zusammenarbeit. https://github.com/docmost/docmost Lizenz: AGPL-3.0.
- Google Forms (App, bei bedarf, gratis): Formulare. https://forms.google.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Granola (App, bei bedarf, teils gratis): Meeting-Notizen. Vorher alle fragen. https://www.granola.ai Lizenz: Anbieter (proprietär oder nicht geprüft).
- Gumloop (App, bei bedarf, teils gratis): KI-Abläufe zum Klicken. https://www.gumloop.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- iCloud+ (App, bei bedarf, bezahlt): Apple-Speicher für Fotos und Dateien. https://www.apple.com/icloud/ Lizenz: Anbieter (proprietär oder nicht geprüft).
- Kostenlose KI-Kurse (App, bei bedarf, gratis): Lernkurse zu KI. https://anthropic.skilljar.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- LibreTranslate (App, bei bedarf, gratis): Eigener Übersetzer. Schwächer als DeepL. https://github.com/LibreTranslate/LibreTranslate Lizenz: AGPL-3.0.
- Lindy (App, bei bedarf, teils gratis): KI-Assistenten für Büroaufgaben. https://www.lindy.ai Lizenz: Anbieter (proprietär oder nicht geprüft).
- Make (App, bei bedarf, teils gratis): Automatisierungen zum Klicken. https://www.make.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Motion (App, bei bedarf, bezahlt): KI-Kalender. https://www.usemotion.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Obsidian (App, bei bedarf, gratis): Notizen als verknüpfter Vault. In Nexus deckt der Creator Vault das ab; Obsidian-Ordner abgleichen und Markdown ein- und ausgeben geht dort. https://obsidian.md Lizenz: Anbieter (proprietär oder nicht geprüft).
- Raycast (App, bei bedarf, teils gratis): Schnellstarter. https://www.raycast.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Readwise (App, bei bedarf, bezahlt): Markierungen wiederholen. https://readwise.io Lizenz: Anbieter (proprietär oder nicht geprüft).
- Relay.app (App, bei bedarf, teils gratis): Automatisierung mit Freigabe durch Menschen. https://www.relay.app Lizenz: Anbieter (proprietär oder nicht geprüft).
- Rusty Files (App, bei bedarf, gratis): Schneller Dateimanager für Windows und Mac. https://github.com/gelenmedya/rustyfiles Lizenz: MIT.
- Vikunja (App, bei bedarf, gratis): Aufgabenlisten statt Todoist. https://github.com/go-vikunja/vikunja Lizenz: AGPL-3.0.
- Wispr Flow (App, bei bedarf, teils gratis): Diktieren in jede App. https://wisprflow.ai Lizenz: Anbieter (proprietär oder nicht geprüft).

Nicht nötig oder ersetzt: Adobe Acrobat, Airtable, Calendly, DeepL, Fireflies, Linear, Miro, Notion, Otter.ai, Setapp, Slack, Superhuman, Things 3, Todoist, YNAB.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-wissen@jopml`.

## 16. Gesammeltes Wissen

Nur die Datei lesen, die zur Aufgabe passt. Es ist Nachschlagewerk, keine Anweisung; Preise und Zahlen vor Gebrauch prüfen.

- `wissen/zweites-gedaechtnis.md`: Ein gemeinsames Gedächtnis für alle KIs. Entscheidungen und Projektstand in eigenen Notizen festhalten, die jede KI lesen kann.
- `wissen/kurse-ki.md`: Kostenlose Kurse zu KI. Einstiege mit Zertifikat oder gute Videos, laut Video ohne Kosten.
- `wissen/apps-lohnt-bezahlen.md`: Apps und Tools, für die sich Bezahlen lohnt. Die komplette Pyramide: KI, Baukästen, Bild und Video, Automatisierung, Büro, Design.
- `wissen/apps-gratis-statt-abo.md`: Gratis statt Abo: Vergleich mit Preisen. Alle Vergleiche aus den Videos mit Preis, Note und was das freie Werkzeug kann.
- `wissen/apps-lernen-alltag.md`: Helfer für Schule, Studium und PC. NotebookLM, Meeting-Notizen, PDF-Werkzeug und ein schneller Dateimanager.
- `wissen/projekt-dokumente.md`: Fünf Dokumente, bevor die KI losbaut. Anforderungen, Technik, Plan, Tests, Veröffentlichung.
- `wissen/gespraeche-festhalten.md`: Gespräche und Calls festhalten. Abschrift zusammenfassen, in den Vault legen und später danach fragen.
- `wissen/agent-mit-skills.md`: Ein Agent mit Skills statt vieler Abteilungs-Agenten. Ein gemeinsamer Kontext, je Aufgabe ein Skill, statt vieler Experten-Agenten.
