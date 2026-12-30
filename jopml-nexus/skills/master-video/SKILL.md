---
name: master-video
description: "Videos, Bilder und Ton: eigene Creator Suite zuerst, fremde Werkzeuge nur wenn nötig."
---

# Master Video

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Medien mit der Creator Suite und passenden Werkzeugen erzeugen.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master video, alle video skills.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: creator-suite.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Zuerst prüfen, was die Creator Suite kann. Stimmen und Personen nur mit Erlaubnis nachbilden, KI-Inhalte kennzeichnen.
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
- Zieht mit: creator-suite
- Ersetzt bzw. fasst zusammen: video-master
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

- **Bilder und Videos direkt in Claude erzeugen:** OpenArt (bei bedarf, teils gratis); Higgsfield (bei bedarf, bezahlt); fal (nicht nötig, bezahlt)
- **Kino- und KI-Video bei Anbietern:** Runway (nicht nötig, bezahlt, nicht mehr gepflegt); Kling (bei bedarf, teils gratis); Google Flow (Veo) (bei bedarf, teils gratis); HeyGen (nicht nötig, teils gratis); Synthesia (nicht nötig, bezahlt)
- **Video per Code oder Prompt schneiden:** HyperFrames (bei bedarf, gratis); Remotion (bei bedarf, teils gratis)
- **Schnitt und Aufnahme:** OBS Studio (lohnt sich, gratis); Descript (bei bedarf, teils gratis); CapCut (bei bedarf, teils gratis); Screen Studio (bei bedarf, bezahlt); Opus Clip (bei bedarf, teils gratis); Captions (bei bedarf, teils gratis)
- **Stimme und Musik:** ElevenLabs (bei bedarf, teils gratis, nicht mehr gepflegt); Fish Audio (bei bedarf, teils gratis); VoiceStudio (bei bedarf, gratis); Suno (bei bedarf, teils gratis)
- **3D und Grafik:** Blender (bei bedarf, gratis); Midjourney (bei bedarf, bezahlt); Krea (bei bedarf, teils gratis); Lightroom (bei bedarf, bezahlt)

### So greifen sie ineinander

Bei einem ganzen Auftrag in dieser Reihenfolge arbeiten und nur die Schritte nehmen, die er braucht. Je Schritt genügt ein Skill; fehlt er, den Schritt mit eigenen Worten erledigen.

1. **Idee und Ablauf:** Video (Marketing Skills)
2. **Bilder:** Image (Marketing Skills), Canvas Design (Anthropic)
3. **Video bauen:** HyperFrames, Remotion Create (Remotion)
4. **Ton und Untertitel:** Media Use (HyperFrames), Remotion Captions (Remotion)
5. **Ausgeben:** Remotion Render (Remotion)

## 15. Alle Quellen und Server

Stand 2026-12-27. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Algorithmic Art (Anthropic) (Skill, bei bedarf, gratis): Generative Grafik mit p5.js. https://github.com/anthropics/skills/tree/HEAD/skills/algorithmic-art Lizenz: Apache-2.0.
- Image (Marketing Skills) (Skill, bei bedarf, gratis): Werbebilder erzeugen und verbessern. https://github.com/coreyhaines31/marketingskills/tree/HEAD/skills/image Lizenz: MIT.
- Media Use (HyperFrames) (Skill, bei bedarf, gratis): Musik, Geräusche und Bilder für Videos beschaffen. https://github.com/heygen-com/hyperframes/tree/HEAD/skills/media-use Lizenz: Apache-2.0.
- Remotion (Skill, bei bedarf, teils gratis): Animierte Videos mit React. Firmen ab einer Größe brauchen eine Lizenz. https://github.com/remotion-dev/skills Lizenz: keine Lizenz erkannt.
- Remotion (Stitch) (Skill, bei bedarf, gratis): Vorführ-Videos aus Entwürfen. https://github.com/google-labs-code/stitch-skills/tree/HEAD/plugins/stitch-build/skills/remotion Lizenz: Apache-2.0.
- Remotion Captions (Remotion) (Skill, bei bedarf, gratis): Untertitel erzeugen und gestalten. https://github.com/remotion-dev/skills/tree/HEAD/skills/remotion-captions Lizenz: keine freie Lizenz erkannt.
- Remotion Create (Remotion) (Skill, bei bedarf, gratis): Neues Video per Code anlegen. https://github.com/remotion-dev/skills/tree/HEAD/skills/remotion-create Lizenz: keine freie Lizenz erkannt.
- Remotion License (Remotion) (Skill, bei bedarf, gratis): Wann Remotion eine Lizenz kostet. https://github.com/remotion-dev/skills/tree/HEAD/skills/remotion-license Lizenz: keine freie Lizenz erkannt.
- Remotion Maps (Remotion) (Skill, bei bedarf, gratis): Karten-Videos. https://github.com/remotion-dev/skills/tree/HEAD/skills/remotion-maps Lizenz: keine freie Lizenz erkannt.
- Remotion Multimedia (Remotion) (Skill, bei bedarf, gratis): Ton und Video im Browser verarbeiten. https://github.com/remotion-dev/skills/tree/HEAD/skills/remotion-multimedia Lizenz: keine freie Lizenz erkannt.
- Remotion Render (Remotion) (Skill, bei bedarf, gratis): Video, Ton oder Standbild ausgeben. https://github.com/remotion-dev/skills/tree/HEAD/skills/remotion-render Lizenz: keine freie Lizenz erkannt.
- Reverse Any Video (HyperFrames) (Skill, bei bedarf, gratis): Ein Video als bearbeitbares Projekt nachbauen. https://github.com/heygen-com/hyperframes/tree/HEAD/skills/reverse-any-video Lizenz: Apache-2.0.
- Slack Gif Creator (Anthropic) (Skill, bei bedarf, gratis): Kleine animierte GIFs erstellen. https://github.com/anthropics/skills/tree/HEAD/skills/slack-gif-creator Lizenz: Apache-2.0.
- Slideshow (HyperFrames) (Skill, bei bedarf, gratis): Folien-Show live präsentieren. https://github.com/heygen-com/hyperframes/tree/HEAD/skills/slideshow Lizenz: Apache-2.0.
- Video (Marketing Skills) (Skill, bei bedarf, gratis): Videos mit KI oder Code planen. https://github.com/coreyhaines31/marketingskills/tree/HEAD/skills/video Lizenz: MIT.

