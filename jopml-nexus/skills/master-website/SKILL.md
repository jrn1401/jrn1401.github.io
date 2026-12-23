---
name: master-website
description: "Alles rund um Websites und Design an einem Einstieg: Seitenaufbau, Stil, Prüfung gegen den KI-Look und Pflichtangaben."
---

# Master Website

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Ein Einstieg für neue und bestehende Websites.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master website, alle website skills, alle design skills.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: website-bauen, ui-ohne-ki-look, design-system, website-compliance.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Reihenfolge bei einer neuen Seite: website-bauen, dann design-system, dann ui-ohne-ki-look, zum Schluss website-compliance.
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
- Zieht mit: website-bauen, ui-ohne-ki-look, design-system, website-compliance
- Ersetzt bzw. fasst zusammen: website-master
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

- Impeccable (Plugin, lohnt sich, gratis): Findet und behebt typische KI-Fehler im Design. Lädt beim ersten Start ein eigenes Programm nach (mit Prüfsumme) und läuft nach jeder Dateiänderung mit. Deshalb nicht im Sammelpaket, bitte selbst entscheiden. https://github.com/pbakaus/impeccable Lizenz: Apache-2.0.
- Unslop (Skill, lohnt sich, gratis): Listet KI-Muster auf und repariert sie in Durchgängen, auch bei reinem HTML und CSS. CC BY 4.0: bei Übernahme von Text den Urheber nennen. https://github.com/heydamir/unslop Lizenz: CC-BY-4.0.
- 21st.dev Magic (Connector, bei bedarf, teils gratis): Sucht fertige UI-Bausteine bei 21st.dev. Nur für React, API-Schlüssel nötig. https://github.com/21st-dev/magic-mcp Lizenz: ISC.
- Diagram Design (Skill, bei bedarf, gratis): Diagramme im Magazin-Look für Erklär-Grafiken. https://github.com/cathrynlavery/diagram-design Lizenz: MIT.
- Hairline (Skill, bei bedarf, gratis): Linien-Animationen, die der Maus folgen, als eine HTML-Datei. https://github.com/lucasmarkes/hairline Lizenz: MIT.
- LukeW MCP (Connector, bei bedarf, gratis): Gestaltungsrat aus den Texten von Luke Wroblewski. Adresse nur aus dem Video, Betreiber nicht geprüft. https://lukew.com/MCP Lizenz: Anbieter (proprietär oder nicht geprüft).
- pixelfx (Skill, bei bedarf, gratis): 244 Pixel-Effekte für Browser-Spiele. Nur für Spiele. https://github.com/patch-gg/pixelfx Lizenz: MIT.
- stack-diagram (Skill, bei bedarf, gratis): Macht aus einem Satz ein Architekturbild mit Logos. https://github.com/caru-ini/stack-diagram Lizenz: MIT.
- Taste (Skill, bei bedarf, gratis): Geschmacksregeln gegen generische KI-Seiten. Gleiches Ziel wie Impeccable und Unslop. https://github.com/Leonxlnx/taste-skill Lizenz: MIT.
- Bolt (App, bei bedarf, teils gratis): App-Baukasten im Browser. https://bolt.new Lizenz: Anbieter (proprietär oder nicht geprüft).
- Efferd (App, bei bedarf, teils gratis): Fertige React-Blöcke als Vorbild für Login und Dashboard. https://efferd.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Framer (App, bei bedarf, teils gratis): Websites bauen ohne Code. https://www.framer.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Jitter (App, bei bedarf, teils gratis): Motion-Design im Browser. https://jitter.video Lizenz: Anbieter (proprietär oder nicht geprüft).
- Lovable (App, bei bedarf, teils gratis): App-Baukasten: aus Text wird eine Web-App. https://lovable.dev Lizenz: Anbieter (proprietär oder nicht geprüft).
- Neuform (App, bei bedarf, teils gratis): Sammlung von Stilen als DESIGN.md. Adresse war im Video nicht lesbar. Lizenz: unbekannt.
- Penpot (App, bei bedarf, gratis): Freie Alternative zu Figma. https://github.com/penpot/penpot Lizenz: MPL-2.0.
- Replit (App, bei bedarf, teils gratis): Bauen und veröffentlichen im Browser. https://replit.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Spline (App, bei bedarf, teils gratis): 3D-Grafiken für Webseiten. https://spline.design Lizenz: Anbieter (proprietär oder nicht geprüft).
- SuperDesign (App, bei bedarf, teils gratis): Stil-Prompts zum Kopieren. Eigene Lizenz mit AGPL-Teilen, nur Ideen übernehmen. https://github.com/superdesigndev/superdesign Lizenz: eigene Lizenz.
- v0 (App, bei bedarf, teils gratis): Oberflächen aus Text erzeugen. https://v0.app Lizenz: Anbieter (proprietär oder nicht geprüft).

Alles in einem Schritt (Claude Code): `/plugin marketplace add jrn1401/jopml-nexus`, dann `/plugin install master-website@jopml`.
