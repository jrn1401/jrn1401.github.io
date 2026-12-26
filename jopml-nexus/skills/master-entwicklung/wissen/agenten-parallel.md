# Mehrere KI-Agenten gleichzeitig arbeiten lassen

Eine Liste auf mehrere Agenten aufteilen, statt einen alles nacheinander machen zu lassen.

> Stand 2026-12-26. Aus einem Werbevideo für die App Morphy (ohne Ton ausgewertet) und einem Artikel ihres Herstellers. Morphy wurde nicht installiert oder getestet.

## So wird aufgeteilt
1. Liste schreiben (zum Beispiel: Knöpfe, Tests, Login-Fehler, Doku, Preisseite, Icons, Willkommens-Mails, Einstieg, Versionshinweise).
2. Gemeinsame Vorgaben in eine Notiz, die jeder liest (eine Akzentfarbe, große Tippflächen, Dunkelmodus von Anfang an).
3. Je Agent genau eine Aufgabe, mit Namen und Farbe, damit man sieht, wer was tut.
4. Jeder in eigenem Zweig oder Worktree, damit sich niemand überschreibt.
5. Aufgaben, die dieselben Dateien ändern, nacheinander.
6. Am Ende jedes Ergebnis selbst prüfen und einzeln zusammenführen.

Mehr Agenten verbrauchen auch mehr vom Nutzungslimit. Zwei oder drei reichen oft.

## Wege in Claude Code
- Mehrere Terminals mit `claude --worktree <name>`
- `claude agents` (Übersicht, Vorschau-Funktion) und `claude --bg` für Hintergrund-Sitzungen
- Parallele Sitzungen in der Desktop-App, Reiter Code
- Unteragenten innerhalb einer Sitzung
- Cloud-Threads in Projekten

## Apps dafür
| App | Was |
|---|---|
| [Morphy](https://www.appmorphy.com) | Arbeitsfläche mit Chats nebeneinander, Claude Code, Codex und andere. Windows, Mac, Linux. Gratis bis 3 gleichzeitige Agenten, Pro 14 US-Dollar im Monat. Kein öffentlicher Quellcode gefunden. |
| Conductor | nur Mac |
| Orca, Emdash | frei und quelloffen, arbeiten mit Worktrees |
