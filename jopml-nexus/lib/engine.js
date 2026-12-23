// Verbindung vom Nexus-Chat zur Creator Engine auf dem eigenen PC. Gleiche Anmeldung wie das Studio (ADR-0012):
// Das kurzlebige Zugriffs-Token der Nexus-Sitzung wird gegen eine Engine-Sitzung getauscht. Beide Seiten liegen
// auf derselben Herkunft, deshalb gelten Adresse („cs.engineUrl“) und Sitzung („cs.session“) des Studios mit.
export const DEFAULT_ENGINE = "https://jaron-desktop2.tail3fbf61.ts.net/api";

/** Nur das eigene Tailnet (https) oder dieser PC – an andere Adressen geht nie ein Token. */
export function engineBase(stored) {
  try {
    const u = new URL(String(stored).trim()), host = u.hostname.toLowerCase();
    const ok = !u.username && !u.password && !u.search && !u.hash &&
      ((u.protocol === "https:" && host.endsWith(".ts.net")) || host === "127.0.0.1");
    return ok ? `${u.origin}${u.pathname.replace(/\/+$/, "")}` : DEFAULT_ENGINE;
  } catch { return DEFAULT_ENGINE; }
}

export class EngineError extends Error {}
const OFFLINE = "Dein PC ist gerade nicht erreichbar. Er muss an sein, die Creator Suite muss laufen und dieses Gerät braucht Tailscale.";

export function createEngine({ fetchFn = (...a) => fetch(...a), base, store = () => window.sessionStorage, token }) {
  const saved = () => {
    try { const s = JSON.parse(store().getItem("cs.session")); return s?.token?.startsWith("css_") && Date.parse(s.expiresAt) > Date.now() ? s : null; } catch { return null; }
  };
  const keep = (s) => { try { if (s) store().setItem("cs.session", JSON.stringify(s)); else store().removeItem("cs.session"); } catch { /* privat */ } };
  async function raw(path, { method = "GET", json, body, auth, timeout = 20000 } = {}) {
    try {
      return await fetchFn(`${base}${path}`, { method, credentials: "omit", signal: globalThis.AbortSignal.timeout(timeout),
        headers: { "x-cs-session": "bearer", ...(auth ? { authorization: `Bearer ${auth}` } : {}), ...(json ? { "content-type": "application/json" } : {}) },
        body: json ? JSON.stringify(json) : body });
    } catch { throw new EngineError(OFFLINE); }
  }
  const message = async (res) => { try { const j = await res.json(); return j.error?.message || j.error || j.message || `Fehler ${res.status}`; } catch { return `Fehler ${res.status}`; } };
  async function login() {
    const accessToken = await token();
    if (!accessToken) throw new EngineError("Melde dich in Nexus an, um deine Creator Suite zu nutzen.");
    const res = await raw("/auth/google", { method: "POST", json: { accessToken } });
    if (!res.ok) throw new EngineError(await message(res));
    const s = (await res.json()).session;
    if (!s?.token) throw new EngineError("Die Creator Suite hat keine Sitzung ausgestellt.");
    keep(s);
    return s;
  }
  async function send(path, opts = {}) {
    let s = saved() || await login();
    let res = await raw(path, { ...opts, auth: s.token });
    if (res.status === 401) { keep(null); s = await login(); res = await raw(path, { ...opts, auth: s.token }); }
    if (!res.ok) throw new EngineError(await message(res));
    return res;
  }
  const json = async (path, opts) => (await send(path, opts)).json();
  return {
    json,
    blob: async (assetId, path) => (await send(path || `/assets/${encodeURIComponent(assetId)}/file`, { timeout: 300000 })).blob(),
    async upload(file) {
      const body = new globalThis.FormData();
      body.append("file", file, file.name);
      return (await json("/assets", { method: "POST", body, timeout: 600000 })).asset;
    },
    /** Auf einen Auftrag warten. Der PC rechnet weiter, auch wenn hier abgebrochen wird. */
    async wait(id, { onProgress = () => {}, every = 2000, max = 20 * 60_000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
      for (let waited = 0; waited <= max; waited += every) {
        const g = (await json(`/media/generations/${encodeURIComponent(id)}`)).generation;
        if (g.status === "done") return g;
        if (g.status !== "queued" && g.status !== "running") throw new EngineError(g.error || "Die Erzeugung ist fehlgeschlagen.");
        onProgress(g);
        await sleep(every);
      }
      throw new EngineError("Das dauert länger als 20 Minuten. Das Ergebnis erscheint später in der Mediathek der Creator Suite.");
    },
  };
}
