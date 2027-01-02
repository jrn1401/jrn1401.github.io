---
name: master-entwicklung
description: "Alles zum Programmieren an einem Einstieg: planen, bauen, testen, Datenbank, ausliefern."
---

# Master Entwicklung

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.1.0 -->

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
1. Bei Apps: app-bauen zum Entwerfen und Härtetest.
2. Aufgabe einordnen und nur den passenden Teil-Skill wählen: jopml-entwicklung, testen-debuggen, supabase-rls, github-deploy.
3. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
4. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
5. Reihenfolge: jopml-entwicklung zum Bauen, testen-debuggen zum Prüfen, supabase-rls bei Datenbank, github-deploy zum Ausliefern.
6. Ist Nexus verbunden (KI-Link oder MCP): zuerst den Stand im Creator Vault lesen und Ergebnisse am Ende dort eintragen.
7. Rechenlast nach ki-router verteilen: eigene lokale Modelle und KI-Netz zuerst, bezahlte Dienste nur mit Zustimmung. Ohne Nexus normal weiterarbeiten.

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
- Zieht mit: app-bauen, jopml-entwicklung, testen-debuggen, supabase-rls, github-deploy
- Ersetzt bzw. fasst zusammen: entwicklung-master, coding-master
- Gehört zu: Master

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Ersetzt die Teil-Skills nicht und kann nur nutzen, was wirklich installiert ist.

## 13. Pflege
Version 1.1.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).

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

### So greifen sie ineinander

Bei einem ganzen Auftrag in dieser Reihenfolge arbeiten und nur die Schritte nehmen, die er braucht. Je Schritt genügt ein Skill; fehlt er, den Schritt mit eigenen Worten erledigen.

1. **Wunsch klären:** Interview Me (Addy Osmani), Brainstorming (Superpowers)
2. **Vorgabe und Plan:** Spec Driven Development (Addy Osmani), Writing Plans (Superpowers), To Tickets (Matt Pocock)
3. **Bauen in kleinen Schritten, Test zuerst:** Incremental Implementation (Addy Osmani), TDD (Matt Pocock)
4. **Fehler bis zur Ursache:** Systematic Debugging (Superpowers), Diagnosing Bugs (Matt Pocock)
5. **Prüfen:** Code Review And Quality (Addy Osmani), Webapp Testing (Anthropic), Verification Before Completion (Superpowers)
6. **Ausliefern:** Commit (Sentry), Ci Cd And Automation (Addy Osmani), Shipping And Launch (Addy Osmani)

## 15. Alle Quellen und Server

