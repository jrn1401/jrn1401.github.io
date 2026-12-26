# Ein Agent mit Skills statt vieler Abteilungs-Agenten

> Stand 26.12.2026. Empfehlung aus einem Kurzvideo, als Arbeitsweise übernommen, nicht gemessen.

Häufig werden für Marketing, Vertrieb, Support, Buchhaltung je ein eigener „Experten“-Agent angelegt. Dahinter steckt meist dasselbe Modell, und der Satz „Du bist ein Experte“ ändert wenig. Besser:

- **Ein** Agent mit **einem** gemeinsamen Kontext-Ordner (Termine, Preise, Angebote, Ideen, Kunden, Schreibstil).
- Je wiederkehrender Aufgabe **ein Skill-Ordner** mit SKILL.md. Der Agent wählt selbst den passenden.
- So wirkt ein Auftrag überall gleich: Eine Aktion („10 % vom 10. bis 17. Januar, Zimtschnecke zum Kaffee gratis“) ergibt Newsletter, Instagram-Beitrag und Webseitentext, die zusammenpassen.

Mehrere Agenten lohnen sich erst, wenn viele unabhängige Teile gleichzeitig laufen (siehe Artikel „Mehrere KI-Agenten gleichzeitig“).

## Aufbau eines Skills
```
---
name: rechnungen-sortieren
description: Sortiert eingegangene Rechnungen. Benutzen, wenn Rechnungen abgelegt oder sortiert werden sollen.
---
## Ziel
Jede Rechnung liegt im richtigen Monat.
## Regeln
Dateiname immer „Datum Firma Betrag“. Nichts löschen. Fehlt das Datum: Ordner „Prüfen“.
## Werkzeuge
PDFs lesen, Dateien verschieben, danach rechnungen.csv ergänzen.
```
Die Beschreibung entscheidet, wann der Skill genommen wird. Ziel, Regeln und Werkzeuge kurz und eindeutig schreiben.
