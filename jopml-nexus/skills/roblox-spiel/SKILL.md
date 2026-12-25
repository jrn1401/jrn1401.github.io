---
name: roblox-spiel
description: "Roblox-Spiel planen, in kleinen Schritten mit Luau bauen, mit Roblox Studio MCP prüfen und Blender-Skripte für Modelle schreiben."
---

# Roblox-Spiel bauen

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Aus einer Spielidee eine geprüfte, spielbare Version machen.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: roblox, luau, roblox studio, spiel bauen, obby, tycoon.

## 3. Wann nicht
Nur Spiele spielen oder Spielzeiten verwalten (dafür gaming).

## 4. Eingaben
- Spielidee
- Stand des Spiels (Studio-Verbindung oder Skripte)
- Fehlermeldungen aus der Ausgabe

## 5. Vorgehen
1. Projektwissen lesen (Creator Vault oder Notizen im Repo).
2. Kleinste spielbare Version festlegen und in Schritte mit prüfbarem Ziel zerlegen.
3. Vorhandenes ansehen, bevor etwas neu entsteht (über Roblox Studio MCP, falls verbunden).
4. Unsichere Roblox-Funktionen in der aktuellen Doku auf create.roblox.com nachschlagen.
5. Einen Schritt bauen, Playtest starten, Ausgabe lesen. Vor der Änderung festlegen, woran man Erfolg erkennt.
6. Fehler erst nachstellen, Ursache nennen, dann klein ändern.
7. Für wiederholte 3D-Arbeit ein Blender-Python-Skript schreiben statt Klick für Klick.
8. Entscheidungen und offene Punkte ins Projektwissen eintragen.

## 6. Regeln
- Werte, Käufe und Gegenstände prüft und ändert nur der Server; Eingaben vom Client nie trauen.
- Oberflächen mit Scale bauen, am Handy und PC prüfen.
- Keine Cheats, Exploits oder Umgehung von Schutz.
- Keine fremden Modelle oder Skripte ohne Erlaubnis übernehmen; Free Models vor dem Nutzen auf versteckte Skripte prüfen.
- Die Roblox-Regeln für Inhalte und junge Spieler einhalten.

## 7. Sicherheit
- Studio MCP kann jedes Spiel ändern, das sich öffnen lässt: nur vertrauenswürdige Programme verbinden, vorher Kopie sichern.
- Nie ohne Zustimmung veröffentlichen.
- Schlüssel und Tokens nie in Chats oder Skripte schreiben.

## 8. Prüfung und Tests
- Playtest ohne Fehler in der Ausgabe
- Server und Client getrennt geprüft
- Menü am Handyformat angesehen

## 9. Ergebnis
Geänderte Skripte, wie man sie im Playtest prüft, und was ungetestet ist.

## 10. Zusammenspiel
- Zieht mit: testen-debuggen
- Ersetzt bzw. fasst zusammen: roblox-entwicklung
- Gehört zu: Entwicklung

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Ohne Studio-Verbindung kann die KI nichts im Spiel sehen oder ausführen.

## 13. Pflege
Version 1.0.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).
