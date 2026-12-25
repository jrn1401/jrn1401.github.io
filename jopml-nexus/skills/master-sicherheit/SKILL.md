---
name: master-sicherheit
description: "Sicherheitsprüfung, Datenschutz und Pflichtangaben an einem Einstieg."
---

# Master Sicherheit und Recht

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Vor Veröffentlichung Sicherheit und Pflichten in einem Durchgang prüfen.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master sicherheit, sicherheits-check komplett, alle recht skills.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: sicherheit, website-compliance, supabase-rls.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Erst sicherheit (Schlüssel, Rechte, Zugriffe), dann website-compliance. Keine Rechtsberatung geben.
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
- Zieht mit: sicherheit, website-compliance, supabase-rls
- Ersetzt bzw. fasst zusammen: sicherheit-master
- Gehört zu: Master

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Kein Ersatz für ein Sicherheitsaudit oder Rechtsberatung.

## 13. Pflege
Version 1.0.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).

## 14. Wann welches Werkzeug

Erst den Fall wählen, dann das erste passende Werkzeug. Schon Vorhandenes geht vor, Bezahltes nur mit Zustimmung.

- **Fremde Skills vor dem Installieren prüfen:** SkillSpector (lohnt sich, gratis)
- **Code beim Schreiben absichern:** Security Guidance (lohnt sich, gratis)
- **Passwörter:** Bitwarden (bei bedarf, teils gratis); Vaultwarden (lohnt sich, gratis); 1Password (nicht nötig, bezahlt)
- **Fernzugriff sicher:** Tailscale (schon da, teils gratis); Twingate (bei bedarf, teils gratis); WireGuard (bei bedarf, gratis); Cloudflare Tunnel (bei bedarf, teils gratis)

## 15. Alle Quellen und Server

Stand 2026-12-25. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Trail of Bits Skills (Skill, bei bedarf, gratis): Sicherheitsprüfung von Code. Bei Übernahme von Text Urheber nennen und gleich lizenzieren. https://github.com/trailofbits/skills Lizenz: CC-BY-SA-4.0.

### Plugins

- Security Guidance (Plugin, lohnt sich, gratis): Warnt beim Programmieren vor Sicherheitslücken. Von Anthropic. Prüft nach Antworten mit, das kostet Verbrauch. https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance Lizenz: Apache-2.0.

### Apps und Dienste

- SkillSpector (App, lohnt sich, gratis): Bewertet fremde Skills vor dem Installieren von 0 bis 100. Ersetzt das Lesen nicht. https://github.com/NVIDIA/SkillSpector Lizenz: Apache-2.0.
- Vaultwarden (App, lohnt sich, gratis): Eigener Passwort-Tresor für die Bitwarden-Apps. Nur mit HTTPS und geprüftem Backup. https://github.com/dani-garcia/vaultwarden Lizenz: AGPL-3.0.
- Bitwarden (App, bei bedarf, teils gratis): Passwort-Manager. https://bitwarden.com Lizenz: Anbieter (proprietär oder nicht geprüft).

Nicht nötig oder ersetzt: 1Password, LastPass.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-sicherheit@jopml`.
