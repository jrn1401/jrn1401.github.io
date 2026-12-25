---
name: master-marketing
description: "Texte, SEO, Social Media und Messen an einem Einstieg, mit den Regeln für Deutschland."
---

# Master Marketing

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Bekannt werden, ohne gegen Regeln zu verstoßen.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master marketing, alle marketing skills.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: keine eigenen Skills, nur die Werkzeuge unten.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Werbemails und Newsletter nur mit Einwilligung. Messung nur mit Einwilligung, wo nötig.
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
- Zieht mit: –
- Ersetzt bzw. fasst zusammen: marketing-master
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

- **Texte, SEO, Wachstum:** Marketing Skills (lohnt sich, gratis); Claude SEO (bei bedarf, gratis); GEO SEO (bei bedarf, gratis); Open SEO (bei bedarf, teils gratis); Search Console MCP (bei bedarf, gratis)
- **Posts planen:** Postiz (bei bedarf, gratis); Social Media Skills (bei bedarf, gratis); Buffer (nicht nötig, teils gratis)
- **Zahlungen:** Stripe (bei bedarf, teils gratis); PayPal (bei bedarf, teils gratis)
- **Mails:** Resend (bei bedarf, teils gratis); Listmonk (bei bedarf, gratis)
- **Messen (nur mit Einwilligung):** PostHog (bei bedarf, teils gratis); Microsoft Clarity (bei bedarf, gratis); Google Analytics (bei bedarf, gratis)

## 15. Alle Quellen und Server

Stand 2026-12-25. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- GEO SEO (Skill, bei bedarf, gratis): Sichtbarkeit in KI-Antworten. https://github.com/zubair-trabzada/geo-seo-claude Lizenz: MIT.
- Hormozi Offer Audit (Skill, bei bedarf, gratis): Angebot und Preisseite prüfen. Ob es das Gemeinte ist, ist unklar. https://github.com/johnericforte/claude-skill-hormozi-offer-audit Lizenz: MIT.
- Humanizer (Skill, bei bedarf, gratis): KI-Spuren aus Texten entfernen. Für Englisch gemacht. Nicht nutzen, um KI-Herkunft zu verschleiern, wo sie genannt werden muss. https://github.com/blader/humanizer Lizenz: MIT.
- PM Skills (Skill, bei bedarf, gratis): Produktidee prüfen, Zielgruppe, Strategie. https://github.com/phuryn/pm-skills Lizenz: MIT.
- Social Media Skills (Skill, bei bedarf, gratis): Strategie und Beiträge. https://github.com/charlie947/social-media-skills Lizenz: MIT.

### Plugins

- Marketing Skills (Plugin, lohnt sich, gratis): Werbetexte, SEO, Analyse und Wachstum. Enthält Werkzeuge für viele Dienste; Schlüssel nur setzen, wenn gebraucht. https://github.com/coreyhaines31/marketingskills Lizenz: MIT.
- Claude SEO (Plugin, bei bedarf, gratis): SEO-Prüfung einer Website. Python-Prüfung läuft bei jedem Dateizugriff mit. https://github.com/AgriciDaniel/claude-seo Lizenz: MIT.
- Wondel Skills (Plugin, bei bedarf, gratis): Skills nach Business-Büchern. Einzelne auswählen. https://github.com/wondelai/skills Lizenz: MIT.

### Connectoren und Server

- Google Analytics (Connector, bei bedarf, gratis): Besucherzahlen. Nur mit Einwilligungs-Banner. https://github.com/googleanalytics/google-analytics-mcp Lizenz: Apache-2.0.
- Microsoft Clarity (Connector, bei bedarf, gratis): Zeigt Klicks und Hänger. Aufzeichnung nur mit Einwilligung. https://github.com/microsoft/clarity-mcp-server Lizenz: MIT.
- PostHog (Connector, bei bedarf, teils gratis): Sehen, was in der App genutzt wird. Einwilligung klären. https://posthog.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Resend (Connector, bei bedarf, teils gratis): Mails aus der App versenden. Nur an Leute, die eingewilligt haben. https://github.com/resend/resend-mcp Lizenz: MIT.
- Search Console MCP (Connector, bei bedarf, gratis): Google Search Console abfragen. https://github.com/AminForou/mcp-gsc Lizenz: MIT.

### Apps und Dienste

- Chatwoot (App, bei bedarf, gratis): Support-Chat für die Website. Eigene Lizenz. https://github.com/chatwoot/chatwoot Lizenz: eigene Lizenz.
- Listmonk (App, bei bedarf, gratis): Eigener Newsletter statt Mailchimp. Doppelte Einwilligung einrichten. https://github.com/knadh/listmonk Lizenz: AGPL-3.0.
- Open SEO (App, bei bedarf, teils gratis): Rankings und Keywords, selbst hostbar. Datenquelle kostet. https://github.com/every-app/open-seo Lizenz: MIT.
- Postiz (App, bei bedarf, gratis): Social-Media-Planer, selbst hostbar. https://github.com/gitroomhq/postiz-app Lizenz: AGPL-3.0.
- Stanley (App, bei bedarf, teils gratis): Marketing-Werkzeug aus dem Bild. Original nicht eindeutig. https://stan.store/blog/stanley/ Lizenz: unbekannt.

Nicht nötig oder ersetzt: AI Marketing Skills, AI Marketing Suite, Ahrefs, Blotato, Buffer, Claude Ads, Claude Blog, DataForSEO, Facebook Ads MCP, Google Ads MCP, HubSpot, Intercom, Mailchimp, Meta Ads MCP, Metricool, Planoly, Sellbird, Semrush, Tag Manager MCP, Twenty, beehiiv.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-marketing@jopml`.
