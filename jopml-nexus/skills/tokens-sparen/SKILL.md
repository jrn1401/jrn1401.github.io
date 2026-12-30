---
name: tokens-sparen
description: "Nutzen bei jedem Projekt mit Claude, ChatGPT oder anderen KIs, sobald Nutzungslimit oder Tokens knapp sind oder eine längere Aufgabe beginnt: kurze Chats, kurze Übergaben, gezieltes Lesen, Aufgaben über den Vault abgeben."
---

# Tokens sparen

Bei jedem Schritt liest die KI den ganzen bisherigen Verlauf neu. Verbrauch = Länge des Verlaufs × Zahl der Schritte.
Speichern (Vault, Memory-Datei) spart nur dann, wenn dafür der lange Verlauf wegfällt.

## Regeln
1. **Neue Aufgabe, neuer Chat.** Alte lange Chats nicht für neue Themen weiterbenutzen.
2. **Vor dem Ende eine Übergabe** (höchstens 40 Zeilen) speichern: in den Vault, sonst in eine Datei `uebergabe.md`. Der nächste Chat liest nur diese.
3. **Gezielt lesen:** suchen statt ganze Dateien öffnen, Zeilenbereiche, gekürzte Ausgaben (`tail`, `head`), keine ganzen Logs, Verläufe oder Änderungsprotokolle. Bilder nur, wenn nötig.
4. **Werkzeugaufrufe bündeln.** Jeder einzelne Schritt kostet den ganzen Verlauf.
5. **Nicht warten und nachsehen:** keine Schleifen, die einen Lauf oder eine Antwort abfragen.
6. **Wenig Helfer:** höchstens zwei Threads gleichzeitig, Subagents nur für wirklich Unabhängiges. Kleinere Modelle für einfache Arbeit.
7. **Immer Geladenes klein halten:** CLAUDE.md, AGENTS.md, Memory-Index, Plugins und Connectors. Details in Dateien, die nur bei Bedarf gelesen werden.
8. **Nur Nötiges berichten:** keine Zwischenmeldungen und Bestätigungen ohne Nutzen.

## Übergabe-Vorlage
```
# Übergabe: <Aufgabe>
Ziel: <ein Satz>
Stand: <was fertig und geprüft ist>
Offen: <höchstens 5 Punkte>
Nächster Schritt: <genau einer>
Dateien: <Pfade, Branch, PR>
Nicht tun / Grenzen: <Sperren, fehlende Freigaben>
Ungeprüft: <was nur vermutet oder nicht getestet ist>
```

## Arbeit an andere KIs abgeben
Lohnt sich für in sich geschlossene Aufgaben, deren Ergebnis man schnell prüfen kann: Recherche mit Quellen, Texte, Ideenlisten, Code-Vorschläge.
Lohnt sich nicht, wenn die andere KI erst viel Zusammenhang braucht oder das Prüfen so teuer ist wie selbst machen.

Jeder Auftrag enthält: Ziel, nötigen Zusammenhang, Teilfragen, Form der Antwort, Prüfliste, Ablageort im Vault.
Nie Schlüssel, Passwörter oder private Daten hineinschreiben. Code kommt als Text oder Vorschlag zurück, nie direkt in den Hauptzweig.
