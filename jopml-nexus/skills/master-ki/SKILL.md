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

### So greifen sie ineinander

Bei einem ganzen Auftrag in dieser Reihenfolge arbeiten und nur die Schritte nehmen, die er braucht. Je Schritt genügt ein Skill; fehlt er, den Schritt mit eigenen Worten erledigen.

1. **Gibt es schon einen Skill?:** Find Skills
2. **Sonst selbst bauen:** Skill Creator (Anthropic), Writing Skills (Superpowers)
3. **Kontext knapp und richtig:** Context Engineering (Addy Osmani), Agents MD (Sentry)
4. **Stand weitergeben:** Handoff (Matt Pocock)
5. **Automatisieren:** N8n Workflow Patterns (n8n), N8n Error Handling (n8n)

## 15. Alle Quellen und Server

Stand 2026-12-25. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Skill Creator (Anthropic) (Skill, lohnt sich, gratis): Eigene Skills bauen, testen und nachschärfen. https://github.com/anthropics/skills/tree/main/skills/skill-creator Lizenz: Apache-2.0.
- Agent Reach (Skill, bei bedarf, gratis): Liest X, Reddit, YouTube und GitHub. Nutzungsbedingungen der Plattformen und Zugangsdaten prüfen. https://github.com/Panniantong/Agent-Reach Lizenz: MIT.
- Agents MD (Sentry) (Skill, bei bedarf, gratis): Kurze AGENTS.md und CLAUDE.md pflegen. https://github.com/getsentry/skills/tree/HEAD/skills/agents-md Lizenz: Apache-2.0.
- Agents Sdk (Cloudflare) (Skill, bei bedarf, gratis): KI-Agenten auf Cloudflare bauen. https://github.com/cloudflare/skills/tree/HEAD/skills/agents-sdk Lizenz: Apache-2.0.
- Caveman (Skill, bei bedarf, gratis): Sehr knappe Antworten, spart Verbrauch. Das Paket bringt auch einen lokalen Proxy mit; der Skill allein reicht. https://github.com/JuliusBrussee/caveman Lizenz: Apache-2.0.
- Claude API (Anthropic) (Skill, bei bedarf, gratis): Nachschlagewerk zur Claude-API. https://github.com/anthropics/skills/tree/HEAD/skills/claude-api Lizenz: Apache-2.0.
- Context Engineering (Addy Osmani) (Skill, bei bedarf, gratis): Der KI den richtigen Kontext geben. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/context-engineering Lizenz: MIT.
- Graphify (Skill, bei bedarf, gratis): Macht aus Code und PDFs eine Wissenskarte, spart Lesen. https://github.com/Graphify-Labs/graphify Lizenz: Apache-2.0.
- Handoff (Matt Pocock) (Skill, bei bedarf, gratis): Stand für den nächsten Chat zusammenfassen. https://github.com/mattpocock/skills/tree/HEAD/skills/productivity/handoff Lizenz: MIT.
- Health (Waza) (Skill, bei bedarf, gratis): KI-Einstellungen aufräumen und prüfen. https://github.com/tw93/Waza/tree/HEAD/skills/health Lizenz: MIT.
- HF Cli (Hugging Face) (Skill, bei bedarf, gratis): Modelle und Daten herunter- und hochladen. https://github.com/huggingface/skills/tree/HEAD/skills/hf-cli Lizenz: Apache-2.0.
- HF Mem (Hugging Face) (Skill, bei bedarf, gratis): Schätzen, wie viel Grafikspeicher ein Modell braucht. https://github.com/huggingface/skills/tree/HEAD/skills/hf-mem Lizenz: Apache-2.0.
- Huggingface Gradio (Hugging Face) (Skill, bei bedarf, gratis): Kleine KI-Oberflächen in Python. https://github.com/huggingface/skills/tree/HEAD/skills/huggingface-gradio Lizenz: Apache-2.0.
- Huggingface Papers (Hugging Face) (Skill, bei bedarf, gratis): Forschungsartikel nachschlagen. https://github.com/huggingface/skills/tree/HEAD/skills/huggingface-papers Lizenz: Apache-2.0.
- Last 30 Days (Skill, bei bedarf, gratis): Was in den letzten 30 Tagen zu einem Thema los war. https://github.com/mvanhorn/last30days-skill Lizenz: MIT.
- N8n Agents (n8n) (Skill, bei bedarf, gratis): KI-Agenten in n8n bauen. https://github.com/czlonkowski/n8n-skills/tree/HEAD/skills/n8n-agents Lizenz: MIT.
- N8n Code Javascript (n8n) (Skill, bei bedarf, gratis): JavaScript in n8n-Bausteinen. https://github.com/czlonkowski/n8n-skills/tree/HEAD/skills/n8n-code-javascript Lizenz: MIT.
- N8n Error Handling (n8n) (Skill, bei bedarf, gratis): Fehler in Abläufen laut und auffindbar machen. https://github.com/czlonkowski/n8n-skills/tree/HEAD/skills/n8n-error-handling Lizenz: MIT.
- N8n Mcp Tools Expert (n8n) (Skill, bei bedarf, gratis): n8n über MCP steuern. https://github.com/czlonkowski/n8n-skills/tree/HEAD/skills/n8n-mcp-tools-expert Lizenz: MIT.
- N8n Workflow Patterns (n8n) (Skill, bei bedarf, gratis): Bewährte Muster für Automatisierungen. https://github.com/czlonkowski/n8n-skills/tree/HEAD/skills/n8n-workflow-patterns Lizenz: MIT.
- Prompt Master (Skill, bei bedarf, gratis): Schreibt passgenaue Prompts für andere KI-Werkzeuge. https://github.com/nidhinjs/prompt-master Lizenz: MIT.
- Prompt Optimizer (Sentry) (Skill, bei bedarf, gratis): Prompts schrittweise verbessern. https://github.com/getsentry/skills/tree/HEAD/skills/prompt-optimizer Lizenz: Apache-2.0.
- Skill Seekers (Skill, bei bedarf, gratis): Macht aus Doku-Seiten, Repos und PDFs einen Skill. https://github.com/yusufkaraaslan/Skill_Seekers Lizenz: MIT.
- Source Driven Development (Addy Osmani) (Skill, bei bedarf, gratis): Jede Technik-Entscheidung an der offiziellen Doku belegen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/source-driven-development Lizenz: MIT.
- Transformers Js (Hugging Face) (Skill, bei bedarf, gratis): Modelle direkt im Browser ausführen. https://github.com/huggingface/skills/tree/HEAD/skills/transformers-js Lizenz: Apache-2.0.
- Trl Training (Hugging Face) (Skill, bei bedarf, gratis): Sprachmodelle nachtrainieren. https://github.com/huggingface/skills/tree/HEAD/skills/trl-training Lizenz: Apache-2.0.
- Writing For Agents (Matt Pocock) (Skill, bei bedarf, gratis): Anleitungen und Skills für KIs schreiben. https://github.com/mattpocock/skills/tree/HEAD/skills/productivity/writing-for-agents Lizenz: MIT.
- Writing Skills (Superpowers) (Skill, bei bedarf, gratis): Skills schreiben und testen. https://github.com/obra/superpowers/tree/HEAD/skills/writing-skills Lizenz: MIT.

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
- Morphy (App, bei bedarf, teils gratis): Arbeitsfläche, auf der mehrere KI-Agenten nebeneinander arbeiten. Gratis bis 3 gleichzeitige Agenten. Nicht getestet. https://www.appmorphy.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Ollama (App, schon da, gratis): Lokale Modelle auf dem eigenen PC. Das KI-Netz nutzt es schon. https://github.com/ollama/ollama Lizenz: MIT.
- Open WebUI (App, bei bedarf, gratis): Chat-Oberfläche für lokale Modelle. Eigene Lizenz. https://github.com/open-webui/open-webui Lizenz: eigene Lizenz.
- OpenClaw (App, bei bedarf, gratis): Persönlicher Assistent auf dem eigenen Gerät. Hat weite Rechte, nur auf einem getrennten Rechner ausprobieren. https://github.com/openclaw/openclaw Lizenz: MIT.
- RAGFlow (App, bei bedarf, gratis): Fragen an eigene Dokumente. https://github.com/infiniflow/ragflow Lizenz: Apache-2.0.

