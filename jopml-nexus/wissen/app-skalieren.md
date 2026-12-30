# Von 10 auf 1.000 Nutzer (und keine böse Rechnung)

## Zuerst: Grenze auf dem Server
Jede KI-Funktion braucht ein Limit **je Nutzer auf dem Server** (Beispiel laut Video: 150 Anfragen am Tag). Ein Limit nur in der App lässt sich umgehen. Ohne Limit kann eine Fehlerschleife über Nacht viel Geld kosten. Zusätzlich beim Anbieter ein Ausgabenlimit setzen.

## Fünf Hebel
1. Zwischenspeicher (etwa Redis) für teure, häufige Abfragen.
2. Warteschlangen für Langes (KI-Antworten, Mails, Dokumente). Bei Fehler 429 warten und erneut versuchen.
3. Datenbank-Indizes auf Spalten, nach denen gefiltert und sortiert wird (in Supabase: „Managing Indexes in Postgres“).
4. Lasttest vor echten Nutzern (etwa Locust: 1.000 Nutzer, 100 je Sekunde dazu). Nur gegen eigene Systeme.
5. Waagerecht skalieren: mehrere Instanzen hinter einem Lastverteiler (ECS, Kubernetes). Erst wenn Messungen es verlangen.
