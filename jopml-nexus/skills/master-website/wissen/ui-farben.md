# Nexus-Look: Farben und Grundlayout

Die dunkle Nexus-Oberfläche mit Bernstein-Akzent als Grundgerüst zum Kopieren.

```css
:root {
  color-scheme: dark;
  --bg:#0b0b0c; --surface:#141416; --surface-2:#1a1a1d;
  --line:rgba(255,255,255,.065); --line-2:rgba(255,255,255,.11);
  --text:#ececee; --text-2:#a6a6ad;
  --primary:#e2a65b; --on-primary:#1b1308;
  --ok:#5bb37a; --warn:#e0b04a; --bad:#e5594f;
  --radius:14px;
  --font:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif;
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:14px/1.5 var(--font)}
main{max-width:960px;margin:0 auto;padding:24px 16px}
h1{font-size:26px;letter-spacing:-.02em;margin:0 0 6px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:18px}
.btn{height:36px;padding:0 14px;border-radius:9px;border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);font:inherit;cursor:pointer}
.btn.primary{background:var(--primary);border-color:transparent;color:var(--on-primary)}
:focus-visible{outline:3px solid var(--primary);outline-offset:2px}
```
## Regeln
- Ein Akzent (Bernstein), sonst neutrales Grau.
- Eine Hauptaktion pro Ansicht.
- Farbe nie allein als Signal: immer mit Text.

Das ganze Design: https://jrn1401.github.io/jopml-nexus/styles.css
