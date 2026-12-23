// Höchsttempo für „Meine Cloud“ auf diesem Gerät, in MB/s (0 = unbegrenzt). Gilt sofort, auch für laufende Übertragungen.
export const SPEEDS = [[0.5, "Langsam (0,5 MB/s)"], [2, "Mittel (2 MB/s)"], [10, "Schnell (10 MB/s)"], [0, "Unbegrenzt"]];
export const DEFAULT_SPEED = 2;
const KEY = "nx-cloud-speed";
export const validSpeed = (v) => v === 0 || (v >= 0.25 && v <= 1000);

export function loadSpeed() {
  let v = {};
  try { v = JSON.parse(globalThis.localStorage?.getItem(KEY)) || {}; } catch { /* kaputt: Standard */ }
  return { down: validSpeed(v.down) ? v.down : DEFAULT_SPEED, up: validSpeed(v.up) ? v.up : DEFAULT_SPEED };
}
export const saveSpeed = (v) => globalThis.localStorage?.setItem(KEY, JSON.stringify(v));

/** Bremse: take(bytes) wartet so lange, dass im Mittel nicht mehr als rate() MB/s laufen. */
export function throttle(rate, now = () => Date.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms))) {
  let next = 0;
  return async (bytes) => {
    const r = rate();
    if (!r) { next = 0; return; }
    const t = now();
    next = Math.max(next, t - 300) + (bytes / (r * 1048576)) * 1000;
    if (next > t) await sleep(next - t);
  };
}

/** Stückgröße zum Hochladen: gedrosselt kleine Stücke, sonst 6 MB (null = Vorgabe des Servers). */
export const chunkFor = (rate) => (!rate || rate > 5 ? null : rate <= 1 ? 1048576 : 2097152);
