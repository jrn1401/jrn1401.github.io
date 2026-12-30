# Fünf kleine Bewegungen (und wie man sie prüft)

Aus dem Kurzvideo „A oder B: was wirkt teurer?“ (LimeFinch, YouTube Shorts dQEQOvUa2vU, ausgewertet aus Standbildern im Sekundentakt, eingeblendeten Sätzen und Beschreibung). Werte sind Startwerte.

Gleiches Layout, gleiche Farben, gleiches Verhalten: nur die Reaktion wird besser.

| Nr. | Was | Startwert | Prüfregel |
|---|---|---|---|
| 1 | Speichern-Knopf federt beim Drücken (Maus und Tastatur) | auf 0.96 in 70 ms, beim Loslassen oder Abbrechen zurück | Nachbarn verschieben sich nicht |
| 2 | Eine gemeinsame Markierung hinter dem aktiven Reiter gleitet | Position und Breite in 240 ms, ease-out | Auswahl wechselt sofort, nicht erst nach der Bewegung |
| 3 | Zähler läuft vom sichtbaren Wert zum neuen | 600 ms, gleich breite Ziffern, Platz für den größten Wert | Vorleseprogramm hört nur den Endwert |
| 4 | Menüsymbol wird zum X | Mittelstrich ausblenden, äußere um 45 und -45 Grad, 250 ms | Name und `aria-expanded` passen zum Zustand |
| 5 | Karte klappt aus ihren eigenen Rändern auf | 350 ms | Titel bleibt sichtbar, Fokus bleibt erhalten |

Immer: bei „Weniger Bewegung“ sofort umschalten, mit Tastatur bedienbar, schnelle Wiederholungen dürfen nichts kaputt machen (laufende Bewegung abbrechen und von der jetzigen Stelle weitermachen).

## Außerdem im Video zu sehen
- Immer vorher und nachher nebeneinander zeigen: gleiches Design, gleiche Funktionen, nur die Bewegung macht den Unterschied.
- Der gleitende Reiter wird beim Ankommen langsamer, damit das Auge folgen kann.
- Beim Aufklappen wächst die Karte von dort, wo man geklickt hat. Der Schließen-Punkt bleibt fest, so verliert man die Stelle nicht.
- Das X sagt ohne Worte, wie man das Menü schließt.

## Beispiel zum Ausprobieren
Farben über `--a` (Akzent) und `currentColor`, damit dein Stil bleibt.

```html
<style>
  :root { --a: #c9a227 }
  body { font-family: system-ui; background: #111; color: #eee; padding: 16px }
  button { font: inherit; color: inherit; background: #222; border: 1px solid #444; border-radius: 10px; padding: 10px 16px }
  #save { transition: transform 70ms ease-out }
  #save.down { transform: scale(.96) }
  #tabs { position: relative; display: inline-flex }
  #tabs button { position: relative; background: none; border: 0 }
  #mark { position: absolute; top: 0; bottom: 0; left: 0; width: 0; border-radius: 10px; background: color-mix(in srgb, var(--a) 25%, transparent); transition: transform 240ms ease-out, width 240ms ease-out }
  #views { display: inline-block; min-width: 7ch; text-align: right; font-variant-numeric: tabular-nums }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
  #menu span { display: block; width: 20px; height: 2px; margin: 4px 0; background: currentColor; transition: transform 250ms, opacity 250ms }
  #menu[aria-expanded=true] span:nth-child(1) { transform: translateY(6px) rotate(45deg) }
  #menu[aria-expanded=true] span:nth-child(2) { opacity: 0 }
  #menu[aria-expanded=true] span:nth-child(3) { transform: translateY(-6px) rotate(-45deg) }
  #card { display: block; width: 100%; max-width: 320px; text-align: left }
  #more { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 350ms ease }
  #more > div { overflow: hidden }
  #card[aria-expanded=true] + #more { grid-template-rows: 1fr }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important } }
</style>
<button id="save">Speichern</button>
<div id="tabs" role="tablist"><i id="mark"></i><button role="tab" aria-selected="true">Heute</button><button role="tab" aria-selected="false">Letzte Woche</button></div>
<p><span id="views" aria-hidden="true">1200</span><span id="said" class="sr" aria-live="polite"></span> Aufrufe <button id="load">Neu laden</button></p>
<button id="menu" aria-label="Menü" aria-expanded="false"><span></span><span></span><span></span></button>
<button id="card" aria-expanded="false" aria-controls="more">Besucher diese Woche</button>
<div id="more"><div>Details zu den Besuchern</div></div>
<script>
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const save = $("save"), up = () => save.classList.remove("down");
  save.addEventListener("pointerdown", () => save.classList.add("down"));
  for (const e of ["pointerup", "pointercancel", "pointerleave", "blur", "keyup"]) save.addEventListener(e, up);
  save.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") save.classList.add("down"); });

  const tabs = [...$("tabs").querySelectorAll("button")];
  const select = (t) => {
    for (const x of tabs) { x.setAttribute("aria-selected", x === t); x.tabIndex = x === t ? 0 : -1; }
    $("mark").style.width = t.offsetWidth + "px";
    $("mark").style.transform = `translateX(${t.offsetLeft}px)`;
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });
  select(tabs[0]);

  let frame = 0;
  const countTo = (to) => {
    cancelAnimationFrame(frame);
    const from = Number($("views").textContent), start = performance.now();
    const done = () => { $("views").textContent = to; $("said").textContent = `${to} Aufrufe`; };
    if (calm.matches) return done();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 600);
      if (p === 1) return done();
      $("views").textContent = Math.round(from + (to - from) * p);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  $("load").addEventListener("click", () => countTo(98765));

  for (const b of [$("menu"), $("card")]) b.addEventListener("click", () => b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true"));
</script>
```
