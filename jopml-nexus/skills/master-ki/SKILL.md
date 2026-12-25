---
name: master-ki
description: "Modellwahl, KI verbinden, Verbrauch sparen und Gedächtnis an einem Einstieg."
---

# Master KI

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Die passende KI wählen, verbinden und wenig verbrauchen.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master ki, alle ki skills.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: ki-router, ki-agenten-mcp, modell-koordinator, aufraeumen-sparen.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Bei teuren Aufgaben zuerst ki-router und modell-koordinator.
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
- Zieht mit: ki-router, ki-agenten-mcp, modell-koordinator, aufraeumen-sparen
- Ersetzt bzw. fasst zusammen: ki-master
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

- **Skill suchen oder selbst bauen:** Find Skills (lohnt sich, gratis); Skill Creator (Anthropic) (lohnt sich, gratis); Skill Seekers (bei bedarf, gratis)
- **Verbrauch messen und senken:** CodeBurn (lohnt sich, gratis); Ponytail (lohnt sich, gratis); Caveman (bei bedarf, gratis)
- **Lokale Modelle:** Ollama (schon da, gratis); LM Studio (bei bedarf, gratis); Open WebUI (bei bedarf, gratis)
- **Automatisieren:** n8n (lohnt sich, gratis); Zapier (bei bedarf, teils gratis); Make (bei bedarf, teils gratis); Relay.app (bei bedarf, teils gratis)
- **Gedächtnis:** Claude-Mem (bei bedarf, gratis); Obsidian (bei bedarf, gratis)

## 15. Alle Quellen und Server

Stand 2026-12-25. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Skill Creator (Anthropic) (Skill, lohnt sich, gratis): Eigene Skills bauen, testen und nachschärfen. https://github.com/anthropics/skills/tree/main/skills/skill-creator Lizenz: Apache-2.0.
- Agent Reach (Skill, bei bedarf, gratis): Liest X, Reddit, YouTube und GitHub. Nutzungsbedingungen der Plattformen und Zugangsdaten prüfen. https://github.com/Panniantong/Agent-Reach Lizenz: MIT.
- Caveman (Skill, bei bedarf, gratis): Sehr knappe Antworten, spart Verbrauch. Das Paket bringt auch einen lokalen Proxy mit; der Skill allein reicht. https://github.com/JuliusBrussee/caveman Lizenz: Apache-2.0.
- Graphify (Skill, bei bedarf, gratis): Macht aus Code und PDFs eine Wissenskarte, spart Lesen. https://github.com/Graphify-Labs/graphify Lizenz: Apache-2.0.
- Last 30 Days (Skill, bei bedarf, gratis): Was in den letzten 30 Tagen zu einem Thema los war. https://github.com/mvanhorn/last30days-skill Lizenz: MIT.
- Prompt Master (Skill, bei bedarf, gratis): Schreibt passgenaue Prompts für andere KI-Werkzeuge. https://github.com/nidhinjs/prompt-master Lizenz: MIT.
- Skill Seekers (Skill, bei bedarf, gratis): Macht aus Doku-Seiten, Repos und PDFs einen Skill. https://github.com/yusufkaraaslan/Skill_Seekers Lizenz: MIT.

### Plugins

- Claude-Mem (Plugin, bei bedarf, gratis): Gedächtnis über Sitzungen. Läuft im Hintergrund mit. Vault und Projekt-Speicher decken viel ab. https://github.com/thedotmack/claude-mem Lizenz: Apache-2.0.

### Connectoren und Server

- Firecrawl (Connector, bei bedarf, teils gratis): Websites als sauberen Text holen. Konto nötig. https://github.com/firecrawl/firecrawl-mcp-server Lizenz: MIT.

### Apps und Dienste

- CodeBurn (App, lohnt sich, gratis): Zeigt lokal, was wie viel Verbrauch kostet. https://github.com/getagentseal/codeburn Lizenz: MIT.
- SearXNG (App, lohnt sich, gratis): Private Suche, auch für lokale KI. https://github.com/searxng/searxng Lizenz: AGPL-3.0.
- ChatGPT (App, bei bedarf, teils gratis): KI-Chat von OpenAI, kann sich mit Nexus verbinden. https://chatgpt.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Comet (App, bei bedarf, teils gratis): KI-Browser. https://www.perplexity.ai/comet Lizenz: Anbieter (proprietär oder nicht geprüft).
- CrewAI (App, bei bedarf, gratis): Mehrere Agenten arbeiten als Team. https://github.com/crewAIInc/crewAI Lizenz: MIT.
- DeepSeek (App, bei bedarf, teils gratis): KI-Modelle, auch lokal. https://www.deepseek.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Dify (App, bei bedarf, teils gratis): Baukasten für KI-Apps. Eigene Lizenz. https://github.com/langgenius/dify Lizenz: eigene Lizenz.
- Dots (App, bei bedarf, teils gratis): Proaktiver Agent aus dem Video. Original nicht eindeutig gefunden. Lizenz: unbekannt.
- Gemini (App, bei bedarf, teils gratis): KI-Chat von Google. https://gemini.google.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Genspark (App, bei bedarf, teils gratis): Agenten-Suite. https://www.genspark.ai Lizenz: Anbieter (proprietär oder nicht geprüft).
- Hermes Agent (App, bei bedarf, gratis): Proaktiver Agent, der selbst Aufgaben übernimmt. Weite Rechte, vorher prüfen. https://github.com/NousResearch/hermes-agent Lizenz: eigene Lizenz.
- LangChain (App, bei bedarf, gratis): Bibliothek für KI-Apps. https://github.com/langchain-ai/langchain Lizenz: MIT.
- Langflow (App, bei bedarf, gratis): KI-Abläufe zum Zusammenklicken. https://github.com/langflow-ai/langflow Lizenz: MIT.
- LM Studio (App, bei bedarf, gratis): Lokale Modelle mit Oberfläche. https://lmstudio.ai Lizenz: Anbieter (proprietär oder nicht geprüft).
- Manus (App, bei bedarf, teils gratis): Allzweck-Agent. https://manus.im Lizenz: Anbieter (proprietär oder nicht geprüft).
- Ollama (App, schon da, gratis): Lokale Modelle auf dem eigenen PC. Das KI-Netz nutzt es schon. https://github.com/ollama/ollama Lizenz: MIT.
- Open WebUI (App, bei bedarf, gratis): Chat-Oberfläche für lokale Modelle. Eigene Lizenz. https://github.com/open-webui/open-webui Lizenz: eigene Lizenz.
- OpenClaw (App, bei bedarf, gratis): Persönlicher Assistent auf dem eigenen Gerät. Hat weite Rechte, nur auf einem getrennten Rechner ausprobieren. https://github.com/openclaw/openclaw Lizenz: MIT.
- RAGFlow (App, bei bedarf, gratis): Fragen an eigene Dokumente. https://github.com/infiniflow/ragflow Lizenz: Apache-2.0.

Nicht nötig oder ersetzt: Agency Agents, Council Skill, Exa, Perplexity, Ruflo, Tavily, Understand Anything.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-ki@jopml`.
