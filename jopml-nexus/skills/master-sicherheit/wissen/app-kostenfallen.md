# Kostenfallen: 11 Wege, eine KI-App teuer zu machen

Vor jedem Start durchgehen. Überall ein Limit auf dem Server, nicht nur im Browser.

| Angriff | Gegenmittel |
|---|---|
| Riesiges Video als Profilbild | Dateigröße und Dateityp begrenzen, Bilder verkleinern, Speicher je Nutzer deckeln |
| PDF mit 800 Seiten an die KI | Seiten- und Zeichenlimit, Text abschneiden und sagen, dass gekürzt wurde |
| „Antworte so lang du kannst“ | `max_tokens` fest setzen |
| 20-mal „Neu generieren“ | Tageslimit je Nutzer, jeder Versuch zählt, Knopf kurz sperren |
| Endloser Chat | nur die letzten Nachrichten oder eine Zusammenfassung mitschicken |
| Tausend SMS-Codes | Wartezeit und Höchstzahl je Nummer und IP, CAPTCHA |
| Kartenanfrage je Buchstabe | erst nach kurzer Tipp-Pause (300 ms) und ab 3 Zeichen fragen, Ergebnisse merken |
| Bilder in Originalgröße | verkleinerte Fassungen ausliefern, erst bei Bedarf laden |
| Jede Sekunde nach Neuem fragen | seltener, nur bei sichtbarem Tab, oder Push/Realtime |
| Tausende Fake-Konten | CAPTCHA, Bremse für Anmeldungen und Mails |
| Alles nachts | Ausgabengrenze und Warnung bei jedem Anbieter einstellen |

Die drei Pflichtschalter: Limit je Nutzer und Tag, begrenzte Dateigröße, Kostenlimit beim Anbieter.
