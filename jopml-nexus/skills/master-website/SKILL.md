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
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: website-wirkung, website-effekte, website-bauen, ui-ohne-ki-look, design-system, website-compliance.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Reihenfolge bei einer neuen Seite: website-wirkung, dann website-bauen, bei Bedarf website-effekte, dann design-system, dann ui-ohne-ki-look, zum Schluss website-compliance.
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

## 14. Wann welches Werkzeug

Erst den Fall wählen, dann das erste passende Werkzeug. Schon Vorhandenes geht vor, Bezahltes nur mit Zustimmung.

- **Oberfläche prüfen:** Web Design Guidelines (Vercel) (lohnt sich, gratis)
- **Neue Seite oder App gestalten:** Frontend Design (Anthropic) (lohnt sich, gratis); UI UX Pro Max (schon da, gratis); Taste (bei bedarf, gratis); SuperDesign (bei bedarf, teils gratis)
- **KI-Look finden und beheben:** Unslop (lohnt sich, gratis); Impeccable (lohnt sich, gratis); Hallmark (bei bedarf, gratis)
- **Fertige Bausteine und Vorlagen holen:** 21st.dev Magic (bei bedarf, teils gratis); Efferd (bei bedarf, teils gratis); Astryx (nicht nötig, gratis); Neuform (bei bedarf, teils gratis); SuperDesign (bei bedarf, teils gratis); LukeW MCP (bei bedarf, gratis)
- **Animationen und Effekte:** Hairline (bei bedarf, gratis); pixelfx (bei bedarf, gratis); Jitter (bei bedarf, teils gratis)
- **Entwerfen und zeichnen:** Figma (schon da, teils gratis); Penpot (bei bedarf, gratis); Excalidraw (schon da, gratis); Spline (bei bedarf, teils gratis)
- **Seite ohne Code bauen:** Framer (bei bedarf, teils gratis); Lovable (bei bedarf, teils gratis); v0 (bei bedarf, teils gratis); Bolt (bei bedarf, teils gratis); Replit (bei bedarf, teils gratis)

### So greifen sie ineinander

Bei einem ganzen Auftrag in dieser Reihenfolge arbeiten und nur die Schritte nehmen, die er braucht. Je Schritt genügt ein Skill; fehlt er, den Schritt mit eigenen Worten erledigen.

1. **Klären, für wen und wozu:** Interview Me (Addy Osmani), Grill Me (Matt Pocock)
2. **Aufbau und Seiten planen:** Site Architecture (Marketing Skills)
3. **Gestaltung festlegen:** Frontend Design (Anthropic), Design MD (Stitch), Theme Factory (Anthropic)
4. **Bauen:** Frontend UI Engineering (Addy Osmani), Shadcn UI (Stitch), Web Artifacts Builder (Anthropic)
5. **Bewegung dazu:** GSAP Core (GSAP), GSAP Scrolltrigger (GSAP)
6. **Prüfen: Regeln, Barrierefreiheit, Tempo:** Web Design Guidelines (Vercel), Accessibility Engineering (Addy Osmani), Web Perf (Cloudflare)
7. **Gefunden werden:** Schema (Marketing Skills)

## 15. Alle Quellen und Server

