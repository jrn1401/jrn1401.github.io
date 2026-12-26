# Kopieren-Knopf mit Rückmeldung

Text in die Zwischenablage legen, auch auf dem iPhone, mit kurzer Meldung.

```html
<button class="btn" id="copy">Prompt kopieren</button>
<div id="toast" role="status"></div>
<script>
const text = "Dein Prompt";
document.getElementById("copy").addEventListener("click", () => {
  // Auf dem iPhone muss das Kopieren direkt im Tipp passieren, ohne vorher zu laden
  const t = document.getElementById("toast");
  navigator.clipboard.writeText(text).then(
    () => (t.textContent = "Kopiert"),
    () => (t.textContent = "Kopieren nicht möglich, bitte markieren"));
});
</script>
```
