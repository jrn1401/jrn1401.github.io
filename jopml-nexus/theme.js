// Theme und Design-Optionen vor dem ersten Zeichnen setzen (kein Aufblitzen). Als Datei statt inline wegen Content-Security-Policy.
try {
  var g = function (k, d) { var v = localStorage.getItem("cc:" + k); return v === null ? d : JSON.parse(v); };
  var t = g("theme", "system"), r = document.documentElement;
  r.dataset.theme = t === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : t;
  // Wechselt das Gerät zwischen hell und dunkel, zieht die App sofort mit
  if (t === "system") matchMedia("(prefers-color-scheme: light)").addEventListener("change", function (e) { if (g("theme", "system") === "system") r.dataset.theme = e.matches ? "light" : "dark"; });
  var a = g("accent", ""); if (a) r.dataset.accent = a;
  var d = g("density", ""); if (d) r.dataset.density = d;
  var f = g("fontscale", ""); if (f) r.style.fontSize = f + "%";
  if (g("reducemotion", false)) r.dataset.motion = "reduce";
  if (g("simple", false)) r.classList.add("simple");
} catch (e) { /* dann bleibt es beim Grundbild */ }
