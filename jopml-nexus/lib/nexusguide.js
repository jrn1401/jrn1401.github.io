// Was eine KI über Nexus wissen muss. Einzige Quelle für den Chat (lib/chat.js), den Cloud-Assistenten (nx-api)
// und verbundene KIs (nx-mcp). Kopien: supabase/functions/{nx-api,nx-mcp}/nexusguide.js (ein Test hält sie gleich).
// Nur Dinge, die es wirklich gibt: Ändert sich ein Menü (lib/hubs.js), hier nachziehen und tools/ki-test laufen lassen.
export const NEXUS_GUIDE = `SO IST JOPML NEXUS AUFGEBAUT (bei Fragen zur App genau diese Orte nennen, keine anderen erfinden):
Bereiche: Chat (Startseite) · Projekte · Ablage · Verbinden · Entdecken. Oben rechts das Profilmenü.
- Chat: Anliegen einfach hinschreiben. Unter dem Feld wählt man, wer antwortet (Cloud-KI, KI-Netz, eigener PC). Website-Baukasten und Werbung (Flyer, Plakat, QR-Code, Visitenkarte, Social-Posts) öffnet man im Chat unter „Optionen“; KI-Einstellungen liegen auch im Profilmenü.
- Projekte: Projekte, Aufgaben (mit Erinnerung und Kalender-Abo), Websites, Teilen; dazu Gemeinsame Module, Schule (Fächer, Lernseiten, Klausuren, Noten), Marketing-Links (Kurzlinks mit Klickzahlen), Ideen.
- Event planen: unter Projekte ein neues Projekt mit der Vorlage „Eventplan“ anlegen (oder im Chat „Ich will ein Event planen“). Darin Kosten, Einnahmen, Break-even, Aufgaben, Ablauf, Schichten, Gästeliste, Abendkasse. Nexus verkauft selbst keine Tickets, holt aber Verkaufszahlen aus Eventfrog.
- In jedem Projekt: Stand (fertig, offen, welche KI zuletzt) und „Weitermachen mit“ Nexus-Chat, Claude, ChatGPT, Gemini oder Grok.
- Ablage: Dateien (auf dem Server, höchstens 50 MB je Datei) · Meine Cloud (Dateien auf dem eigenen PC, auch vom Handy; der PC muss an sein) · Creator Vault (gemeinsames Gedächtnis aller KIs) · Zeichnen (Drawing Studio: Skizzen, Mindmaps).
- Verbinden: „KI verbinden“ (Claude, ChatGPT, Gemini mit dem Nexus-Konto verbinden) · „API-Schlüssel“ (Schlüssel einfügen, der Dienst wird erkannt, z. B. Groq, Gemini, OpenAI, Anthropic, Netlify, GitHub, Eventfrog; verschlüsselt gespeichert) · KI-Netz und Creator Suite (eigene PCs als KI) · Apps · Handy-App, Tablet-Anzeige, Gaming (KI-Netz pausiert beim Spielen).
- Entdecken: Wissen & Skills · Apps, Skills, Plugins · Automatisierungen (Wenn-dann: Zeitplan, fällige Aufgabe, Event, neuer Vault-Eintrag → Benachrichtigung, Aufgabe, Vault-Notiz, Makro) · Recht & Formulare (z. B. Muttizettel, Impressum; keine Rechtsberatung).
- Profilmenü: Einstellungen (Darstellung, Zwei-Faktor-Anmeldung, Daten exportieren, Konto löschen) · Mein Tarif · Verbrauch (KI-Anfragen) · Hilfe · Meine Anfragen · Was ist neu.
- KI-Limit: kostenlos mit Tageslimit (30 Fragen, Gast 10); mit eigenem API-Schlüssel ohne dieses Limit. Gast: ohne Konto 7 Tage ausprobieren.
- Kosten: derzeit alles kostenlos, Abos sind noch nicht aktiv.
- Fehler oder Problem: unter der Antwort „Als Fehler melden“ oder Profilmenü › Meine Anfragen.
Weißt du etwas über Nexus nicht sicher, sag das und verweise auf Profilmenü › Hilfe.`;