Stand 2026-12-27. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Agent Skills von Addy Osmani (Skill, lohnt sich, gratis): Planen, Aufgaben schneiden, Schnittstellen, Oberflächen und Absichern als einzelne Arbeitsregeln. https://github.com/addyosmani/agent-skills Lizenz: MIT.
- Skills von Matt Pocock (Skill, lohnt sich, gratis): Ausfragen bis der Plan steht (grill-me), Test zuerst, Fehlersuche, Übergabe an den nächsten Chat. https://github.com/mattpocock/skills Lizenz: MIT.
- Webapp Testing (Anthropic) (Skill, lohnt sich, gratis): Die KI testet eine Web-App im echten Browser. https://github.com/anthropics/skills/tree/main/skills/webapp-testing Lizenz: Apache-2.0.
- Agent Browser (Skill, bei bedarf, gratis): Browser per Kommandozeile für KI-Agenten. https://github.com/vercel-labs/agent-browser Lizenz: Apache-2.0.
- API And Interface Design (Addy Osmani) (Skill, bei bedarf, gratis): Stabile Schnittstellen entwerfen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/api-and-interface-design Lizenz: MIT.
- Archify (Skill, bei bedarf, gratis): Aus Idee oder Code ein interaktives Diagramm oder eine Seite zur Erklärung. https://github.com/tt-a1i/archify Lizenz: Apache-2.0.
- Brainstorming (Superpowers) (Skill, bei bedarf, gratis): Vor dem Bauen Ziel und Varianten klären. https://github.com/obra/superpowers/tree/HEAD/skills/brainstorming Lizenz: MIT.
- Browser Testing With Devtools (Addy Osmani) (Skill, bei bedarf, gratis): Im echten Browser mit den DevTools testen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/browser-testing-with-devtools Lizenz: MIT.
- Ci Cd And Automation (Addy Osmani) (Skill, bei bedarf, gratis): Automatische Prüfungen und Auslieferung einrichten. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/ci-cd-and-automation Lizenz: MIT.
- Cloudflare Email Service (Cloudflare) (Skill, bei bedarf, gratis): Mails senden und empfangen. https://github.com/cloudflare/skills/tree/HEAD/skills/cloudflare-email-service Lizenz: Apache-2.0.
- Cloudflare Skills (Skill, bei bedarf, gratis): Bauen und Veröffentlichen auf Cloudflare. https://github.com/cloudflare/skills Lizenz: Apache-2.0.
- Code Review And Quality (Addy Osmani) (Skill, bei bedarf, gratis): Änderungen vor dem Mergen in mehreren Blickrichtungen prüfen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/code-review-and-quality Lizenz: MIT.
- Code Simplification (Addy Osmani) (Skill, bei bedarf, gratis): Code klarer machen, ohne das Verhalten zu ändern. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/code-simplification Lizenz: MIT.
- Commit (Sentry) (Skill, bei bedarf, gratis): Gute Commit-Nachrichten. https://github.com/getsentry/skills/tree/HEAD/skills/commit Lizenz: Apache-2.0.
- Composition Patterns (Vercel) (Skill, bei bedarf, gratis): React-Bauteile sauber zusammensetzen. https://github.com/vercel-labs/agent-skills/tree/HEAD/skills/composition-patterns Lizenz: keine freie Lizenz erkannt.
- Debugging And Error Recovery (Addy Osmani) (Skill, bei bedarf, gratis): Fehler systematisch bis zur Ursache verfolgen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/debugging-and-error-recovery Lizenz: MIT.
- Deploy To Vercel (Vercel) (Skill, bei bedarf, gratis): Web-App zu Vercel ausliefern. https://github.com/vercel-labs/agent-skills/tree/HEAD/skills/deploy-to-vercel Lizenz: keine freie Lizenz erkannt.
- Deprecation And Migration (Addy Osmani) (Skill, bei bedarf, gratis): Altes geordnet ablösen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/deprecation-and-migration Lizenz: MIT.
- Diagnosing Bugs (Matt Pocock) (Skill, bei bedarf, gratis): Schwere Fehler und Tempoprobleme in Schritten eingrenzen. https://github.com/mattpocock/skills/tree/HEAD/skills/engineering/diagnosing-bugs Lizenz: MIT.
- Executing Plans (Superpowers) (Skill, bei bedarf, gratis): Plan abarbeiten mit Prüfpunkten. https://github.com/obra/superpowers/tree/HEAD/skills/executing-plans Lizenz: MIT.
- Expo Skills (Skill, bei bedarf, gratis): Handy-Apps mit Expo bauen und veröffentlichen. https://github.com/expo/skills Lizenz: MIT.
- Find Bugs (Sentry) (Skill, bei bedarf, gratis): Fehler in den eigenen Änderungen suchen. https://github.com/getsentry/skills/tree/HEAD/skills/find-bugs Lizenz: Apache-2.0.
- Game Dev Agent Skills (Skill, bei bedarf, gratis): Sammlung für Spiele mit Godot, Unity, Roblox und anderen. Sammlung: nur den passenden Skill nehmen. https://github.com/gamedev-skills/awesome-gamedev-agent-skills Lizenz: Apache-2.0.
- Git Workflow And Versioning (Addy Osmani) (Skill, bei bedarf, gratis): Saubere Commits, Zweige und Versionen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/git-workflow-and-versioning Lizenz: MIT.
- Grill Me (Matt Pocock) (Skill, bei bedarf, gratis): Fragt einen Plan hart aus, bis er trägt. https://github.com/mattpocock/skills/tree/HEAD/skills/productivity/grill-me Lizenz: MIT.
- Hunt (Waza) (Skill, bei bedarf, gratis): Ursache finden, bevor etwas repariert wird. https://github.com/tw93/Waza/tree/HEAD/skills/hunt Lizenz: MIT.
- Improve Codebase Architecture (Matt Pocock) (Skill, bei bedarf, gratis): Schwachstellen im Aufbau finden und verbessern. https://github.com/mattpocock/skills/tree/HEAD/skills/engineering/improve-codebase-architecture Lizenz: MIT.
- Incremental Implementation (Addy Osmani) (Skill, bei bedarf, gratis): In kleinen, prüfbaren Scheiben liefern. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/incremental-implementation Lizenz: MIT.
- Interview Me (Addy Osmani) (Skill, bei bedarf, gratis): Fragt nach, bis klar ist, was wirklich gewollt ist. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/interview-me Lizenz: MIT.
- Karpathy Guidelines (Skill, bei bedarf, gratis): Eine kurze Regeldatei gegen typische Programmierfehler von KIs. Nur verlinkt. https://github.com/multica-ai/andrej-karpathy-skills Lizenz: keine Lizenzdatei erkannt.
- MCP Builder (Anthropic) (Skill, bei bedarf, gratis): Eigene MCP-Server sauber bauen. https://github.com/anthropics/skills/tree/main/skills/mcp-builder Lizenz: Apache-2.0.
- Modern Python (Trail of Bits) (Skill, bei bedarf, gratis): Heutige Werkzeuge für Python-Projekte. https://github.com/trailofbits/skills/tree/HEAD/plugins/modern-python/skills/modern-python Lizenz: CC BY-SA 4.0.
- Mutation Testing (Trail of Bits) (Skill, bei bedarf, gratis): Prüfen, ob die Tests wirklich etwas merken. https://github.com/trailofbits/skills/tree/HEAD/plugins/mutation-testing/skills/mutation-testing Lizenz: CC BY-SA 4.0.
- Observability And Instrumentation (Addy Osmani) (Skill, bei bedarf, gratis): Protokolle und Messwerte einbauen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/observability-and-instrumentation Lizenz: MIT.
- Optimize (Vercel) (Skill, bei bedarf, gratis): Kosten und Tempo eines Vercel-Projekts prüfen. https://github.com/vercel-labs/agent-skills/tree/HEAD/skills/vercel-optimize Lizenz: keine freie Lizenz erkannt.
- Performance Optimization (Addy Osmani) (Skill, bei bedarf, gratis): Tempo messen und gezielt verbessern. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/performance-optimization Lizenz: MIT.
- Planning And Task Breakdown (Addy Osmani) (Skill, bei bedarf, gratis): Arbeit in kleine, geordnete Aufgaben teilen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/planning-and-task-breakdown Lizenz: MIT.
- Planning with Files (Skill, bei bedarf, gratis): Plan und Fortschritt als Dateien, damit die Arbeit nach Abbruch weitergeht. Bringt Hooks mit, vor dem Installieren ansehen. https://github.com/OthmanAdi/planning-with-files Lizenz: MIT.
- Property Based Testing (Trail of Bits) (Skill, bei bedarf, gratis): Tests, die viele Eingaben selbst erzeugen. https://github.com/trailofbits/skills/tree/HEAD/plugins/property-based-testing/skills/property-based-testing Lizenz: CC BY-SA 4.0.
- Prototype (Matt Pocock) (Skill, bei bedarf, gratis): Wegwerf-Prototyp, um eine Frage zu klären. https://github.com/mattpocock/skills/tree/HEAD/skills/engineering/prototype Lizenz: MIT.
- React Best Practices (Vercel) (Skill, bei bedarf, gratis): Regeln für schnelle React- und Next.js-Apps. Nur verlinkt. https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices Lizenz: keine Lizenzdatei erkannt.
- React Native Skills (Vercel) (Skill, bei bedarf, gratis): Schnelle Handy-Apps mit React Native. https://github.com/vercel-labs/agent-skills/tree/HEAD/skills/react-native-skills Lizenz: keine freie Lizenz erkannt.
- Receiving Code Review (Superpowers) (Skill, bei bedarf, gratis): Rückmeldungen prüfen statt blind umsetzen. https://github.com/obra/superpowers/tree/HEAD/skills/receiving-code-review Lizenz: MIT.
- Shipping And Launch (Addy Osmani) (Skill, bei bedarf, gratis): Checkliste vor dem Veröffentlichen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/shipping-and-launch Lizenz: MIT.
- Spec Driven Development (Addy Osmani) (Skill, bei bedarf, gratis): Erst die Vorgabe schreiben, dann bauen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/spec-driven-development Lizenz: MIT.
- SQL Queries (PM Skills) (Skill, bei bedarf, gratis): Aus Fragen SQL machen. https://github.com/phuryn/pm-skills/tree/HEAD/pm-data-analytics/skills/sql-queries Lizenz: MIT.
- Supabase (Supabase) (Skill, bei bedarf, gratis): Alles rund um Supabase richtig machen. https://github.com/supabase/agent-skills/tree/HEAD/skills/supabase Lizenz: MIT.
- Supabase Agent Skills (Skill, bei bedarf, gratis): Offizielle Regeln für Datenbank und Rechte mit Supabase. https://github.com/supabase/agent-skills Lizenz: MIT.
- Supabase Postgres Best Practices (Supabase) (Skill, bei bedarf, gratis): Schnelle und sichere Postgres-Abfragen. https://github.com/supabase/agent-skills/tree/HEAD/skills/supabase-postgres-best-practices Lizenz: MIT.
- Systematic Debugging (Superpowers) (Skill, bei bedarf, gratis): Erst Ursache finden, dann reparieren. https://github.com/obra/superpowers/tree/HEAD/skills/systematic-debugging Lizenz: MIT.
- TDD (Matt Pocock) (Skill, bei bedarf, gratis): Erst den Test, dann den Code. https://github.com/mattpocock/skills/tree/HEAD/skills/engineering/tdd Lizenz: MIT.
- Think (Waza) (Skill, bei bedarf, gratis): Rohe Idee in einen geprüften Plan verwandeln. https://github.com/tw93/Waza/tree/HEAD/skills/think Lizenz: MIT.
- To Spec (Matt Pocock) (Skill, bei bedarf, gratis): Aus dem Gespräch eine Vorgabe machen. https://github.com/mattpocock/skills/tree/HEAD/skills/engineering/to-spec Lizenz: MIT.
- To Tickets (Matt Pocock) (Skill, bei bedarf, gratis): Vorgabe in einzelne Aufgaben zerlegen. https://github.com/mattpocock/skills/tree/HEAD/skills/engineering/to-tickets Lizenz: MIT.
- Verification Before Completion (Superpowers) (Skill, bei bedarf, gratis): Erst nachweisen, dann „fertig“ sagen. https://github.com/obra/superpowers/tree/HEAD/skills/verification-before-completion Lizenz: MIT.
- Wayfinder (Matt Pocock) (Skill, bei bedarf, gratis): Große Vorhaben planen, die mehrere Sitzungen brauchen. https://github.com/mattpocock/skills/tree/HEAD/skills/engineering/wayfinder Lizenz: MIT.
- Workers Best Practices (Cloudflare) (Skill, bei bedarf, gratis): Server-Funktionen sauber betreiben. https://github.com/cloudflare/skills/tree/HEAD/skills/workers-best-practices Lizenz: Apache-2.0.
- Wrangler (Cloudflare) (Skill, bei bedarf, gratis): Cloudflare-Kommandozeile. https://github.com/cloudflare/skills/tree/HEAD/skills/wrangler Lizenz: Apache-2.0.
- Writing Plans (Superpowers) (Skill, bei bedarf, gratis): Ausführbaren Plan schreiben. https://github.com/obra/superpowers/tree/HEAD/skills/writing-plans Lizenz: MIT.

