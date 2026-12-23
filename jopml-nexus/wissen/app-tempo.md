# Apps mit KI schneller machen

Die wichtigsten Handgriffe, damit sich eine App mit KI schnell anfühlt.

- KI-Antworten Wort für Wort anzeigen, sobald sie kommen (Streaming).
- Lange Aufgaben (Video, große Exporte) im Hintergrund in einer Warteschlange erledigen.
- Unabhängige Anfragen gleichzeitig schicken, nicht nacheinander.
- Bilder als WebP oder AVIF, in passender Größe.
- Lange Listen nur dort zeichnen, wo man gerade hinschaut.
- Messen statt raten: Netzwerk-Tab und Lighthouse im Browser.

## Die lange Liste (aus einem Video mit 31 Punkten)
- Lade-Gerüste (Skeleton) statt leerer Seite
- Bilder erst beim Scrollen laden, als WebP oder AVIF
- Eingaben entprellen (auf Tipp-Pause warten)
- API-Ergebnisse teilen und zwischenspeichern, häufige Daten in Redis
- Oberfläche sofort aktualisieren, bevor der Server antwortet
- N+1-Abfragen beheben
- Brotli- oder Gzip-Komprimierung einschalten
- Unbenutzte Pakete entfernen
- Zeitlimits für fremde APIs
- Fremde Skripte erst spät laden
- Lange Listen virtualisieren, unnötiges Neuzeichnen verhindern
- Server nah an die Datenbank
- Langsame Anfragen verfolgen (OpenTelemetry), echte Nutzer messen
- Bei viel Last: Load Balancer
