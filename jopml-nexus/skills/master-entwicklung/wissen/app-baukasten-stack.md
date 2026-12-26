# Welche Dienste eine App mit Abos braucht

| Aufgabe | Dienst | Laut Video | Wofür bei dir |
|---|---|---|---|
| Zahlungen und Abos | Stripe (https://stripe.com/de/pricing) | 2,9 % + 30 ct (US-Preis) | Abo für Nexus oder Creator Suite. Stripe Billing verwaltet Abos, Checkout ist die fertige Bezahlseite. |
| Backend und Datenbank | Supabase | Gratisstufe | nutzt Nexus schon |
| Login | Clerk | Gratisstufe | nur nötig ohne Supabase Auth |
| Hosting | Vercel | Gratisstufe | Alternative zu GitHub Pages |
| Domain | Namecheap | ca. 12 $ im Jahr | eigene Adresse |
| DNS | Cloudflare | Gratisstufe | Domain verwalten, Tunnel |
| Versionsverwaltung | GitHub | Gratisstufe | nutzt du schon |
| Mails | Resend | Gratisstufe | Bestätigungen, Rechnungen |
| Feedback | ProductBridge | Gratisstufe | Wünsche der Nutzer sammeln |
| Analyse | PostHog | Gratisstufe | was wird benutzt |
| Fehler | Sentry | Gratisstufe | Abstürze melden |
| Redis | Upstash | Gratisstufe | Zwischenspeicher, Rate Limits |
| Vektor-Datenbank | Pinecone | Gratisstufe | Suche über eigene Texte |
| KI zum Programmieren | Claude | 20 $ im Monat | |

Das Video nennt für alles zusammen rund 20 $ im Monat.

## Vor dem ersten Abo
- Klare Preise, Kündigung und Widerruf (siehe „Online verkaufen: die Knöpfe“).
- Geheime Schlüssel nur auf dem Server, Webhooks prüfen.
- Europäische Kartenzahlungen kosten bei Stripe weniger als der US-Preis. Aktuellen Preis nachsehen.