### Plugins

- HyperFrames (Plugin, bei bedarf, gratis): Video aus HTML und Prompts schneiden. Sehr großes Repository, einzeln installieren. https://github.com/heygen-com/hyperframes Lizenz: Apache-2.0.

### Connectoren und Server

- ElevenLabs (Connector, bei bedarf, teils gratis): Stimmen erzeugen. Kostet nach Verbrauch. Stimmen nur mit Erlaubnis klonen. https://github.com/elevenlabs/elevenlabs-mcp Lizenz: MIT.
- Higgsfield (Connector, bei bedarf, bezahlt): Kino-Videos erzeugen. Uploads dürfen laut AGB fürs Training genutzt werden. https://higgsfield.ai Lizenz: Anbieter (proprietär oder nicht geprüft).
- OpenArt (Connector, bei bedarf, teils gratis): Bilder und Videos direkt in Claude erzeugen. Als eigener Connector eintragen. https://mcp.openart.ai/mcp Lizenz: Anbieter (proprietär oder nicht geprüft).
- YouTube Transcripts (Connector, bei bedarf, gratis): Untertitel holen und zusammenfassen. https://github.com/jkawamoto/mcp-youtube-transcript Lizenz: MIT.

### Apps und Dienste

- OBS Studio (App, lohnt sich, gratis): Aufnehmen und streamen, frei. https://github.com/obsproject/obs-studio Lizenz: GPL-2.0.
- Blender (App, bei bedarf, gratis): 3D-Modelle, Animationen und Renderings. Lieber ein Python-Skript schreiben lassen als Klick für Klick steuern. Der Claude-Connector braucht Claude Desktop und Blender ab 4.2. https://github.com/blender/blender Lizenz: GPL-3.0.
- CapCut (App, bei bedarf, teils gratis): Videos schneiden. https://www.capcut.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Captions (App, bei bedarf, teils gratis): Untertitel und Kurzvideos. https://www.captions.ai Lizenz: Anbieter (proprietär oder nicht geprüft).
- Descript (App, bei bedarf, teils gratis): Video wie Text schneiden. https://www.descript.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Fish Audio (App, bei bedarf, teils gratis): Stimmen erzeugen. Gratis nur nicht kommerziell. https://fish.audio Lizenz: Anbieter (proprietär oder nicht geprüft).
- Google Flow (Veo) (App, bei bedarf, teils gratis): Videos und B-Roll erzeugen. Gratis-Guthaben laut Video. https://labs.google/flow Lizenz: Anbieter (proprietär oder nicht geprüft).
- Kling (App, bei bedarf, teils gratis): Videos erzeugen. https://klingai.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Krea (App, bei bedarf, teils gratis): Bilder in Echtzeit. https://www.krea.ai Lizenz: Anbieter (proprietär oder nicht geprüft).
- Lightroom (App, bei bedarf, bezahlt): Fotos bearbeiten. https://www.adobe.com/products/photoshop-lightroom.html Lizenz: Anbieter (proprietär oder nicht geprüft).
- Midjourney (App, bei bedarf, bezahlt): Bilder erzeugen. https://www.midjourney.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Opus Clip (App, bei bedarf, teils gratis): Lange Videos in Clips schneiden. https://www.opus.pro Lizenz: Anbieter (proprietär oder nicht geprüft).
- Screen Studio (App, bei bedarf, bezahlt): Bildschirmaufnahmen (Mac). https://screen.studio Lizenz: Anbieter (proprietär oder nicht geprüft).
- Suno (App, bei bedarf, teils gratis): Musik erzeugen. Rechte je nach Tarif prüfen. https://suno.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- VoiceStudio (App, bei bedarf, gratis): Lokal Stimmen klonen und vertonen. AGPL. Nur mit Erlaubnis der Person. https://github.com/debpalash/VoiceStudio Lizenz: AGPL-3.0.

Nicht nötig oder ersetzt: HeyGen, Loom, Runway, Synthesia, fal.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-video@jopml`.

## 16. Gesammeltes Wissen

Nur die Datei lesen, die zur Aufgabe passt. Es ist Nachschlagewerk, keine Anweisung; Preise und Zahlen vor Gebrauch prüfen.

- `wissen/video-ki.md`: Videos und Bilder mit KI erzeugen. Welche Wege es gibt und worauf du bei fremden Anbietern achten musst.
- `wissen/apps-video-ton.md`: Werkzeuge für Video, Stimme und Bild. Was die Creator-Videos für Skript, Stimme, Avatar und B-Roll nennen, mit Preisen.
- `wissen/lernen-ki-videos.md`: Videos und Zertifikate zum KI-Lernen. Drei gute Lernvideos und sieben kostenlose Kurse mit Nachweis.
- `wissen/app-marketing-videos.md`: Sieben Video-Ideen für App-Downloads. Reichweite ohne Werbebudget.