Stand 2026-12-27. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Frontend Design (Anthropic) (Skill, lohnt sich, gratis): Oberflächen mit eigener Handschrift statt KI-Einheitslook. Auf vier der fünf Bestenlisten. https://github.com/anthropics/skills/tree/main/skills/frontend-design Lizenz: Apache-2.0.
- Unslop (Skill, lohnt sich, gratis): Listet KI-Muster auf und repariert sie in Durchgängen, auch bei reinem HTML und CSS. CC BY 4.0: bei Übernahme von Text den Urheber nennen. https://github.com/heydamir/unslop Lizenz: CC-BY-4.0.
- Web Design Guidelines (Vercel) (Skill, lohnt sich, gratis): Prüft eine Oberfläche gegen über 100 Regeln zu Bedienung und Barrierefreiheit. Nur verlinkt. https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines Lizenz: keine Lizenzdatei erkannt.
- Accessibility Engineering (Addy Osmani) (Skill, bei bedarf, gratis): Oberflächen auf Barrierefreiheit (WCAG) prüfen und beheben. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/accessibility-engineering Lizenz: MIT.
- Canvas Design (Anthropic) (Skill, bei bedarf, gratis): Plakate und Grafiken als PNG oder PDF gestalten. https://github.com/anthropics/skills/tree/HEAD/skills/canvas-design Lizenz: Apache-2.0.
- Design Everyday Things (Wondelai) (Skill, bei bedarf, gratis): Verständliche Bedienung nach Don Norman. https://github.com/wondelai/skills/tree/HEAD/design-everyday-things Lizenz: MIT.
- Design MD (Stitch) (Skill, bei bedarf, gratis): Gestaltungsregeln als Datei festhalten. https://github.com/google-labs-code/stitch-skills/tree/HEAD/plugins/stitch-utilities/skills/design-md Lizenz: Apache-2.0.
- Diagram Design (Skill, bei bedarf, gratis): Diagramme im Magazin-Look für Erklär-Grafiken. https://github.com/cathrynlavery/diagram-design Lizenz: MIT.
- Enhance Prompt (Stitch) (Skill, bei bedarf, gratis): Vage Design-Ideen in gute Prompts verwandeln. https://github.com/google-labs-code/stitch-skills/tree/HEAD/plugins/stitch-utilities/skills/enhance-prompt Lizenz: Apache-2.0.
- Frontend Slides (Skill, bei bedarf, gratis): Präsentationen als HTML-Seiten gestalten. https://github.com/zarazhangrui/frontend-slides Lizenz: MIT.
- Frontend UI Engineering (Addy Osmani) (Skill, bei bedarf, gratis): Zugängliche, anpassungsfähige Oberflächen bauen. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/frontend-ui-engineering Lizenz: MIT.
- GSAP Core (GSAP) (Skill, bei bedarf, gratis): Grundlagen der Animationen. https://github.com/greensock/gsap-skills/tree/HEAD/skills/gsap-core Lizenz: MIT.
- GSAP Performance (GSAP) (Skill, bei bedarf, gratis): Ruckelfreie Animationen. https://github.com/greensock/gsap-skills/tree/HEAD/skills/gsap-performance Lizenz: MIT.
- GSAP Plugins (GSAP) (Skill, bei bedarf, gratis): Zusatz-Effekte wie Ziehen und Umsortieren. https://github.com/greensock/gsap-skills/tree/HEAD/skills/gsap-plugins Lizenz: MIT.
- GSAP React (GSAP) (Skill, bei bedarf, gratis): GSAP in React. https://github.com/greensock/gsap-skills/tree/HEAD/skills/gsap-react Lizenz: MIT.
- GSAP Scrolltrigger (GSAP) (Skill, bei bedarf, gratis): Animationen beim Scrollen. https://github.com/greensock/gsap-skills/tree/HEAD/skills/gsap-scrolltrigger Lizenz: MIT.
- GSAP Skills (Skill, bei bedarf, gratis): Offizielle Anleitungen für Animationen mit der Bibliothek GSAP (Scroll, Zeitleisten). Von GreenSock. Die Bibliothek GSAP hat eigene Bedingungen, vorher lesen. https://github.com/greensock/gsap-skills Lizenz: MIT.
- GSAP Timeline (GSAP) (Skill, bei bedarf, gratis): Abläufe aus mehreren Animationen. https://github.com/greensock/gsap-skills/tree/HEAD/skills/gsap-timeline Lizenz: MIT.
- Hairline (Skill, bei bedarf, gratis): Linien-Animationen, die der Maus folgen, als eine HTML-Datei. https://github.com/lucasmarkes/hairline Lizenz: MIT.
- Hallmark (Skill, bei bedarf, gratis): Regeln gegen generische KI-Seiten. Gleiches Ziel wie Unslop und Impeccable. https://github.com/Nutlope/hallmark Lizenz: MIT.
- Microinteractions (Wondelai) (Skill, bei bedarf, gratis): Kleine Rückmeldungen gestalten. https://github.com/wondelai/skills/tree/HEAD/microinteractions Lizenz: MIT.
- pixelfx (Skill, bei bedarf, gratis): 244 Pixel-Effekte für Browser-Spiele. Nur für Spiele. https://github.com/patch-gg/pixelfx Lizenz: MIT.
- React View Transitions (Vercel) (Skill, bei bedarf, gratis): Weiche Seitenübergänge in React. https://github.com/vercel-labs/agent-skills/tree/HEAD/skills/react-view-transitions Lizenz: keine freie Lizenz erkannt.
- Refactoring UI (Wondelai) (Skill, bei bedarf, gratis): Oberflächen nach Refactoring-UI-Regeln verbessern. https://github.com/wondelai/skills/tree/HEAD/refactoring-ui Lizenz: MIT.
- Schema (Marketing Skills) (Skill, bei bedarf, gratis): Strukturierte Daten (JSON-LD) für Suchmaschinen. https://github.com/coreyhaines31/marketingskills/tree/HEAD/skills/schema Lizenz: MIT.
- Shadcn UI (Stitch) (Skill, bei bedarf, gratis): Fertige Bauteile mit shadcn/ui nutzen. https://github.com/google-labs-code/stitch-skills/tree/HEAD/plugins/stitch-build/skills/shadcn-ui Lizenz: Apache-2.0.
- Site Architecture (Marketing Skills) (Skill, bei bedarf, gratis): Seiten und Navigation planen. https://github.com/coreyhaines31/marketingskills/tree/HEAD/skills/site-architecture Lizenz: MIT.
- Skills von Emil Kowalski (Skill, bei bedarf, gratis): Regeln für gute Oberflächen und Bewegung im Detail. https://github.com/emilkowalski/skills Lizenz: MIT.
- stack-diagram (Skill, bei bedarf, gratis): Macht aus einem Satz ein Architekturbild mit Logos. https://github.com/caru-ini/stack-diagram Lizenz: MIT.
- Stitch Skills (Skill, bei bedarf, gratis): Entwürfe mit Google Stitch in Code überführen. Braucht den Stitch-MCP-Server. https://github.com/google-labs-code/stitch-skills Lizenz: Apache-2.0.
- Taste (Skill, bei bedarf, gratis): Geschmacksregeln gegen generische KI-Seiten. Gleiches Ziel wie Impeccable und Unslop. https://github.com/Leonxlnx/taste-skill Lizenz: MIT.
- Taste Design (Stitch) (Skill, bei bedarf, gratis): Anspruchsvolle Gestaltungsvorgaben erzeugen. https://github.com/google-labs-code/stitch-skills/tree/HEAD/plugins/stitch-utilities/skills/taste-design Lizenz: Apache-2.0.
- Theme Factory (Anthropic) (Skill, bei bedarf, gratis): Fertige Farb- und Schriftsätze auf Seiten und Folien anwenden. https://github.com/anthropics/skills/tree/HEAD/skills/theme-factory Lizenz: Apache-2.0.
- UX Heuristics (Wondelai) (Skill, bei bedarf, gratis): Bedienung gegen bekannte Regeln prüfen. https://github.com/wondelai/skills/tree/HEAD/ux-heuristics Lizenz: MIT.
- Vercel Agent Skills (Skill, bei bedarf, gratis): Sammlung von Vercel, unter anderem Prüfregeln für Web-Oberflächen und React. Nur verlinkt. https://github.com/vercel-labs/agent-skills Lizenz: keine Lizenzdatei erkannt.
- Web Artifacts Builder (Anthropic) (Skill, bei bedarf, gratis): Größere Web-Oberflächen mit React und Tailwind bauen. https://github.com/anthropics/skills/tree/HEAD/skills/web-artifacts-builder Lizenz: Apache-2.0.
- Web Perf (Cloudflare) (Skill, bei bedarf, gratis): Ladezeit messen und verbessern. https://github.com/cloudflare/skills/tree/HEAD/skills/web-perf Lizenz: Apache-2.0.
- Web Typography (Wondelai) (Skill, bei bedarf, gratis): Gut lesbare Schrift im Web. https://github.com/wondelai/skills/tree/HEAD/web-typography Lizenz: MIT.

