---
name: master-entwicklung
description: "Alles zum Programmieren an einem Einstieg: planen, bauen, testen, Datenbank, ausliefern."
---

# Master Entwicklung

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Ein Einstieg für jede Programmieraufgabe.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master entwicklung, alle programmier skills, master coding.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: jopml-entwicklung, testen-debuggen, supabase-rls, github-deploy.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Reihenfolge: jopml-entwicklung zum Bauen, testen-debuggen zum Prüfen, supabase-rls bei Datenbank, github-deploy zum Ausliefern.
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
- Zieht mit: jopml-entwicklung, testen-debuggen, supabase-rls, github-deploy
- Ersetzt bzw. fasst zusammen: entwicklung-master, coding-master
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

- **Eigenen MCP-Server bauen:** MCP Builder (Anthropic) (bei bedarf, gratis)
- **Web-App testen:** Webapp Testing (Anthropic) (lohnt sich, gratis); Agent Browser (bei bedarf, gratis)
- **Große Aufgabe erst planen:** Superpowers (lohnt sich, gratis); Task Master (bei bedarf, gratis); Skills von Matt Pocock (lohnt sich, gratis); Agent Skills von Addy Osmani (lohnt sich, gratis); Planning with Files (bei bedarf, gratis)
- **Aktuelle Doku zu Bibliotheken:** Context7 (lohnt sich, teils gratis)
- **Roblox-Spiel bauen:** Roblox Studio MCP (bei bedarf, gratis); Blender (bei bedarf, gratis); Figma (schon da, teils gratis); Game Dev Agent Skills (bei bedarf, gratis)
- **Weniger Code, weniger Verbrauch:** Ponytail (lohnt sich, gratis)
- **Code als Karte verstehen:** Graphify (bei bedarf, gratis)
- **Datenbank, Hosting, Fehler:** Supabase (schon da, teils gratis); Vercel (bei bedarf, teils gratis); Sentry (nicht nötig, teils gratis); PostHog (bei bedarf, teils gratis); Stripe (bei bedarf, teils gratis)
- **Vorlagen und Sammlungen:** Official Plugins (lohnt sich, gratis); Anthropic Skills (schon da, gratis); Awesome Claude Code (bei bedarf, gratis); Claude Code Templates (bei bedarf, gratis)

## 15. Alle Quellen und Server

Stand 2026-12-25. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Agent Skills von Addy Osmani (Skill, lohnt sich, gratis): Planen, Aufgaben schneiden, Schnittstellen, Oberflächen und Absichern als einzelne Arbeitsregeln. https://github.com/addyosmani/agent-skills Lizenz: MIT.
- Skills von Matt Pocock (Skill, lohnt sich, gratis): Ausfragen bis der Plan steht (grill-me), Test zuerst, Fehlersuche, Übergabe an den nächsten Chat. https://github.com/mattpocock/skills Lizenz: MIT.
- Webapp Testing (Anthropic) (Skill, lohnt sich, gratis): Die KI testet eine Web-App im echten Browser. https://github.com/anthropics/skills/tree/main/skills/webapp-testing Lizenz: Apache-2.0.
- Agent Browser (Skill, bei bedarf, gratis): Browser per Kommandozeile für KI-Agenten. https://github.com/vercel-labs/agent-browser Lizenz: Apache-2.0.
- Archify (Skill, bei bedarf, gratis): Aus Idee oder Code ein interaktives Diagramm oder eine Seite zur Erklärung. https://github.com/tt-a1i/archify Lizenz: Apache-2.0.
- Cloudflare Skills (Skill, bei bedarf, gratis): Bauen und Veröffentlichen auf Cloudflare. https://github.com/cloudflare/skills Lizenz: Apache-2.0.
- Expo Skills (Skill, bei bedarf, gratis): Handy-Apps mit Expo bauen und veröffentlichen. https://github.com/expo/skills Lizenz: MIT.
- Game Dev Agent Skills (Skill, bei bedarf, gratis): Sammlung für Spiele mit Godot, Unity, Roblox und anderen. Sammlung: nur den passenden Skill nehmen. https://github.com/gamedev-skills/awesome-gamedev-agent-skills Lizenz: Apache-2.0.
- Karpathy Guidelines (Skill, bei bedarf, gratis): Eine kurze Regeldatei gegen typische Programmierfehler von KIs. Nur verlinkt. https://github.com/multica-ai/andrej-karpathy-skills Lizenz: keine Lizenzdatei erkannt.
- MCP Builder (Anthropic) (Skill, bei bedarf, gratis): Eigene MCP-Server sauber bauen. https://github.com/anthropics/skills/tree/main/skills/mcp-builder Lizenz: Apache-2.0.
- Planning with Files (Skill, bei bedarf, gratis): Plan und Fortschritt als Dateien, damit die Arbeit nach Abbruch weitergeht. Bringt Hooks mit, vor dem Installieren ansehen. https://github.com/OthmanAdi/planning-with-files Lizenz: MIT.
- React Best Practices (Vercel) (Skill, bei bedarf, gratis): Regeln für schnelle React- und Next.js-Apps. Nur verlinkt. https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices Lizenz: keine Lizenzdatei erkannt.
- Supabase Agent Skills (Skill, bei bedarf, gratis): Offizielle Regeln für Datenbank und Rechte mit Supabase. https://github.com/supabase/agent-skills Lizenz: MIT.

### Plugins

