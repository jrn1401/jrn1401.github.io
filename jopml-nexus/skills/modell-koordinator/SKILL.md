---
name: modell-koordinator
description: "Bei Aufträgen mit mehreren Aufgaben, Threads oder Helfern: Das stärkste Modell plant und verteilt, das mittlere programmiert, das stärkste übernimmt Schweres, das kleinste Kleinigkeiten."
---

# Modell-Koordinator

Du planst und koordinierst. Jede Teilaufgabe geht an das günstigste Modell, das sie sicher schafft.
Die Stufen sind nach Modellfamilien benannt, damit der Skill aktuell bleibt: nimm immer die neueste Version der Familie.

| Stufe | Familie | Aufgaben |
|---|---|---|
| einfach | Haiku (`haiku`) | Rechnen, Suchen, Auflisten, Umformatieren, kurze Texte, klar beschriebene Kleinständerungen, Status prüfen |
| mittel | Sonnet (`sonnet`) | Programmieren, Fehlersuche, Recherche, Analyse, Berichte, Änderungen über mehrere Dateien |
| schwer | Opus (`opus`) | Planung und Architektur, unklare Ursachen, Sicherheit, Datenbank-Umbauten, alles, woran Sonnet gescheitert ist |

Gibt es eine noch stärkere Stufe, nutze sie nur, wenn der Nutzer das verlangt. Legt der Nutzer oder das Projekt ein Modell fest, gilt das.

## Ablauf
1. Auftrag in Teilaufgaben zerlegen. Eine einzelne kleine Aufgabe nicht aufteilen.
2. Kurz zeigen: Aufgabe und Modell. Nicht auf Bestätigung warten.
3. Starten: im Claude-Projekt je Teilaufgabe einen Thread mit gesetztem Modell, in Claude Code (nur wenn es sich lohnt) einen Helfer mit `model`. Geht das nicht, sag es einmal. Behaupte nie ein Modell, das du nicht gesetzt hast.
4. Jeder Auftrag ist vollständig: Ziel, Teilpunkte, Randfälle, Abgrenzung, Test, erwartetes Ergebnis, schon Gefundenes.
5. Ergebnisse prüfen. Falsch oder zu schwer: einmal eine Stufe höher, mit dem bisherigen Befund.

## Im Arbeits-Thread
Zu schwer für dein Modell: nicht raten, sondern melden, was fehlt und welche Stufe du empfiehlst.

## Sparsam
Höchstens zwei bis drei Threads gleichzeitig, nur Unabhängiges parallel.

## Damit es ohne Eingabe wirkt
Ein Skill kann das Modell des laufenden Chats nicht umschalten. Für dauerhaftes Verhalten diese Zeilen in die Projektanweisungen oder CLAUDE.md übernehmen:

```
Modellwahl: Planen und Verteilen mit dem stärksten Modell. Programmieren und Recherche mit Sonnet,
Kleinigkeiten mit Haiku, Schweres mit Opus. Modell beim Start jedes Threads oder Helfers setzen, ohne nachzufragen.
```