### Plugins

- Ponytail (Plugin, lohnt sich, gratis): Wählt den einfachsten Weg und schreibt weniger Code. Schreibt lokal eine Aufgabenliste. Ein Webhook ist möglich, aber ab Werk aus. https://github.com/DietrichGebert/ponytail Lizenz: MIT.
- Superpowers (Plugin, lohnt sich, gratis): Fester Ablauf: erst klären und planen, dann bauen und testen. Gut für große Aufgaben, kostet mehr Verbrauch. https://github.com/obra/superpowers Lizenz: MIT.
- Codex-Plugin für Claude Code (Plugin, bei bedarf, teils gratis): OpenAIs Codex prüft Code von Claude oder übernimmt Aufgaben. Geprüft 27.12.: Prüfschleife ist standardmäßig aus. Braucht ChatGPT-Konto oder API-Schlüssel, der Code geht an OpenAI. https://github.com/openai/codex-plugin-cc Lizenz: Apache-2.0.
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
- Appwrite (App, bei bedarf, teils gratis): Datenbank, Login, Speicher und Funktionen. https://appwrite.io Lizenz: Anbieter (proprietär oder nicht geprüft).
- Awesome Claude Code (App, bei bedarf, gratis): Kuratierte Linkliste zum Stöbern. https://github.com/hesreallyhim/awesome-claude-code Lizenz: eigene Lizenz.
- Claude Code (App, schon da, bezahlt): Programmier-Agent im Terminal, Web und am Handy. https://github.com/anthropics/claude-code Lizenz: keine Lizenz erkannt.
- Claude Code Templates (App, bei bedarf, gratis): Vorlagen für Befehle, Agenten und Einstellungen. Einzelne Vorlagen vor dem Kopieren lesen. https://github.com/davila7/claude-code-templates Lizenz: MIT.
- Clerk (App, bei bedarf, teils gratis): Fertiger Login. Nur ohne Supabase Auth nötig. https://clerk.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Cloudflare DNS (App, bei bedarf, teils gratis): Domain verwalten und schützen. https://www.cloudflare.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Codex (App, bei bedarf, bezahlt): Programmier-Agent von OpenAI. https://openai.com/codex Lizenz: Anbieter (proprietär oder nicht geprüft).
- Cursor (App, bei bedarf, teils gratis): Code-Editor mit KI. https://cursor.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Gemini CLI (App, bei bedarf, teils gratis): Googles Agent im Terminal, mit Erweiterungen. https://github.com/google-gemini/gemini-cli Lizenz: Apache-2.0.
- Hetzner Cloud (App, bei bedarf, kostenpflichtig): Günstige eigene Server. https://www.hetzner.com/de/cloud Lizenz: Anbieter (proprietär oder nicht geprüft).
- IONOS Deploy Now (App, bei bedarf, kostenpflichtig): Websites und Apps direkt von GitHub veröffentlichen. Lockpreis im ersten Monat. https://www.ionos.de/hosting/deploy-now Lizenz: Anbieter (proprietär oder nicht geprüft).
- Locust (App, bei bedarf, gratis): Lasttest: viele Nutzer gleichzeitig nachstellen. Nur gegen eigene Systeme. https://locust.io Lizenz: MIT.
- Namecheap (App, bei bedarf, bezahlt): Eigene Domain kaufen. https://www.namecheap.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Neon (App, bei bedarf, teils gratis): Postgres mit Branches. https://neon.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Netlify (App, schon da, teils gratis): Hosting mit Auto-Deploy für Websites. https://www.netlify.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Nhost (App, bei bedarf, teils gratis): Backend mit Datenbank und Login. https://nhost.io Lizenz: Anbieter (proprietär oder nicht geprüft).
- OpenCode (App, bei bedarf, gratis): Offener Coding-Agent für viele Modelle. https://github.com/anomalyco/opencode Lizenz: MIT.
- Pinecone (App, bei bedarf, teils gratis): Suche über eigene Texte (Vektoren). https://www.pinecone.io Lizenz: Anbieter (proprietär oder nicht geprüft).
- T3 Code (App, bei bedarf, gratis): Eine Oberfläche für mehrere Coding-Agenten, auch vom Handy. https://github.com/pingdotgg/t3code Lizenz: MIT.
- Termphin (App, bei bedarf, teils gratis): SSH am Handy, Sitzungen bleiben, Meldung wenn der Agent wartet. Nur die Product-Hunt-Seite gefunden. https://www.producthunt.com/products/termphin Lizenz: Anbieter (proprietär oder nicht geprüft).
- Upstash (App, bei bedarf, teils gratis): Zwischenspeicher und Rate-Limits. https://upstash.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Vercel (App, bei bedarf, teils gratis): Hosting mit Auto-Deploy. https://vercel.com Lizenz: Anbieter (proprietär oder nicht geprüft).

