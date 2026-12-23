# Liste mit Karten, die am Handy passt

Einträge mit Titel, Erklärung und Knöpfen, die auf schmalen Bildschirmen umbrechen.

```html
<div class="card">
  <div class="item">
    <div class="main"><b>Titel</b><div class="sub">Eine kurze Erklärung in einem Satz.</div></div>
    <button class="btn primary">Öffnen</button>
  </div>
</div>
<style>
.item{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:11px 0;border-top:1px solid var(--line)}
.item:first-child{border-top:0}
.main{flex:1 1 55%;min-width:0;overflow-wrap:anywhere}
.sub{color:var(--text-2);font-size:12.5px}
</style>
```
