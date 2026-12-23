# Sicherheits-Check für KI-Code

Was KI-geschriebener Code oft vergisst. Vor jedem Veröffentlichen durchgehen.

## Zugang
- Jede Seite und jede Schnittstelle prüft auf dem Server, wer fragt und was er darf.
- In der Datenbank Zeilen-Rechte (z. B. Supabase RLS) einschalten und mit zwei Testkonten prüfen.
## Eingaben und Geld
- Alle Eingaben auf dem Server prüfen. SQL nur mit Parametern.
- Preise, Mengen und Rabatte nur auf dem Server berechnen.
- KI-Schnittstellen begrenzen: pro Nutzer und pro Tag, sonst wird es teuer.
## Geheimnisse
- Keine Schlüssel im Frontend, im Repository oder im Chat.
- War ein Schlüssel einmal öffentlich: widerrufen und neu erzeugen. Löschen reicht nicht.
## Betrieb
- Debug-Modus aus, Fehlermeldungen ohne interne Details.
- `/.env` und `/.git/` dürfen von außen nicht abrufbar sein.
- Backups anlegen und das Zurückspielen einmal üben.

## Quellen
- OWASP Top 10: https://owasp.org/Top10/

## Ein Zeichen reicht: SQL-Injection
Gibt jemand `' OR 1=1 --` als Namen ein und die App klebt das in die Abfrage, fällt die Passwortprüfung weg. Lösung: vorbereitete Abfragen (`WHERE name = ?`), nie Text zusammenkleben. Anführungszeichen filtern reicht nicht.

## Prompt-Liste aus den Videos
API-Schlüssel raus aus dem Frontend, Row Level Security an, Login auf jeder Route, Admin-Bereich absichern, Eingaben auf dem Server prüfen, Rate Limits, Ausgabelimit für die KI-API, Passwörter hashen, Uploads auf Typ und Größe prüfen, CORS einschränken, Fehlermeldungen ohne Interna, keine Passwörter in Logs, Pakete aktualisieren.