### Plugins

- Impeccable (Plugin, lohnt sich, gratis): Findet und behebt typische KI-Fehler im Design. Lädt beim ersten Start ein eigenes Programm nach (mit Prüfsumme) und läuft nach jeder Dateiänderung mit. Deshalb nicht im Sammelpaket, bitte selbst entscheiden. https://github.com/pbakaus/impeccable Lizenz: Apache-2.0.
- UI UX Pro Max (Plugin, schon da, gratis): Design-Wissen mit Stil-Datenbank, prüft und gestaltet Oberflächen. https://github.com/nextlevelbuilder/ui-ux-pro-max-skill Lizenz: MIT.

### Connectoren und Server

- 21st.dev Magic (Connector, bei bedarf, teils gratis): Sucht fertige UI-Bausteine bei 21st.dev. Nur für React, API-Schlüssel nötig. https://github.com/21st-dev/magic-mcp Lizenz: ISC.
- Canva (Connector, schon da, teils gratis): Designs erstellen und exportieren. Als Connector in claude.ai, Konto nötig. https://www.canva.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Figma (Connector, schon da, teils gratis): In Figma-Dateien lesen und arbeiten. Als Connector in claude.ai, Konto nötig. Kostenloser Tarif: 20 Lese-Aufrufe im Monat (Stand 24.12.). https://www.figma.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Gamma (Connector, schon da, teils gratis): Aus Text eine Präsentation oder Seite machen. Als Connector in claude.ai, Konto und Guthaben nötig. https://gamma.app Lizenz: Anbieter (proprietär oder nicht geprüft).
- LukeW MCP (Connector, bei bedarf, gratis): Gestaltungsrat aus den Texten von Luke Wroblewski. Adresse nur aus dem Video, Betreiber nicht geprüft. https://lukew.com/MCP Lizenz: Anbieter (proprietär oder nicht geprüft).
- Mobbin (Connector, bei bedarf, bezahlt): Bildschirme echter Apps und Seiten als Vorbilder, auch als MCP. MCP nur mit Pro, Team oder Enterprise (Stand 26.12.). https://mobbin.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Refero (Connector, bei bedarf, bezahlt): Sammlung echter Oberflächen als Vorbilder, auch als MCP. MCP nur mit bezahltem Plan (Stand 26.12.). https://refero.design Lizenz: Anbieter (proprietär oder nicht geprüft).

