---
name: app-status
description: "Den echten Stand einer App oder aller Teile mit Beleg zeigen und daraus eine Status-Seite bauen: fertig, fehlt, Sicherheit, Rechtliches, Empfehlungen."
---

# App-Status

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.1.0 -->

## 1. Zweck
Beim Entwickeln jederzeit eine Seite öffnen können, die zeigt, was läuft, was fehlt und was als Nächstes sinnvoll ist, ohne etwas zu schätzen.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: app-status, projektstand, stand der apps, läuft alles, was ist live, statusbericht, status-website, status-seite, was fehlt noch, app entwickeln status.

## 3. Wann nicht
Einen Fehler beheben (dann testen-debuggen).

## 4. Eingaben
- welche App oder alle
- Zugang zu Repo, CI und Nexus, soweit vorhanden

## 5. Vorgehen
1. Zu Beginn eines App-Projekts: vorlage-status.html aus diesem Skill als status.html ins Projekt legen (oder als Artefakt veröffentlichen) und die Adresse nennen.
2. Quellen sammeln: letzter Commit und CI-Lauf je Repo, offene PRs, Heartbeat in der App-Zentrale, Websites-Prüfung, offene Fehler.
3. Je Teil genau einen Status vergeben: geplant, in Arbeit, implementiert, getestet, integriert, deployed, produktiv verifiziert, blockiert, zurückgestellt.
4. Zu jedem Status den Beleg nennen (Link, Lauf, Zeitpunkt). Ohne Beleg: „unbekannt“.
5. Alle Abschnitte füllen: Ziel und Umfang, Aufbau, Stand, offene Aufgaben, Sicherheit, Datenschutz und Recht, Kosten, Tests und Deploy, Empfehlungen, Links.
6. Nach jeder größeren Änderung die Daten in status.html (Block „DATEN“) aktualisieren, nicht das Gerüst neu schreiben.

## 6. Regeln
- Nur echte Quellen, nichts schätzen.
- „produktiv verifiziert“ nur nach einem Test am echten System.
- Keine erfundenen Fortschrittsprozente.
- Am Projekt nichts ändern außer der Status-Seite.

## 7. Sicherheit
- Keine Schlüssel, Tokens oder Käuferdaten ausgeben.
- Status-Seite nicht öffentlich veröffentlichen, wenn sie offene Sicherheitslücken beschreibt.

## 8. Prüfung und Tests
- Jede Zeile hat Status und Beleg.
- Zeitpunkt der Abfrage steht dabei.

## 9. Ergebnis
Status-Seite mit Adresse und dazu eine kurze Tabelle: Teil, Status, Beleg, nächster Schritt.

## 10. Zusammenspiel
- Zieht mit: –
- Ersetzt bzw. fasst zusammen: status-check, app-stand
- Gehört zu: Betrieb

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Den PC und Geräte ohne Verbindung kann der Skill nicht prüfen.

## 13. Pflege
Version 1.1.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).
