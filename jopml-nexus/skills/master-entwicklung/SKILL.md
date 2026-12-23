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

## 14. Werkzeuge zu diesem Thema
Stand 2026-12-23. Fremde Werkzeuge, nur verlinkt. Alles andere zum Thema: https://jrn1401.github.io/jopml-nexus/#/erweitern

- Context7 (Connector, lohnt sich, teils gratis): Aktuelle Doku zu Bibliotheken, weniger falsche Aufrufe. Anfragen gehen an den Server von Context7. https://github.com/upstash/context7 Lizenz: MIT.
- Ponytail (Plugin, lohnt sich, gratis): Wählt den einfachsten Weg und schreibt weniger Code. Schreibt lokal eine Aufgabenliste. Ein Webhook ist möglich, aber ab Werk aus. https://github.com/DietrichGebert/ponytail Lizenz: MIT.
- Superpowers (Plugin, lohnt sich, gratis): Fester Ablauf: erst klären und planen, dann bauen und testen. Gut für große Aufgaben, kostet mehr Verbrauch. https://github.com/obra/superpowers Lizenz: MIT.
- Official Plugins (App, lohnt sich, gratis): Anthropics Plugin-Verzeichnis, hier zuerst suchen. https://github.com/anthropics/claude-plugins-official Lizenz: Apache-2.0.
- PayPal (Connector, bei bedarf, teils gratis): PayPal-Zahlungen. https://github.com/paypal/agent-toolkit Lizenz: Apache-2.0.
- Stripe (Connector, bei bedarf, teils gratis): Zahlungen, Abos und Rechnungen. Erst im Testmodus. Unter 18 nur mit Eltern. https://github.com/stripe/ai Lizenz: MIT.
- Task Master (Plugin, bei bedarf, gratis): Zerlegt Projekte in Aufgaben und verwaltet sie. Eigene Lizenz. https://github.com/eyaltoledano/claude-task-master Lizenz: eigene Lizenz.
- Awesome Claude Code (App, bei bedarf, gratis): Kuratierte Linkliste zum Stöbern. https://github.com/hesreallyhim/awesome-claude-code Lizenz: eigene Lizenz.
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

Alles in einem Schritt (Claude Code): `/plugin marketplace add jrn1401/jopml-nexus`, dann `/plugin install master-entwicklung@jopml`.