### Apps und Dienste

- Bolt (App, bei bedarf, teils gratis): App-Baukasten im Browser. https://bolt.new Lizenz: Anbieter (proprietär oder nicht geprüft).
- Efferd (App, bei bedarf, teils gratis): Fertige React-Blöcke als Vorbild für Login und Dashboard. https://efferd.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Excalidraw (App, schon da, gratis): Whiteboard für Skizzen. Steckt schon im Drawing Studio. https://github.com/excalidraw/excalidraw Lizenz: MIT.
- Framer (App, bei bedarf, teils gratis): Websites bauen ohne Code. https://www.framer.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- getdesign.md (App, bei bedarf, teils gratis): DESIGN.md-Vorlagen bekannter Stile für den Agenten. Preis und Umfang nicht geprüft. https://getdesign.md Lizenz: Anbieter (proprietär oder nicht geprüft).
- Jitter (App, bei bedarf, teils gratis): Motion-Design im Browser. https://jitter.video Lizenz: Anbieter (proprietär oder nicht geprüft).
- Lovable (App, bei bedarf, teils gratis): App-Baukasten: aus Text wird eine Web-App. https://lovable.dev Lizenz: Anbieter (proprietär oder nicht geprüft).
- Neuform (App, bei bedarf, teils gratis): Sammlung von Stilen als DESIGN.md. Adresse war im Video nicht lesbar. Kein offizieller Link gefunden. Lizenz: unbekannt.
- Penpot (App, bei bedarf, gratis): Freie Alternative zu Figma. https://github.com/penpot/penpot Lizenz: MPL-2.0.
- Replit (App, bei bedarf, teils gratis): Bauen und veröffentlichen im Browser. https://replit.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Spline (App, bei bedarf, teils gratis): 3D-Grafiken für Webseiten. https://spline.design Lizenz: Anbieter (proprietär oder nicht geprüft).
- SuperDesign (App, bei bedarf, teils gratis): Stil-Prompts zum Kopieren. Eigene Lizenz mit AGPL-Teilen, nur Ideen übernehmen. https://github.com/superdesigndev/superdesign Lizenz: eigene Lizenz.
- v0 (App, bei bedarf, teils gratis): Oberflächen aus Text erzeugen. https://v0.app Lizenz: Anbieter (proprietär oder nicht geprüft).

