# 12 Gründe, warum Apple eine KI-App ablehnt

Vor dem Einreichen einmal jeden Punkt am echten Gerät durchklicken.

> Stand 2027-01-02. Aus einem Video von @timbuildingapps (ohne Ton ausgewertet, nur Bilder und Untertitel). „Geprüft“ heißt: im Wortlaut der Apple-Richtlinien gelesen. Sonst aus Vorwissen, vor dem Einreichen dort nachlesen.

| Nr | Fehler | So ist es richtig | Regel | Stand |
|---|---|---|---|---|
| 1 | Kein Testzugang | Bei jeder Anmeldung ein Demo-Konto mitschicken, Server muss laufen | 2.1 | geprüft |
| 2 | Knopf sagt „Kommt bald“ | Platzhalter und Unfertiges vor dem Einreichen entfernen | 2.1(a) | geprüft (Platzhalter), Wort „Kommt bald“ steht nicht da |
| 3 | Auf dem iPad kaputt | iPhone-App auf dem iPad testen, auch drehen und große Schrift | 2.4.1 | geprüft |
| 4 | Konto löschen fehlt | Wer Konten anlegt, bietet das Löschen in der App an | 5.1.1(v) | aus Vorwissen |
| 5 | „Käufe wiederherstellen“ fehlt | Knopf auf der Kaufseite, dazu AGB und Datenschutz | 3.1.1 | geprüft |
| 6 | Kamera abgelehnt, App hängt | Ohne Erlaubnis weiter nutzbar, Hinweis und Ersatzweg zeigen | 5.1.1(iv) | teilweise geprüft |
| 7 | Berechtigung ohne Grund („Wird benötigt“) | Konkreter Satz: wofür genau | 5.1.1 | aus Vorwissen |
| 8 | Preis versteckt | Der Betrag, der wirklich abgebucht wird, steht am größten. Nicht 3,33 € groß und 39,99 € klein | 3.1.2 | aus Vorwissen |
| 9 | Kein Melden-Knopf bei Inhalten anderer | Melden, Nutzer blockieren, Meldungen zügig bearbeiten | 1.2 | geprüft |
| 10 | Datenschutz-Link führt ins Leere (404) | Link in der App und bei App Store Connect, vorher anklicken | 5.1.1(i) | aus Vorwissen |
| 11 | Daten gehen heimlich an eine KI | Vorher sagen, welcher Anbieter was bekommt, und um Erlaubnis fragen | 5.1.2(i) | teilweise geprüft |
| 12 | Nur eine Website in einer Hülle | Mehr bieten als die Seite im Browser | 4.2 | geprüft |

## Prüf-Prompt zum Kopieren
```text
Prüfe meine App vor dem Einreichen wie ein Apple-Prüfer. Gehe diese Punkte durch: Testzugang, Platzhalter,
iPad, Konto löschen, Käufe wiederherstellen, abgelehnte Berechtigungen, Begründung je Berechtigung,
Preisanzeige, Melden und Blockieren, Datenschutz-Link, Weitergabe an KI-Anbieter, mehr als eine Website.
Je Punkt: bestanden, Fehler (mit Datei und Zeile) oder nicht geprüft. Nichts raten.
```

## Für Web-Apps
Eine installierbare Web-App (PWA) braucht keinen App Store. Die Punkte 4, 6, 9, 10 und 11 lohnen sich trotzdem.

## Quellen
- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Konto löschen: https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/
