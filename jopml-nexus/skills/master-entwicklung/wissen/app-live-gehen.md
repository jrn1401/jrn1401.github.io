# Die erste App live bringen

Von „läuft auf meinem Rechner“ bis „andere können sie benutzen“.

> Stand 2026-12-26. Aus einem Video (ohne Ton ausgewertet) und am selben Tag nachgeprüft. Preise und Bedingungen vor dem Buchen beim Anbieter ansehen.

## Die fünf Schritte
1. **GitHub:** Code in ein eigenes, privates Repository. So gibt es eine Sicherung und jeden alten Stand.
2. **Datenbank:** Sobald etwas gespeichert werden muss. Zur Wahl: [Supabase](https://supabase.com), [Appwrite](https://appwrite.io), [Nhost](https://nhost.io).
3. **Hosting und Domain:** Ein Server, der rund um die Uhr läuft, und ein Name, unter dem man ihn findet. Zur Wahl: [Vercel](https://vercel.com), [Netlify](https://www.netlify.com), [Hetzner](https://www.hetzner.com/de/cloud) (eigener Server), [IONOS Deploy Now](https://www.ionos.de/hosting/deploy-now).
4. **App Store (nur für Handy-Apps):** Entwicklerkonto, App einreichen, Prüfung abwarten. Apple 99 US-Dollar im Jahr, Google 25 US-Dollar einmalig.
5. **Impressum und Datenschutzerklärung:** auch wenn die App kostenlos ist.

## Was beim Gratis-Tarif zu beachten ist
| Dienst | Haken |
|---|---|
| Vercel Hobby | nur private, nicht kommerzielle Nutzung |
| GitHub Pages | nicht als Gratis-Hosting für Online-Geschäft, Shop oder Software als Dienst |
| Supabase Free | pausiert nach einer Woche ohne Nutzung, höchstens 2 aktive Projekte |
| Netlify Free | feste Monatsgrenzen, keine veröffentlichte Regel gegen Kommerz gefunden |
| IONOS Deploy Now | Lockpreis nur im ersten Monat, nur von GitHub, kein Node-Server |

## Neue Google-Konten
Persönliche Entwicklerkonten (ab 13.11.2023 angelegt) brauchen vor der Veröffentlichung einen geschlossenen Test: mindestens 12 Tester, 14 Tage am Stück. Also früh Tester suchen.

## Recht kurz
- § 5 DDG verlangt das Impressum für geschäftsmäßige Angebote. Zusätzlich verlangt § 18 MStV Name und Anschrift bei allem, was nicht rein privat oder familiär ist. Darum: im Zweifel ein Impressum.
- Datenschutzerklärung (Art. 13 DSGVO), sobald Daten von Personen verarbeitet werden: welche, wofür, wie lange, welche Rechte.

## In der Praxis kommt mehr dazu
Zuerst die Sicherheit, sie wird am meisten unterschätzt:
- [ ] Zugriffsregeln: Wer darf welche Zeile lesen und ändern (bei Supabase RLS)?
- [ ] Geheime Schlüssel nur auf dem Server
- [ ] Login und Passwörter
- [ ] Rechte und Rollen
- [ ] Updates einspielen
- [ ] Schutz vor Angriffen (Anfragen begrenzen, Eingaben prüfen)

Danach:
- [ ] Backups, und einmal das Zurückspielen üben
- [ ] Fehler und Logs
- [ ] Überwachung, ob die Seite läuft
- [ ] Tests
- [ ] Last und Tempo
- [ ] Kosten im Blick, mit Grenze
- [ ] Zahlungen
- [ ] E-Mails (SPF, DKIM, DMARC)
- [ ] Cookie-Einwilligung
- [ ] Verträge zur Auftragsverarbeitung (AVV) mit jedem Dienst, der Daten sieht

## Quellen
- § 5 DDG: https://www.gesetze-im-internet.de/ddg/__5.html
- GitHub Pages, Nutzungsgrenzen: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Supabase Preise: https://supabase.com/pricing