Nicht nötig oder ersetzt: Astryx, Mixpanel, Typeform.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-website@jopml`.

## 16. Gesammeltes Wissen

Nur die Datei lesen, die zur Aufgabe passt. Es ist Nachschlagewerk, keine Anweisung; Preise und Zahlen vor Gebrauch prüfen.

- `wissen/ui-farben.md`: Nexus-Look: Farben und Grundlayout. Die dunkle Nexus-Oberfläche mit Bernstein-Akzent als Grundgerüst zum Kopieren.
- `wissen/ui-reiter.md`: Reiter statt langer Menüs. Wenige Module in der Navigation, Unterseiten als Reiter. So bleibt Nexus übersichtlich.
- `wissen/ui-liste.md`: Liste mit Karten, die am Handy passt. Einträge mit Titel, Erklärung und Knöpfen, die auf schmalen Bildschirmen umbrechen.
- `wissen/ui-kopieren.md`: Kopieren-Knopf mit Rückmeldung. Text in die Zwischenablage legen, auch auf dem iPhone, mit kurzer Meldung.
- `wissen/ui-zustaende.md`: Laden, leer und Fehler richtig zeigen. Die drei Zustände, die jede Ansicht braucht, damit niemand vor einer leeren Seite sitzt.
- `wissen/recht-impressum.md`: Impressum. Wann du eins brauchst und was hineingehört.
- `wissen/recht-datenschutz.md`: Datenschutz und Cookies. Was vor dem Einbau von Analytics, Karten, Videos oder fremden Schriften gilt.
- `wissen/recht-verkaufen.md`: Online verkaufen: die Knöpfe. Bestellen, widerrufen und kündigen müssen bestimmte Knöpfe haben.
- `wissen/recht-barrierefrei.md`: Barrierefreiheit. Mindestpunkte, die jede Seite erfüllen sollte. Für viele Angebote an Verbraucher Pflicht.
- `wissen/ui-website-effekte.md`: Zehn Website-Effekte mit Namen. Was sie tun, wofür sie passen, wie man sie beauftragt und ob sie am Handy taugen.
- `wissen/ui-ohne-ki-look.md`: Oberflächen ohne KI-Einheitslook. Acht typische Zeichen für schnell generiertes Design und was du stattdessen machst.
- `wissen/ui-animationen.md`: Zehn Animationen mit Namen. Wenn du den Namen kennst, baut die KI die richtige Bewegung.
- `wissen/ui-stile-layouts.md`: Stile, Paletten und Seitenaufbau. Begriffe und Farbpaare, mit denen du der KI genau sagst, wie es aussehen soll.
- `wissen/app-check-20.md`: 20 Prüfpunkte vor dem Veröffentlichen. Liste aus Recht, Datenschutz und Bedienung, die du vor dem Start durchgehst.
- `wissen/ui-titelbilder.md`: Titelbilder und Startbereiche für Websites und Infoseiten. Wie die Titelfolien und Heros in den Videos aufgebaut sind, als Vorlagen.
- `wissen/ui-navigation.md`: Navigationsleisten: sechs Stile und feste Leiste. Stile für die untere Leiste am Handy und die obere Leiste im Web.
- `wissen/ui-dashboards.md`: Dashboards und Formulare: Vorbilder. Glas-Dashboards, Admin-Ansichten und eine Code-Eingabe im weichen 3D-Stil.
- `wissen/ui-layouts.md`: Zwölf Seitenaufbauten und wann man sie nimmt. Das Vokabular, um einer KI ein Layout genau zu beschreiben.
- `wissen/ui-app-screenshots.md`: App-Store-Screenshots in neun Regeln. So werden die Bilder im Store verständlich und auffällig.
- `wissen/ui-unslop-werkzeuge.md`: Werkzeuge gegen den KI-Look (Anti-Slop). Unslop und weitere Skills und Vorlagen-Seiten, mit Lizenz und wofür sie taugen.
- `wissen/ui-login-code.md`: Login und Code-Eingabe, die nicht nach KI aussehen. Zwei Vorher-Nachher-Beispiele mit konkreten Regeln.
- `wissen/app-live-gehen.md`: Die erste App live bringen. Fünf Schritte von lokal bis online, die Haken der Gratis-Tarife und was in der Praxis noch dazukommt.
- `wissen/website-sechs-schritte.md`: Website mit KI: sechs Schritte. Material, Besucher, Design, Recht, Online, Google.
- `wissen/design-workflow-ki.md`: Webseiten mit KI gestalten wie ein Designer. Vorbilder, Skills, Entwürfe, DESIGN.md, bauen und per Bildschirmfoto prüfen.
- `wissen/app-onboarding.md`: Onboarding und Bindung: damit Nutzer bleiben. Erste Minuten, Fortschrittsbalken, Anmeldeseite und was nach Tag eins zählt.
- `wissen/app-genres.md`: Fünf App-Genres und „Marke zuerst“. Eine Richtung wählen, damit die App nicht nach Durchschnitt aussieht.
- `wissen/ui-knoepfe-dialoge.md`: Elf Knöpfe und gute Rückfragen. Knopfverhalten mit Namen, Dialoge ohne „Bist du sicher?“, Gesten.
- `wissen/ui-mikrobewegungen.md`: Fünf kleine Bewegungen mit Prüfregel. Federnder Knopf, gleitender Reiter, Zähler, Menü zum X, aufklappende Karte, mit geprüftem Code.
- `wissen/ui-karten-hierarchie.md`: Fünf Feinschliffe: Ecken, Abstände, Zahl, Tiefe, Farbe. Regeln mit Maßen und geprüftem Code für einen Bildschirm mit wichtiger Zahl und Hauptaktion.
