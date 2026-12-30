# Fünf Feinschliffe: Ecken, Abstände, Zahl, Tiefe, Farbe

Aus dem Kurzvideo „5 UI fixes for your next vibe coding project“ (LimeFinch, YouTube Shorts bMXtFiRNTHw, ausgewertet aus Standbildern im Sekundentakt, eingeblendeten Sätzen und Beschreibung). Beispiel war eine Geldbörsen-App; Betrag, Buchungen und „Senden“ stehen für die wichtigsten Teile deines Bildschirms. Farben aus dem Video nicht übernehmen.

Daten, Texte und Aktionen bleiben gleich, nur die Darstellung ändert sich.

| Nr. | Regel | Werte | Prüfregel |
|---|---|---|---|
| 1 | Verschachtelte Ecken teilen sich die Mitte | außen 24 px, Abstand 8 px, innen 16 px | innen = außen minus Abstand |
| 2 | Linke Kanten der Symbole fluchten | 4er-Raster, Symbole 40 px, Zeilenabstand 12 px, Symbol zu Text 16 px | alle Symbole haben dieselbe linke Kante |
| 3 | Die wichtigste Zahl fällt zuerst auf | Zahl 42 px fett, Beschriftung 14 px leiser | auf schmalem Handy lesbar |
| 4 | Dialog über abgedunkeltem Hintergrund | weicher neutraler Schatten, Fokus bleibt im Dialog | nach dem Schließen ist der Fokus wieder auf dem Auslöser |
| 5 | Die auffälligste Farbe nur für die Hauptaktion | Nebenaktion neutral, Fläche in zweiter Farbe | sichtbarer Fokusring bleibt |

Zum Schluss: Zahlen unverändert, beide Aktionen klicken, mit Escape schließen, kein seitliches Scrollen bei 320 und 390 px.

## Außerdem im Video zu sehen
- Vager Auftrag („Mach meine App modern und professionell“) bringt Durchschnitt. Besser jede Regel mit Maßen nennen.
- Nachkommastellen der großen Zahl kleiner setzen.
- Schatten zeigt, welche Ebene oben liegt; der Dialog hat ein X zum Schließen.
- Zwei gleich auffällige Knöpfe konkurrieren: nur die Hauptaktion bekommt die helle Farbe.

## Beispiel zum Ausprobieren
Das `<dialog>`-Element bringt Fokusfalle, Escape und Rückgabe des Fokus selbst mit.

```html
<style>
  :root { --a: #c9a227; --aussen: 24px; --luft: 8px }
  body { font-family: system-ui; background: #111; color: #eee; margin: 0; padding: 16px }
  .card { border-radius: var(--aussen); padding: var(--luft); background: #1b1b1b }
  .inner { border-radius: calc(var(--aussen) - var(--luft)); padding: 16px; background: #24303f }
  .inner small { display: block; font-size: 14px; opacity: .75 }
  .inner b { display: block; font-size: 42px; line-height: 1.1; font-variant-numeric: tabular-nums }
  ul { list-style: none; padding: 0; display: grid; gap: 12px }
  li { display: flex; align-items: center; gap: 16px }
  li i { width: 40px; height: 40px; flex: none; border-radius: 12px; background: #2a2a2a }
  button { font: inherit; border-radius: 12px; padding: 12px 20px; border: 1px solid #555; background: #222; color: #eee }
  button.main { background: var(--a); color: #111; border-color: var(--a) }
  button:focus-visible { outline: 2px solid #fff; outline-offset: 2px }
  dialog { border: 0; border-radius: 16px; background: #1b1b1b; color: #eee; box-shadow: 0 24px 60px rgb(0 0 0 / .5) }
  dialog::backdrop { background: rgb(0 0 0 / .6) }
</style>
<div class="card"><div class="inner"><small>Guthaben</small><b>1.284,50 €</b></div></div>
<ul><li><i></i>Miete</li><li><i></i>Gehalt</li><li><i></i>Einkauf</li></ul>
<button class="main" id="send">Senden</button> <button>Anfordern</button>
<dialog id="dlg" aria-label="Geld senden"><form method="dialog"><p>An wen?</p><input aria-label="Empfänger"> <button>Abbrechen</button></form></dialog>
<script>
  document.getElementById("send").addEventListener("click", () => document.getElementById("dlg").showModal());
</script>
```