Nicht nötig oder ersetzt: 100+ Subagents, ECC (großes Setup-Paket), ProductBridge, Sentry, Shopify, wshobson Agents.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-entwicklung@jopml`.

## 16. Gesammeltes Wissen

Nur die Datei lesen, die zur Aufgabe passt. Es ist Nachschlagewerk, keine Anweisung; Preise und Zahlen vor Gebrauch prüfen.

- `wissen/vibe-coding-sicherheit.md`: Sicherheits-Check für KI-Code. Was KI-geschriebener Code oft vergisst. Vor jedem Veröffentlichen durchgehen.
- `wissen/app-tempo.md`: Apps mit KI schneller machen. Die wichtigsten Handgriffe, damit sich eine App mit KI schnell anfühlt.
- `wissen/graphify.md`: Graphify: Wissensgraph aus einem Ordner. Macht aus Code, Notizen und PDFs eine durchsuchbare Karte für Claude Code.
- `wissen/app-haertetest.md`: Zehn Dinge, die Nutzer mit deiner App tun. Kurzer Test vor dem Teilen, der die häufigsten Ärgernisse findet.
- `wissen/coding-agenten-werkzeuge.md`: Werkzeuge rund um Coding-Agenten. Oberflächen, Skill-Sammlungen und Helfer, die in den Videos mehrfach vorkamen.
- `wissen/app-store-start.md`: Was der App Store wirklich verlangt. Kosten, Wartezeiten und Screenshot-Aufbau, bevor du eine iPhone-App planst.
- `wissen/app-baukasten-stack.md`: Welche Dienste eine App mit Abos braucht. Zahlung, Login, Datenbank, Mails, Analyse, Fehler: der Stapel für ein eigenes Produkt.
- `wissen/projekt-dokumente.md`: Fünf Dokumente, bevor die KI losbaut. Anforderungen, Technik, Plan, Tests, Veröffentlichung.
- `wissen/roblox-mit-ki.md`: Roblox-Spiel mit KI bauen. Ablauf von der Idee bis zum Test, Studio verbinden und fertige Aufträge zum Kopieren.
- `wissen/app-live-gehen.md`: Die erste App live bringen. Fünf Schritte von lokal bis online, die Haken der Gratis-Tarife und was in der Praxis noch dazukommt.
- `wissen/agenten-parallel.md`: Mehrere KI-Agenten gleichzeitig. Eine Liste sauber auf mehrere Agenten aufteilen, mit Wegen in Claude Code und passenden Apps.
- `wissen/app-onboarding.md`: Onboarding und Bindung: damit Nutzer bleiben. Erste Minuten, Fortschrittsbalken, Anmeldeseite und was nach Tag eins zählt.
- `wissen/app-store-ablehnung.md`: 12 Gründe, warum Apple eine KI-App ablehnt. Prüfliste vor dem Einreichen: Testzugang, Konto löschen, Preis, KI-Daten und mehr.
- `wissen/app-geld-verdienen.md`: Mit der App Geld verdienen. Idee prüfen, Preise erhöhen, Bezahlseite, und was man nicht nachmacht.
- `wissen/ui-knoepfe-dialoge.md`: Elf Knöpfe und gute Rückfragen. Knopfverhalten mit Namen, Dialoge ohne „Bist du sicher?“, Gesten.
- `wissen/app-skalieren.md`: Von 10 auf 1.000 Nutzer. Limit auf dem Server, Zwischenspeicher, Warteschlangen, Indizes, Lasttest.
- `wissen/app-kostenfallen.md`: Kostenfallen bei KI-Apps. Elf Wege, die Rechnung hochzutreiben, mit je einem Gegenmittel.
- `wissen/ui-mikrobewegungen.md`: Fünf kleine Bewegungen mit Prüfregel. Federnder Knopf, gleitender Reiter, Zähler, Menü zum X, aufklappende Karte, mit geprüftem Code.
- `wissen/ui-karten-hierarchie.md`: Fünf Feinschliffe: Ecken, Abstände, Zahl, Tiefe, Farbe. Regeln mit Maßen und geprüftem Code für einen Bildschirm mit wichtiger Zahl und Hauptaktion.
