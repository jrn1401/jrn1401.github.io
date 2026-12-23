// Einführung Schritt für Schritt: beim ersten Start von selbst, jederzeit überspringbar und wieder startbar.
import { h, icon, clear, modal } from "./ui.js";
import { sb, local } from "./api.js";

// go = Seite zum Ausprobieren; account = geht nur mit Konto (nicht als Gast)
const STEPS = [
  { ic: "link", pic: "hero", title: "Deine KIs, ein Stand", text: "Nexus ersetzt deine KIs nicht. Es merkt sich, wo du stehst, damit jede dort weitermacht.",
    list: ["Eine KI fängt an", "Das Ergebnis kommt in den Vault", "Die nächste KI oder der Nexus-Chat macht weiter"] },
  { ic: "bot", pic: "img/start/verbinden.webp", title: "KI verbinden", text: "Du brauchst das einmal je KI.",
    list: ["Claude, ChatGPT (bezahlter Tarif), Gemini CLI: persönlichen Link eintragen", "Gemini-App, DeepSeek und andere: Stand kopieren und Antwort einfügen, oder eigener Schlüssel im Chat", "Lokale KI: im Chat „Mein PC“ oder KI-Netz wählen"], go: ["#/ki-link", "KI verbinden"], account: true },
  { ic: "book", pic: "img/start/chatwahl.webp", title: "Der Vault", text: "Das gemeinsame Gedächtnis: Notizen, Entscheidungen, offene Punkte. Ein verbundener PC speichert eine Kopie mit. Sag deiner verbundenen KI am Anfang:",
    example: "„Lies meinen Nexus-Vault und trag am Ende ein, was du gemacht hast.“", go: ["draw/#/vault", "Vault ansehen"] },
  { ic: "server", pic: "hero", title: "Dateien auf deinem PC", text: "Verbinde einen PC, dann landen neue Dateien dort statt auf dem Server. Deine KIs lesen Textdateien darüber.",
    list: ["Einrichten mit einem Befehl, unter Windows bringt er Python bei Bedarf mit", "Gerät aus? Die Datei wartet auf dem Server und wandert später hinüber", "Geht auch vom Handy", "Ohne PC: kleines Kontingent auf dem Server"], go: ["#/cloud", "PC verbinden"], account: true },
  { ic: "refresh", pic: "chatpc", title: "Mit der nächsten KI weiter", text: "Limit voll? Auf jeder Projektseite wählst du unter „Weitermachen mit“ eine andere KI oder bleibst in Nexus. Dort schreibst du:",
    example: "„Wo stehen wir, und was ist als Nächstes dran?“" },
  { ic: "users", pic: "projekte", title: "Gemeinsam arbeiten", text: "Beim Projekt unter „Teilen“ arbeiten andere am Original mit, mit oder ohne Konto. Du siehst, wer was geändert hat.",
    list: ["Oder nur ansehen lassen", "Oder als Kopie weitergeben"], go: ["#/projects", "Projekte ansehen"] },
  { ic: "zap", pic: "aufgaben", title: "Automationen", text: "Wenn etwas passiert, erledigt Nexus den Rest: erinnern, Aufgabe, Notiz, Makro. Im Chat kannst du eine große Aufgabe auf mehrere KIs verteilen.",
    list: ["Verbundene KIs können diese Automationen starten", "Claude oder ChatGPT selbst startet Nexus nicht"], go: ["#/automationen", "Automationen ansehen"], account: true },
];

// Bild zum Schritt, passend zu hell oder dunkel
const picOf = (p) => (p.includes("/") ? p : `img/start/${p === "hero" ? "hero" : p}-${document.documentElement.dataset.theme === "light" ? "light" : "dark"}${p === "hero" ? "-s" : ""}.webp`);

export async function startTour() {
  const { data } = await sb.auth.getSession();
  const guest = !!data?.session?.user?.is_anonymous;
  local.set("tour2:done", true);
  const body = h("div.tour");
  let i = Math.min(local.get("tour2:step", 0), STEPS.length - 1), m = null;
  function draw() {
    const s = STEPS[i], last = i === STEPS.length - 1;
    local.set("tour2:step", i);
    const action = !s.go ? null : guest && s.account ? h("p.faint", "Das geht mit einem Konto. Als Gast siehst du es dir nur an.")
      : h("a.btn.sm", { href: s.go[0], onclick: () => { local.set("tour2:step", last ? 0 : i + 1); m.close(); } }, s.go[1], icon("chevronR"));
    clear(body, h("div.tour-step", h("img.tour-pic", { src: picOf(s.pic), alt: "" }), h("span.tour-ic", icon(s.ic)), h("p.tour-count", `Schritt ${i + 1} von ${STEPS.length}`), h("h3", s.title), h("p", s.text),
      s.list ? h("ul.tour-list", s.list.map((t) => h("li", t))) : null, s.example ? h("p.tour-ex", s.example) : null, action),
      h("div.row.between", h("button.btn.ghost", { onclick: () => { local.set("tour2:step", 0); m.close(); } }, "Überspringen"),
        h("div.row", { style: { gap: "8px" } }, i ? h("button.btn", { onclick: () => { i--; draw(); } }, "Zurück") : null,
          h("button.btn.primary", { onclick: () => { if (last) { local.set("tour2:step", 0); return m.close(); } i++; draw(); } }, last ? "Los geht's" : "Weiter"))));
  }
  draw();
  m = modal("Einführung", body);
}

export function firstRunTour() {
  if (!local.get("tour2:done", false)) startTour();
}