- Ponytail (Plugin, lohnt sich, gratis): Wählt den einfachsten Weg und schreibt weniger Code. Schreibt lokal eine Aufgabenliste. Ein Webhook ist möglich, aber ab Werk aus. https://github.com/DietrichGebert/ponytail Lizenz: MIT.
- Superpowers (Plugin, lohnt sich, gratis): Fester Ablauf: erst klären und planen, dann bauen und testen. Gut für große Aufgaben, kostet mehr Verbrauch. https://github.com/obra/superpowers Lizenz: MIT.
- Task Master (Plugin, bei bedarf, gratis): Zerlegt Projekte in Aufgaben und verwaltet sie. Eigene Lizenz. https://github.com/eyaltoledano/claude-task-master Lizenz: eigene Lizenz.

### Connectoren und Server

- Context7 (Connector, lohnt sich, teils gratis): Aktuelle Doku zu Bibliotheken, weniger falsche Aufrufe. Anfragen gehen an den Server von Context7. Kostenlos 1.000 Abfragen im Monat, mit Konto und Schlüssel (Stand 24.12.). https://github.com/upstash/context7 Lizenz: MIT.
- GitHub (Connector, schon da, teils gratis): Code, Pull Requests und CI. Für die KI braucht es einen Zugangsschlüssel (Token), nie in einen Chat eingeben. https://github.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- PayPal (Connector, bei bedarf, teils gratis): PayPal-Zahlungen. https://github.com/paypal/agent-toolkit Lizenz: Apache-2.0.
- Playwright MCP (Connector, bei bedarf, gratis): Die KI bedient einen Browser und testet Webseiten. https://github.com/microsoft/playwright-mcp Lizenz: Apache-2.0.
- Roblox Studio MCP (Connector, bei bedarf, gratis): Deine KI liest, baut und testet in Roblox Studio. Steckt in Roblox Studio. Kann jedes öffenbare Spiel ändern. https://create.roblox.com/docs/studio/mcp Lizenz: Anbieter (proprietär oder nicht geprüft).
- Stripe (Connector, bei bedarf, teils gratis): Zahlungen, Abos und Rechnungen. Erst im Testmodus. Unter 18 nur mit Eltern. https://github.com/stripe/ai Lizenz: MIT.
- Supabase (Connector, schon da, teils gratis): Datenbank, Login und Server-Funktionen. Nexus läuft schon darauf. https://supabase.com Lizenz: Anbieter (proprietär oder nicht geprüft).

### Apps und Dienste

- Official Plugins (App, lohnt sich, gratis): Anthropics Plugin-Verzeichnis, hier zuerst suchen. https://github.com/anthropics/claude-plugins-official Lizenz: Apache-2.0.
- Awesome Claude Code (App, bei bedarf, gratis): Kuratierte Linkliste zum Stöbern. https://github.com/hesreallyhim/awesome-claude-code Lizenz: eigene Lizenz.
- Claude Code (App, schon da, bezahlt): Programmier-Agent im Terminal, Web und am Handy. https://github.com/anthropics/claude-code Lizenz: keine Lizenz erkannt.
- Claude Code Templates (App, bei bedarf, gratis): Vorlagen für Befehle, Agenten und Einstellungen. Einzelne Vorlagen vor dem Kopieren lesen. https://github.com/davila7/claude-code-templates Lizenz: MIT.
- Clerk (App, bei bedarf, teils gratis): Fertiger Login. Nur ohne Supabase Auth nötig. https://clerk.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Cloudflare DNS (App, bei bedarf, teils gratis): Domain verwalten und schützen. https://www.cloudflare.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Codex (App, bei bedarf, bezahlt): Programmier-Agent von OpenAI. https://openai.com/codex Lizenz: Anbieter (proprietär oder nicht geprüft).
- Cursor (App, bei bedarf, teils gratis): Code-Editor mit KI. https://cursor.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Gemini CLI (App, bei bedarf, teils gratis): Googles Agent im Terminal, mit Erweiterungen. https://github.com/google-gemini/gemini-cli Lizenz: Apache-2.0.
- Namecheap (App, bei bedarf, bezahlt): Eigene Domain kaufen. https://www.namecheap.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Neon (App, bei bedarf, teils gratis): Postgres mit Branches. https://neon.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- OpenCode (App, bei bedarf, gratis): Offener Coding-Agent für viele Modelle. https://github.com/anomalyco/opencode Lizenz: MIT.
- Pinecone (App, bei bedarf, teils gratis): Suche über eigene Texte (Vektoren). https://www.pinecone.io Lizenz: Anbieter (proprietär oder nicht geprüft).
- T3 Code (App, bei bedarf, gratis): Eine Oberfläche für mehrere Coding-Agenten, auch vom Handy. https://github.com/pingdotgg/t3code Lizenz: MIT.
- Termphin (App, bei bedarf, teils gratis): SSH am Handy, Sitzungen bleiben, Meldung wenn der Agent wartet. Nur die Product-Hunt-Seite gefunden. https://www.producthunt.com/products/termphin Lizenz: Anbieter (proprietär oder nicht geprüft).
- Upstash (App, bei bedarf, teils gratis): Zwischenspeicher und Rate-Limits. https://upstash.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Vercel (App, bei bedarf, teils gratis): Hosting mit Auto-Deploy. https://vercel.com Lizenz: Anbieter (proprietär oder nicht geprüft).

Nicht nötig oder ersetzt: 100+ Subagents, ECC (großes Setup-Paket), ProductBridge, Sentry, Shopify, wshobson Agents.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-entwicklung@jopml`.
