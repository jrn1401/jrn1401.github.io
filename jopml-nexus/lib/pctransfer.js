// Übertragung zwischen Browser und eigenem Gerät (nx_pc_files.sql + agent/pc_files.py), in 6-MB-Stücken.
// Ohne Oberfläche und ohne Supabase-Import, damit es sich im Test mit einem nachgebauten Server prüfen lässt.
// io: { rpc(fn, args), row(id), put(path, blob), sign(path) → url, signUpload(path) → url, get(path) → Blob,
//       remove(paths), sleep(ms) }
const WINDOW_UP = 4, WINDOW_DOWN = 3, STEP_MS = 3 * 60_000, TRIES = 75; // rund 10 Minuten ohne Netz

export const partPath = (uid, id, i, dir = "pc") => `u/${uid}/${dir}/${id}/${i}`;   // „park“: Zwischenablage, zählt zum Server-Speicher

export async function sha256Hex(blob) {
  const d = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Netzausfall (Bildschirm gesperrt, Funkloch) wird wiederholt; Absagen der Datenbank (P0001) sind endgültig.
// Gezählt werden Versuche, nicht die Uhrzeit: Ein lange gesperrtes Handy darf nicht sofort aufgeben.
// Jeder Versuch hat eine Frist, weil Anfragen nach dem Ruhezustand sonst ewig hängen können.
const limit = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("Zeitüberschreitung")), ms); p.then(res, rej).finally(() => clearTimeout(t)); });
async function retry(io, fn, onWait = () => {}) {
  for (let n = 1; ; n++) {
    try { return await limit(fn(), STEP_MS); }
    catch (e) {
      if (e?.code === "P0001" || e?.final || n >= TRIES) throw e;
      onWait(e);
      await io.sleep(Math.min(1000 * n, 8000));
    }
  }
}
const final = (msg) => Object.assign(new Error(msg), { final: true });

async function openRow(io, id, onWait) {
  const row = await retry(io, () => io.row(id), onWait);
  if (!row || row.status === "cancelled") throw final("Abgebrochen");
  if (row.status === "failed") throw final(row.error || "Das Gerät konnte die Datei nicht verarbeiten");
  return row;
}

export async function uploadToDevice(io, { uid, deviceId, file, onStart, onProgress = () => {}, park = false }) {
  const args = { p_device: deviceId, p_name: file.name, p_size: file.size, p_fingerprint: `${file.lastModified}` }, chunk = io.chunk?.();
  const t = await retry(io, async () => {
    if (chunk) {
      try { return await io.rpc("nx_pc_upload_start", { ...args, p_chunk: chunk }); }
      catch (e) { if (e?.code !== "PGRST202") throw e; }   // SQL für kleine Stücke fehlt noch
    }
    return io.rpc("nx_pc_upload_start", args);
  });
  // Gerät aus: alles auf den Server legen, das Gerät holt es später ab
  let parked = !!t.parked;
  if (!parked && park && !t.sent) {
    try { await retry(io, () => io.rpc("nx_pc_park", { p_id: t.id })); parked = true; }
    catch (e) {
      if (e?.code !== "PGRST202") { await io.rpc("nx_pc_cancel", { p_id: t.id }).catch(() => {}); throw e; }   // z. B. Server voll
    }
  }
  onStart?.({ ...t, parked });
  const size = t.chunk_size, dir = parked ? "park" : "pc";
  let next = t.sent, removed = 0;
  const offline = () => onProgress({ offline: true, fraction: removed / t.chunks });
  for (;;) {
    const row = await openRow(io, t.id, offline);
    if (parked) {
      if (row.status === "done") return row.result;
      if (next >= t.chunks) return { parked: true };   // die Stücke bleiben, bis das Gerät die Datei geprüft gespeichert hat
    } else if (row.got > removed) {
      const done = [];
      for (; removed < row.got; removed++) done.push(partPath(uid, t.id, removed));
      await io.remove(done).catch(() => {});
    }
    onProgress({ sent: next, got: row.got, chunks: t.chunks, parked, fraction: (parked ? next : row.got) / t.chunks, done: row.status === "done" });
    if (row.status === "done") return row.result;
    if (next < t.chunks && (parked || next - row.got < WINDOW_UP)) {
      const blob = file.slice(next * size, (next + 1) * size), path = partPath(uid, t.id, next, dir);
      const sha = await sha256Hex(blob);
      await retry(io, async () => {
        await io.remove([path]).catch(() => {});   // Rest eines früheren Versuchs
        await io.put(path, blob);
        await io.rpc("nx_pc_part", { p_id: t.id, p_idx: next, p_url: await io.sign(path), p_sha: sha });
      }, offline);
      next++;
    } else await io.sleep(size < 4 * 1048576 ? 500 : 1500);
  }
}

export async function downloadFromDevice(io, { uid, deviceId, path, onStart, onProgress = () => {} }) {
  const t = await retry(io, () => io.rpc("nx_pc_download_start", { p_device: deviceId, p_path: path }));
  onStart?.(t);
  const parts = [];
  let offered = 0, stuck = Date.now();
  while (parts.length < t.chunks) {
    const row = await openRow(io, t.id);
    while (offered < t.chunks && offered - row.got < WINDOW_DOWN) {
      const p = partPath(uid, t.id, offered), idx = offered;
      await retry(io, async () => {
        await io.remove([p]).catch(() => {});
        await io.rpc("nx_pc_part", { p_id: t.id, p_idx: idx, p_url: await io.signUpload(p) });
      });
      offered++;
    }
    if (parts.length < row.got) {
      const i = parts.length, p = partPath(uid, t.id, i);
      const blob = await retry(io, () => io.get(p));
      if (await sha256Hex(blob) !== row.parts?.[i]?.sha) throw final("Prüfsumme stimmt nicht – bitte erneut versuchen");
      parts.push(blob);
      await io.remove([p]).catch(() => {});
      stuck = Date.now();
      onProgress({ got: parts.length, chunks: t.chunks, fraction: parts.length / t.chunks });
    } else {
      if (Date.now() - stuck > 90_000) throw final("Das Gerät antwortet nicht mehr – ist es noch an?");
      await io.sleep(1000);
    }
  }
  return new Blob(parts);
}
