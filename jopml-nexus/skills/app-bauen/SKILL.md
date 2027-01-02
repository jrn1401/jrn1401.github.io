---
name: app-bauen
description: "Entwirft und prüft Handy- und Web-Apps: Onboarding, Anmeldung, Startseite, Knöpfe, Dialoge, Härtetest und Kostenlimit. Nutzen, wenn eine App neu entsteht, Nutzer abspringen oder vor dem Veröffentlichen."
---

# Apps entwerfen und prüfen

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Apps, die man versteht, die nicht nach KI aussehen und nicht beim ersten Sonderfall brechen.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: app bauen, onboarding, nutzer springen ab, anmeldeseite, härtetest, paywall, app testen, app einreichen, app abgelehnt.

## 3. Wann nicht
Reine Webseiten ohne Konto und ohne Funktionen: website-bauen.

## 4. Eingaben
- Was die App tut und für wen
- vorhandener Code oder Bildschirmfotos

## 5. Vorgehen
1. Genre wählen (Ruhig, Charakter, Atmosphäre, Daten oder Laut) und eine Sache anders machen. Der Grund, warum man die App öffnet, steht am größten. Eine Markenfarbe nur für Aktionen.
2. Onboarding: Nutzen vor der Anmeldung zeigen, überspringbar, leichte erste Frage, dann Ziel und Warum. Nur nötige Daten.
3. Fortschrittsbalken bei mehr als einem Bildschirm, nie bei null, schnellster Schritt zuerst, am Ende zeigen, was fehlt. Nur echte Schritte vorbelegen.
4. Anmeldung: Apple und Google zuerst, E-Mail als Knopf, „Zuletzt genutzt“ markieren, Datenschutz und AGB sichtbar.
5. Nach dem ersten Erfolg um Mitteilungen und Bewertung bitten. Leere Seiten mit Beispielen, Ladezustände, Fehler in normalen Worten, Feedback-Knopf.
6. Selten Gebrauchtes erst zeigen, wenn es dran ist.
7. Dialoge: Titel aus Verb und Sache, sagen was verloren geht, „Abbrechen“ plus benannte Aktion. Wenn möglich „Rückgängig“ statt Rückfrage.
8. KI-Funktionen: Limit je Nutzer auf dem Server, dazu Ausgabenlimit beim Anbieter.
9. Härtetest: Dunkelmodus, große Schrift, kleines Handy, offline und langsames Netz, Umlaute und Komma, Emoji und sehr lange Texte, Doppeltipp, alle Berechtigungen ablehnen, 3.000 Einträge, Zurück während Zahlung, Flugmodus beim Upload, Drehen, Zeitzone, Rechts-nach-links, zwei Geräte, Konto löschen und neu anlegen.
10. Vor dem Einreichen im App Store die 12 Ablehnungsgründe prüfen (Wissen app-store-ablehnung): Testzugang, keine Platzhalter, iPad, Konto löschen, Käufe wiederherstellen, abgelehnte Berechtigungen, Grund je Berechtigung, ehrlicher Preis, Melden und Blockieren, Datenschutz-Link, KI-Weitergabe ansagen, mehr als eine Website.
11. Feinschliff prüfen: verschachtelte Ecken (innen = außen minus Abstand), Symbole auf einer Linie, wichtigste Zahl zuerst, auffälligste Farbe nur für die Hauptaktion, Dialog mit Fokusrückgabe, kein seitliches Scrollen bei 320 px.
12. Reaktionen: Knopf federt beim Drücken, Auswahl wechselt sofort, Zähler mit gleich breiten Ziffern, Zustand von Menüs über aria-expanded, alles mit „Weniger Bewegung“ sofort.

## 6. Regeln
- Bedienhilfen und „Weniger Bewegung“ beachten.
- Zahlen aus Videos sind ungeprüft, nicht als Tatsache weitergeben.

## 7. Sicherheit
- Keine Schlüssel in Code, Chat oder Vault.
- Nichts kaufen, veröffentlichen oder installieren ohne Zustimmung.

## 8. Prüfung und Tests
- Jeder Punkt des Härtetests hat einen Status: bestanden, Fehler oder nicht geprüft.

## 9. Ergebnis
Entwurf oder Änderungen plus Härtetest-Liste mit Status.

## 10. Zusammenspiel
- Zieht mit: ui-ohne-ki-look, testen-debuggen
- Ersetzt bzw. fasst zusammen: –
- Gehört zu: Entwicklung

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Ersetzt keinen Test auf echten Geräten und keine Rechtsberatung.

## 13. Pflege
Version 1.0.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).
