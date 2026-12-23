// Modus „Video und Bild“ im Chat: Die Creator Suite bleibt ein eigenes Programm auf dem PC. Nexus übergibt ihr
// nur den Text aus dem Eingabefeld (gleiche Herkunft, sessionStorage); gesendet wird erst dort auf Klick.
import { sb, q } from "./api.js";
import { h, icon } from "./ui.js";

export const AUFTRAG_KEY = "cs:nexus-auftrag"; // gleich wie apps/studio/src/lib/nexus-auftrag.ts

export function oeffneSuite(text, { store = window.sessionStorage, ziel = window.location } = {}) {
  const t = String(text || "").trim().slice(0, 8000);
  try { if (t) store.setItem(AUFTRAG_KEY, t); else store.removeItem(AUFTRAG_KEY); } catch { /* ohne Speicher öffnet sich das Studio leer */ }
  ziel.href = "studio/";
}

// Erscheint nur, wenn für dieses Konto eine Creator Suite angemeldet ist; ohne Lebenszeichen ist der Knopf aus.
export function videoBildModus(getText) {
  const slot = h("span.suite-mode");
  (async () => {
    const [app] = await q(sb.from("nx_apps").select("status,poll_seconds,last_seen").ilike("name", "%creator%").order("last_seen", { ascending: false, nullsFirst: false }).limit(1));
    if (!app) return;
    const { liveStatus } = await import("../views/apps.js");
    const an = !["offline", "neu"].includes(liveStatus(app).key);
    slot.append(h("button.btn.sm", { type: "button", disabled: !an, onclick: () => oeffneSuite(getText()),
      title: an ? "Deinen Wunsch in der Creator Suite auf deinem PC weiterführen" : "Dein PC ist gerade nicht erreichbar" },
      icon("film"), an ? "Video und Bild" : "Video und Bild (PC aus)"));
  })().catch(() => {});
  return slot;
}
