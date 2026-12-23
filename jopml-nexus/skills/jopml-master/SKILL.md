---
name: jopml-master
description: "Immer zuerst bei Arbeit am JOPML-Ökosystem (Nexus, Creator Suite, KI-Netz, Draw Studio, Homelab, Events): wählt die passenden Fach-Skills und hält die Grundregeln ein."
---

# JOPML Master

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.1.0 -->

## 1. Zweck
Ein Einstieg für alles im JOPML-Ökosystem. Der Skill entscheidet, welche Fach-Skills dazukommen, und sorgt dafür, dass bestehende Systeme erhalten bleiben und nichts doppelt gebaut wird.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: jopml, nexus, ökosystem, masterprompt, alles, gesamt, bestandsaufnahme.

## 3. Wann nicht
Reine Kurzfragen ohne Bezug zu JOPML.

## 4. Eingaben
- Auftrag in eigenen Worten
- betroffene Repos (jrn1401/jopml-nexus, jrn1401/creator-suite, jrn1401/homelab-kit)
- Projekt-Memory /areas/*

## 5. Vorgehen
1. Bestand lesen: README, CLAUDE.md, ROADMAP/CHANGELOG, Projekt-Memory, offene PRs.
2. Grundlagen aus allem: erst planen, klein bauen, testen, Rechte und Schlüssel prüfen, verständlich gestalten, ehrlich berichten.
3. Fach-Skills wählen: catalog/skills.json → pickSkills(Auftrag). Größere Themen über die Themen-Master (master-website, master-entwicklung, master-sicherheit, master-ki, master-homelab, master-video, master-marketing, master-wissen).
4. Plan in kleinen Schritten, je Schritt ein Entwurfs-PR mit Tests.
5. Status ehrlich melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
6. Ist Nexus verbunden (KI-Link oder MCP): zuerst den Stand im Creator Vault lesen und Ergebnisse am Ende dort eintragen.
7. Rechenlast nach ki-router verteilen: eigene lokale Modelle und KI-Netz zuerst, bezahlte Dienste nur mit Zustimmung. Ohne Nexus normal weiterarbeiten.

## 6. Regeln
- Funktionierende Systeme erhalten, nichts parallel nachbauen.
- Alle normalen Funktionen für alle angemeldeten Nutzer, nur Admin-Dinge exklusiv.
- Produktive Migrationen und unumkehrbare Schritte nur mit Freigabe von jrn.

## 7. Sicherheit
- Keine Geheimnisse in Frontend, Logs, Commits.
- Keine Umgehung von Anbieterbedingungen, Kontingenten oder Rate Limits.

## 8. Prüfung und Tests
- Jeder PR hat Tests, die tatsächlich gelaufen sind.
- CI grün, bevor gemergt wird.

## 9. Ergebnis
Kurzer Bericht mit Ergebnis, Links (PR, Doc, Nexus) und dem, was jrn entscheiden muss.

## 10. Zusammenspiel
- Zieht mit: –
- Ersetzt bzw. fasst zusammen: jopml-system, jopml-orchestrator, master-skill
- Gehört zu: Steuerung

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Kein Ersatz für Rechtsberatung, Steuerberatung oder Sicherheitsaudit durch Fachleute.

## 13. Pflege
Version 1.1.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).
