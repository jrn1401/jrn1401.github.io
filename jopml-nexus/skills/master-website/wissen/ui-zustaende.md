# Laden, leer und Fehler richtig zeigen

Die drei Zustände, die jede Ansicht braucht, damit niemand vor einer leeren Seite sitzt.

```js
async function show(el, load, render) {
  el.textContent = "Lädt …";
  try {
    const data = await load();
    if (!data.length) { el.textContent = "Noch nichts da. Lege den ersten Eintrag an."; return; }
    render(el, data);
  } catch (e) {
    el.textContent = "Konnte nicht geladen werden. Prüfe die Verbindung. ";
    const b = document.createElement("button");
    b.textContent = "Erneut versuchen";
    b.onclick = () => show(el, load, render);
    el.append(b);
  }
}
```
Jeder Fehlertext sagt, was man jetzt tun kann. Keine technischen Details anzeigen.
