# Werkzeuge gegen hohen Token-Verbrauch

| Werkzeug | Wofür |
|---|---|
| CodeBurn | zeigt lokal, welche Aufgabe, welches Modell und Projekt wie viel kostet |
| Ponytail | bringt den Agenten dazu, weniger unnötigen Code zu schreiben |
| Graphify | Karte des Codes, damit nicht jedes Mal alles gelesen wird (eigener Eintrag) |

Zuerst messen, dann ändern. Die versprochenen Ersparnisse aus Kurzvideos sind nicht geprüft.

## Quellen
- CodeBurn: https://github.com/getagentseal/codeburn
- Ponytail: https://github.com/DietrichGebert/ponytail

## Ponytail nachgemessen
Upstash hat den Vergleich unabhängig wiederholt (480 Sitzungen in Claude Code mit Opus 5.5, 39 Aufgaben): mit Ponytail 56 % weniger Zeilen, 42 % weniger Zeit, 31 % geringere Kosten je Aufgabe. Beim Datumswähler im Mittel 10 statt 343 Zeilen. Bei kleinen, genauen Aufgaben sparte es nichts, bei großen und offenen 15 bis 50 %. Eine Datenschutz-Prüfaufgabe schlug mit dem Skill in 2 von 5 Läufen fehl, ohne in 1 von 5. Ergebnisse also weiter prüfen.

Installieren in Claude Code (MIT-Lizenz), zwei Befehle:
```
/plugin marketplace add DietrichGebert/ponytail
/plugin install ponytail@ponytail
```

## Graphify
Baut eine Karte aus Dateien und Funktionen (graph.html). Der Agent schlägt dort nach, etwa bei einem Login-Fehler nur `auth.py`, statt alles zu lesen. Lohnt sich vor allem bei großen Projekten. Siehe Artikel „Graphify“.

## Quellen
- https://upstash.com/blog/ponytail-claude-code-benchmark
