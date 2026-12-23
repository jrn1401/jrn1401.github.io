// Bewegung und Reaktion: Flächen folgen dem Zeiger, Seiten wechseln weich. Alles ruht bei „weniger Bewegung“.
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";

/** DOM-Änderung mit weichem Übergang (View Transitions), sonst sofort. */
export function transition(update) {
  if (!document.startViewTransition || still() || document.visibilityState !== "visible") return void update();
  const root = document.documentElement;
  root.classList.add("nx-vt"); // benennt den Inhalt nur während des Wechsels (styles.css)
  const t = document.startViewTransition(update);
  t.ready.catch(() => {}); // übersprungen (z. B. zweiter Wechsel sofort danach) ist kein Fehler
  t.finished.finally(() => root.classList.remove("nx-vt"));
}

export const HOT = ".card.clickable, a.card, .chat-example, .ov-tile, .nx-hot, a.list-item, .tool-card";

/** Einmal aufrufen: merkt sich je Fläche die Zeigerposition (--mx, --my) für die Kante unter dem Zeiger. */
export function installMotion(root = document) {
  if (!matchMedia("(hover: hover)").matches) return;
  root.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(HOT);
    if (!el || still()) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
}
