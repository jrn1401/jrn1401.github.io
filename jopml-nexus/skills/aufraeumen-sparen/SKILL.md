---
name: aufraeumen-sparen
description: "Nutzungslimit, Tokens und Rechenleistung sparen: Doppeltes und Ungenutztes finden, lange Anweisungsdateien kürzen, unnötige Plugins melden. Gelöscht wird nur nach Bestätigung."
---

# Aufräumen und Sparen

Ziel: weniger lesen, weniger wiederholen, nichts verlieren.

## Vorgehen
1. **Messen:** Was wird bei jeder Anfrage mitgeladen? Anweisungsdateien (CLAUDE.md, Projektregeln, Präferenzen) mit Größe, installierte Plugins, Connectors, Skills.
2. **Finden:**
   - dieselbe Regel an mehreren Stellen,
   - veraltete Angaben (Dateien oder Befehle, die es nicht mehr gibt: nachprüfen),
   - lange Abschnitte, die nur selten gebraucht werden → in einen Skill oder eine Teildatei,
   - nie genutzte Plugins und Connectors,
   - doppelte oder riesige Dateien, alte Build-Ordner, Caches.
3. **Vorschlagen:** eine Tabelle mit Fund, Vorschlag, Ersparnis (geschätzt) und Risiko.
4. **Erst nach Bestätigung ändern.** Vorher sichern (Git-Commit oder Kopie). Danach prüfen, dass alles noch geht.

## Beim Arbeiten sparen
- Gezielt suchen statt ganze Ordner lesen. Gelesenes nicht erneut lesen.
- Lange Ausgaben kürzen. Nur fehlgeschlagene Tests erneut laufen lassen.
- Helfer und Threads nur für Unabhängiges, das sich lohnt.
- Neues Thema, neuer Chat; den Stand kurz notieren.

## Nie
- Ohne Bestätigung löschen oder deinstallieren.
- Sicherheits- oder Projektregeln streichen, nur um zu kürzen.
- Daten-Volumes, Backups, `.env` oder Schlüssel anfassen.
- Plugins selbst entfernen, wenn das nur der Nutzer kann: dann genau sagen, wo.