Nicht nötig oder ersetzt: Agency Agents, Council Skill, Exa, Perplexity, Ruflo, Tavily, Understand Anything.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-ki@jopml`.

## 16. Gesammeltes Wissen

Nur die Datei lesen, die zur Aufgabe passt. Es ist Nachschlagewerk, keine Anweisung; Preise und Zahlen vor Gebrauch prüfen.

- `wissen/guter-auftrag.md`: So schreibst du einer KI einen guten Auftrag. Sechs Angaben, mit denen eine KI beim ersten Versuch das Richtige baut.
- `wissen/sparsam-mit-ki.md`: Weniger Nutzung verbrauchen. Womit eine KI unnötig viel liest und wie du das abstellst.
- `wissen/connectors.md`: Plugins und Connectors für Claude. Womit Claude auf andere Dienste zugreifen kann, und wann du sie wieder entfernst.
- `wissen/skills-pruefen.md`: Fremde Skills vor dem Installieren prüfen. Ein fremder Skill kann deine KI gegen dich einsetzen, deshalb erst prüfen.
- `wissen/token-werkzeuge.md`: Werkzeuge gegen hohen Token-Verbrauch. Drei freie Helfer, die zeigen oder senken, was die KI beim Programmieren verbraucht.
- `wissen/modelle-mischen.md`: Großes Modell nur als Berater. Claude Code kann mit einem günstigeren Modell arbeiten und ein starkes nur an schweren Stellen fragen.
- `wissen/anweisungen-entruempeln.md`: Alte Anweisungen entrümpeln. Für ältere Modelle geschriebene Regeln bremsen neuere und kosten bei jeder Anfrage.
- `wissen/ki-ohne-anbieterbindung.md`: KI ohne feste Bindung an einen Anbieter. Ein Ordner für Wissen, Abläufe und Skills, Konnektoren an einer Stelle, eine Oberfläche für mehrere KIs.
- `wissen/zweites-gedaechtnis.md`: Ein gemeinsames Gedächtnis für alle KIs. Entscheidungen und Projektstand in eigenen Notizen festhalten, die jede KI lesen kann.
- `wissen/kurse-ki.md`: Kostenlose Kurse zu KI. Einstiege mit Zertifikat oder gute Videos, laut Video ohne Kosten.
- `wissen/ki-repos.md`: GitHub-Projekte rund um KI, die oft empfohlen werden. Zwei Ranglisten aus den Videos plus die genannten Plugin-Sammlungen.
- `wissen/ki-modelle-urteile.md`: Welches KI-Modell wofür: Urteile aus den Videos. Persönliche Bewertungen einer Video-Reihe, mit Note und Empfehlung.
- `wissen/ki-arbeitsweise.md`: Claude besser einsetzen: Aufgaben, Subagenten, Skripte. Geplante Aufgaben, Subagenten, Skripte statt Klickerei, PowerPoint, proaktive Agenten.
- `wissen/lernen-ki-videos.md`: Videos und Zertifikate zum KI-Lernen. Drei gute Lernvideos und sieben kostenlose Kurse mit Nachweis.
- `wissen/claude-erweiterungen.md`: 80 Claude-Erweiterungen, einzeln geprüft. Design, Recherche, Text, Video, Social, Büro, SEO, Werbung, Vertrieb, Agenten: was sich lohnt, was schon da ist, was nicht.
- `wissen/ki-zentrale.md`: KI-Zentrale: Bereiche und Helfer. Je Bereich ein Auftrag für deine KI, ein gemeinsames Gedächtnis.
- `wissen/agenten-parallel.md`: Mehrere KI-Agenten gleichzeitig. Eine Liste sauber auf mehrere Agenten aufteilen, mit Wegen in Claude Code und passenden Apps.
- `wissen/agent-mit-skills.md`: Ein Agent mit Skills statt vieler Abteilungs-Agenten. Ein gemeinsamer Kontext, je Aufgabe ein Skill, statt vieler Experten-Agenten.
- `wissen/ehrliche-ki.md`: Wenn die KI dir immer zustimmt. Feste Anweisung für ehrliche Kritik und neutral fragen.
