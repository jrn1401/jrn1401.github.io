var n=Object.freeze,u=Object.defineProperty;var e=(t,c)=>n(u(t,"raw",{value:n(c||t.slice())}));var a,i,r,l,o;const s=String.raw(a||(a=e([`<style>
.deck{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;min-width:0}
.decks{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}
.disc{width:96px;height:96px;border-radius:50%;margin:6px auto;background:repeating-radial-gradient(circle,#111 0 3px,#222 3px 6px);border:3px solid var(--line);position:relative}
.disc:after{content:"";position:absolute;left:50%;top:4px;width:4px;height:30px;margin-left:-2px;background:var(--gold);border-radius:2px}
.on .disc{animation:dreh linear infinite;animation-duration:var(--spin,1.9s)}@keyframes dreh{to{transform:rotate(360deg)}}
label{display:grid;grid-template-columns:64px 1fr 44px;gap:8px;align-items:center;margin:4px 0;font-size:13px;color:var(--muted)}
.row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0}.pads button{flex:1 1 70px;min-height:56px}
.lauf{display:grid;grid-template-columns:repeat(16,1fr);gap:2px;margin-top:8px}.lauf i{height:6px;border-radius:2px;background:var(--line)}.lauf i.jetzt{background:var(--gold)}
input[type=range]{width:100%}select{width:100%}
</style>
<h2>DJ-Pult</h2>
<p style="color:var(--muted);margin:0 0 10px">Zwei Decks mit eigenen Loops. Start drücken, mischen, Pads antippen.</p>
<div class="decks" id="decks"></div>
<div class="deck" style="margin-top:12px">
<label style="grid-template-columns:24px 1fr 24px"><b>A</b><input type="range" id="cross" min="0" max="100" value="50" aria-label="Crossfader"><b style="text-align:right">B</b></label>
<label><span>Gesamt</span><input type="range" id="master" min="0" max="100" value="70"><span></span></label>
<div class="row pads" id="pads"></div></div>
<script>
var ctx, master, decks = [], noise;
var MUSTER = {
 "House": {k:"x...x...x...x...", h:"..x...x...x...x.", s:"....x.......x...", b:[36,0,0,36,0,0,39,0,36,0,0,36,0,0,43,41]},
 "Techno": {k:"x...x...x...x...", h:"..x...x...x...xx", s:"............x...", b:[33,33,0,33,33,0,33,33,0,33,33,0,36,0,31,0]},
 "Breakbeat": {k:"x.....x...x.....", h:"x.x.x.x.x.x.x.x.", s:"....x.......x..x", b:[38,0,38,0,0,0,41,0,38,0,0,45,0,43,0,0]},
 "Trap": {k:"x......x..x.....", h:"xxx.xxxxxxx.xxxx", s:"........x.......", b:[29,0,0,0,0,0,0,29,0,0,32,0,0,0,0,0]}
};
function start() {
  if (ctx) { ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); var comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  decks.forEach(function (x) {
    x.gain = ctx.createGain(); x.low = ctx.createBiquadFilter(); x.low.type = "lowshelf"; x.low.frequency.value = 220;
    x.high = ctx.createBiquadFilter(); x.high.type = "highshelf"; x.high.frequency.value = 3500;
    x.filter = ctx.createBiquadFilter(); x.filter.type = "lowpass";
    x.low.connect(x.high); x.high.connect(x.filter); x.filter.connect(x.gain); x.gain.connect(master);
  });
  regler(); setInterval(plane, 25);
}
function ton(ziel, t, freq, ende, dauer, laut, art) {
  var o = ctx.createOscillator(), g = ctx.createGain(); o.type = art || "sine";
  o.frequency.setValueAtTime(freq, t); if (ende) o.frequency.exponentialRampToValueAtTime(ende, t + dauer);
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
  o.connect(g); g.connect(ziel); o.start(t); o.stop(t + dauer + 0.02);
}
function rausch(ziel, t, hoch, dauer, laut) {
  var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise;
  f.type = "highpass"; f.frequency.value = hoch; g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
  s.connect(f); f.connect(g); g.connect(ziel); s.start(t); s.stop(t + dauer + 0.02);
}
function plane() {
  decks.forEach(function (x) {
    if (!x.laeuft) return;
    if (x.next < ctx.currentTime) x.next = ctx.currentTime + 0.02;
    while (x.next < ctx.currentTime + 0.12) {
      var m = MUSTER[x.muster], i = x.step % 16, t = x.next, out = x.low;
      if (m.k[i] === "x") ton(out, t, 140, 45, 0.28, 0.9);
      if (m.s[i] === "x") rausch(out, t, 1500, 0.18, 0.45);
      if (m.h[i] === "x") rausch(out, t, 7000, 0.05, 0.22);
      if (m.b[i]) ton(out, t, 440 * Math.pow(2, (m.b[i] + x.tonhoehe - 69) / 12), 0, 0.2, 0.28, "sawtooth");
      (function (deck, n) { setTimeout(function () { zeige(deck, n); }, Math.max(0, (t - ctx.currentTime) * 1000)); })(x, i);
      x.step++; x.next += 60 / x.bpm / 4;
    }
  });
}
function zeige(x, i) { var l = x.el.querySelectorAll(".lauf i"); for (var k = 0; k < l.length; k++) l[k].className = k === i && x.laeuft ? "jetzt" : ""; }
function regler() {
  if (!ctx) return;
  var c = document.getElementById("cross").value / 100;
  master.gain.value = document.getElementById("master").value / 100;
  decks.forEach(function (x, i) {
    var v = function (n) { return +x.el.querySelector("[data-r=" + n + "]").value; };
    x.bpm = v("bpm"); x.tonhoehe = v("ton");
    x.gain.gain.value = v("laut") / 100 * Math.cos((i ? 1 - c : c) * Math.PI / 2);
    x.low.gain.value = v("bass"); x.high.gain.value = v("hoch");
    x.filter.frequency.value = 80 * Math.pow(250, v("filter") / 100);
    x.el.querySelector("[data-bpm]").textContent = x.bpm;
    x.el.style.setProperty("--spin", (240 / x.bpm) + "s");
  });
}
function schieber(name, key, min, max, val) { return '<label><span>' + name + '</span><input type="range" data-r="' + key + '" min="' + min + '" max="' + max + '" value="' + val + '"><span' + (key === "bpm" ? " data-bpm>" + val : ">") + '</span></label>'; }
[["A", "House", 124], ["B", "Techno", 128]].forEach(function (d) {
  var el = document.createElement("div"); el.className = "deck";
  el.innerHTML = '<h3>Deck ' + d[0] + '</h3><select aria-label="Loop">' + Object.keys(MUSTER).map(function (m) { return "<option" + (m === d[1] ? " selected" : "") + ">" + m + "</option>"; }).join("") + '</select><div class="disc"></div><div class="row"><button class="primary" data-a="play">Start</button><button data-a="sync">Sync</button></div>' + schieber("Tempo", "bpm", 70, 180, d[2]) + schieber("Laut", "laut", 0, 100, 80) + schieber("Bass", "bass", -30, 12, 0) + schieber("Höhen", "hoch", -30, 12, 0) + schieber("Filter", "filter", 0, 100, 100) + schieber("Tonhöhe", "ton", -12, 12, 0) + '<div class="lauf">' + Array(17).join("<i></i>") + "</div>";
  document.getElementById("decks").appendChild(el);
  var x = { el: el, muster: d[1], bpm: d[2], step: 0, next: 0, laeuft: false, tonhoehe: 0 }; decks.push(x);
  el.querySelector("select").onchange = function (e) { x.muster = e.target.value; };
  el.querySelector("[data-a=play]").onclick = function (e) { start(); x.laeuft = !x.laeuft; x.step = 0; x.next = ctx.currentTime + 0.05; el.classList.toggle("on", x.laeuft); e.target.textContent = x.laeuft ? "Stopp" : "Start"; regler(); };
  el.querySelector("[data-a=sync]").onclick = function () {
    var o = decks[decks[0] === x ? 1 : 0]; el.querySelector("[data-r=bpm]").value = o.el.querySelector("[data-r=bpm]").value;
    if (o.laeuft && x.laeuft) { x.step = o.step; x.next = o.next; }
    regler(); x.bpm = +el.querySelector("[data-r=bpm]").value; el.querySelector("[data-bpm]").textContent = x.bpm;
  };
});
[["Airhorn", function (t) { [0, 0.22, 0.44].forEach(function (d) { [466, 587].forEach(function (f) { ton(master, t + d, f, f * 0.97, 0.2, 0.2, "sawtooth"); }); }); }],
 ["Clap", function (t) { [0, 0.012, 0.026].forEach(function (d) { rausch(master, t + d, 1200, 0.12, 0.5); }); }],
 ["Sirene", function (t) { ton(master, t, 500, 1500, 0.4, 0.25, "square"); ton(master, t + 0.4, 1500, 500, 0.4, 0.25, "square"); }],
 ["Drop", function (t) { ton(master, t, 220, 30, 1.1, 0.8); }]].forEach(function (p) {
  var b = document.createElement("button"); b.textContent = p[0]; b.onclick = function () { start(); p[1](ctx.currentTime + 0.01); }; document.getElementById("pads").appendChild(b);
});
document.addEventListener("input", regler);
<\/script>`]))),d=String.raw(i||(i=e([`<style>.zeile{display:grid;grid-template-columns:1fr auto auto auto;gap:8px;align-items:center;background:var(--card);border-radius:12px;padding:8px 10px;margin:6px 0}
.zeile b{font-size:22px;min-width:44px;text-align:center}.neu{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.neu input{flex:1 1 120px}#summe{font-size:20px;margin:12px 0}</style>
<h2>Kasse und Strichliste</h2><div id="liste"></div><div id="summe"></div>
<form class="neu" id="neu"><input id="name" placeholder="Was? z. B. Cola" aria-label="Name" required><input id="preis" type="number" step="0.1" min="0" placeholder="Preis €" aria-label="Preis"><button class="primary" type="button" id="dazu">Dazu</button></form>
<p><button id="null">Zähler auf 0</button></p>
<script>
var daten = [{n:"Bier",p:3,z:0},{n:"Softdrink",p:2,z:0},{n:"Wasser",p:1.5,z:0}], timer;
function eur(x) { return x.toLocaleString("de-DE", {style:"currency", currency:"EUR"}); }
function merken() { clearTimeout(timer); timer = setTimeout(function () { nexus.speichern(daten).catch(function () {}); }, 600); }
function zeig() {
  var l = document.getElementById("liste"); l.textContent = "";
  daten.forEach(function (x, i) {
    var z = document.createElement("div"); z.className = "zeile";
    var s = document.createElement("span"); s.textContent = x.n + " · " + eur(x.p);
    var zahl = document.createElement("b"); zahl.textContent = x.z;
    function knopf(t, fn, c) { var b = document.createElement("button"); b.textContent = t; if (c) b.className = c; b.onclick = function () { fn(); merken(); zeig(); }; return b; }
    z.append(s, knopf("−", function () { if (x.z > 0) x.z--; else daten.splice(i, 1); }), zahl, knopf("+", function () { x.z++; }, "primary"));
    l.appendChild(z);
  });
  document.getElementById("summe").textContent = "Summe: " + eur(daten.reduce(function (a, x) { return a + x.p * x.z; }, 0));
}
document.getElementById("dazu").onclick = function () {
  var n = document.getElementById("name").value.trim(); if (!n) return;
  daten.push({n:n.slice(0,40), p:Math.max(0, +document.getElementById("preis").value || 0), z:0}); document.getElementById("neu").reset(); merken(); zeig();
};
document.getElementById("null").onclick = function () { daten.forEach(function (x) { x.z = 0; }); merken(); zeig(); };
document.getElementById("neu").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); document.getElementById("dazu").click(); } });
zeig(); nexus.laden().then(function (d) { if (Array.isArray(d)) { daten = d; zeig(); } }).catch(function () {});
<\/script>`]))),p=String.raw(r||(r=e([`<style>label{display:grid;grid-template-columns:1fr 130px;gap:8px;align-items:center;margin:8px 0}input{width:100%}
.ergebnis{background:var(--card);border-radius:14px;padding:14px;margin-top:14px}.ergebnis b{font-size:26px;display:block}</style>
<h2>Was bleibt übrig?</h2>
<label>Feste Kosten (€)<input type="number" id="fest" value="2000"></label>
<label>Kosten je Gast (€)<input type="number" id="jeGast" value="1"></label>
<label>Eintritt je Gast (€)<input type="number" id="preis" value="12"></label>
<label>Umsatz je Gast an der Bar (€)<input type="number" id="bar" value="0"></label>
<label>Gäste<input type="number" id="gaeste" value="200"></label>
<input type="range" id="regler" min="0" max="500" value="200" aria-label="Gäste schieben" style="width:100%">
<div class="ergebnis"><span>Ergebnis</span><b id="rest"></b><span id="be"></span></div>
<script>
var IDS = ["fest","jeGast","preis","bar","gaeste"], timer;
function el(i) { return document.getElementById(i); }
function zahl(i) { return +el(i).value || 0; }
function rechne() {
  var je = zahl("preis") + zahl("bar") - zahl("jeGast"), r = je * zahl("gaeste") - zahl("fest");
  el("rest").textContent = r.toLocaleString("de-DE", {style:"currency", currency:"EUR"});
  el("rest").style.color = r < 0 ? "#d9534f" : "var(--gold)";
  el("be").textContent = je > 0 ? "Ab " + Math.ceil(zahl("fest") / je) + " Gästen im Plus." : "Jeder Gast kostet mehr, als er bringt.";
}
function merken() { clearTimeout(timer); timer = setTimeout(function () { var d = {}; IDS.forEach(function (i) { d[i] = zahl(i); }); nexus.speichern(d).catch(function () {}); }, 600); }
document.addEventListener("input", function (e) { if (e.target.id === "regler") el("gaeste").value = e.target.value; else if (e.target.id === "gaeste") el("regler").value = e.target.value; rechne(); merken(); });
rechne(); nexus.laden().then(function (d) { if (d) { IDS.forEach(function (i) { if (typeof d[i] === "number") el(i).value = d[i]; }); el("regler").value = zahl("gaeste"); rechne(); } }).catch(function () {});
<\/script>`]))),x=String.raw(l||(l=e([`<style>#zeit{font:700 min(18vw,96px)/1 ui-monospace,monospace;text-align:center;margin:18px 0;color:var(--gold)}.row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}</style>
<h2>Countdown</h2><div id="zeit">05:00</div>
<div class="row"><button data-m="1">1 min</button><button data-m="5">5 min</button><button data-m="15">15 min</button><button data-m="45">45 min</button><input id="min" type="number" min="1" max="600" placeholder="Minuten" aria-label="Minuten" style="width:110px"></div>
<div class="row" style="margin-top:10px"><button class="primary" id="los">Start</button><button id="neu">Zurück</button></div>
<script>
var dauer = 300, rest = 300, ende = 0, t = null, ctx;
function el(i) { return document.getElementById(i); }
function zeig() { var s = Math.ceil(rest); el("zeit").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
function stopp() { clearInterval(t); t = null; el("los").textContent = "Start"; }
function piep() { [0, 0.4, 0.8].forEach(function (d) { var o = ctx.createOscillator(); o.frequency.value = 880; o.connect(ctx.destination); o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 0.25); }); }
function setze(m) { stopp(); dauer = rest = Math.max(1, Math.min(600, m)) * 60; zeig(); }
document.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { setze(+b.dataset.m); }; });
el("min").onchange = function () { setze(+this.value || 5); };
el("neu").onclick = function () { stopp(); rest = dauer; zeig(); };
el("los").onclick = function () {
  if (t) return stopp();
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (rest <= 0) rest = dauer; ende = Date.now() + rest * 1000; this.textContent = "Pause";
  t = setInterval(function () { rest = Math.max(0, (ende - Date.now()) / 1000); zeig(); if (!rest) { stopp(); piep(); } }, 200);
};
<\/script>`]))),m=String.raw(o||(o=e([`<style>.karte{background:var(--card);border-radius:14px;padding:12px;margin:8px 0}.balken{height:12px;border-radius:6px;background:var(--line);overflow:hidden}.balken i{display:block;height:100%;background:var(--gold);width:0}li{margin:3px 0}</style>
<h2 id="name">Projekt-Überblick</h2><p id="info" style="color:var(--muted)">Diese Fläche liest deine Projektdaten, sobald du es erlaubst.</p>
<div class="karte"><b id="stand">–</b><div class="balken"><i id="fuell"></i></div></div><div class="karte"><b>Als Nächstes</b><ul id="offen"></ul></div>
<p><button class="primary" id="neu">Daten laden</button></p>
<script>
function el(i) { return document.getElementById(i); }
function lade() {
  nexus.projekt().then(function (p) {
    el("name").textContent = p.name; el("info").textContent = (p.beschreibung || "").slice(0, 300);
    var a = p.aufgaben || [], fertig = a.filter(function (x) { return x.erledigt; }).length;
    el("stand").textContent = a.length ? fertig + " von " + a.length + " Aufgaben erledigt" : "Noch keine Aufgaben im Projekt";
    el("fuell").style.width = a.length ? (100 * fertig / a.length) + "%" : "0";
    var u = el("offen"); u.textContent = "";
    a.filter(function (x) { return !x.erledigt; }).slice(0, 10).forEach(function (x) { var li = document.createElement("li"); li.textContent = x.titel + (x.faellig ? " (bis " + new Date(x.faellig).toLocaleDateString("de-DE") + ")" : ""); u.appendChild(li); });
  }).catch(function (e) { el("info").textContent = e.message; });
}
el("neu").onclick = lade; lade();
<\/script>`])));export const TEMPLATES=[{key:"dj",name:"DJ-Pult",icon:"play",about:"Zwei Decks, Crossfader, Filter und Pads zum Ausprobieren",html:s},{key:"kasse",name:"Kasse und Strichliste",icon:"check",about:"Zählen, Preise, Summe; wird im Projekt gespeichert",html:d},{key:"rechner",name:"Gewinn-Rechner",icon:"dashboard",about:"Kosten, Eintritt, Gäste: ab wann im Plus",html:p},{key:"countdown",name:"Countdown",icon:"clock",about:"Große Uhr mit Ton, für Auf- und Abbau oder Auftritte",html:x},{key:"ueberblick",name:"Projekt-Überblick",icon:"layers",about:"Zeigt Stand und nächste Aufgaben (nach deiner Erlaubnis)",html:m}];
