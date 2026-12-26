# Fremde Skills vor dem Installieren prüfen

Ein Skill oder Plugin ist eine Anleitung, der deine KI folgt. Er kommt damit an alles, was die KI darf.

- Nur Skills von Quellen nehmen, denen du traust.
- Vorher lesen: Lädt er etwas nach? Liest er `.env`, Zugangsdaten oder Kundenordner? Schickt er etwas weg?
- Versteckte Anweisungen übersieht man leicht. Ein Scanner hilft, ersetzt das Lesen aber nicht.
- NVIDIA SkillSpector bewertet Skills und MCP-Skills vor dem Installieren.

## Quellen
- GitHub: https://github.com/NVIDIA/SkillSpector

## Eigene Skills regelmäßig nachprüfen
Modelle werden besser, alte Skills können dann eher einschränken als helfen. Ab und zu so prüfen:

> Prüf, ob ich meine Skills noch brauche: Mach mit jedem Skill eine typische Aufgabe, einmal mit und einmal ohne den Skill, vergleich die Ergebnisse ehrlich und sag mir, welche ich behalten, anpassen oder löschen soll.

Typisches Ergebnis: Ein Skill mit eigenem Wissen (Preise) bleibt, einer mit zu starren Vorgaben (30 Hashtags) wird angepasst, einer, dessen Ergebnis ohne ihn schöner ist, fliegt raus.
