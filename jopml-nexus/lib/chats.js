// Gespräche des Chats: Liste je Konto, im Browser gespeichert (store = local aus api.js). Jedes Gespräch hat seinen eigenen Verlauf.
// Frühere Verläufe („chat:<uid>“ und die aus dem Menüpunkt „Creator Suite“) werden als Gespräche übernommen.
const indexKey = (uid) => `chats:${uid}`;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function chatTitle(history) {
  const first = (history || []).find((m) => m.role === "user")?.text?.replace(/\s+/g, " ").trim();
  return first ? first.slice(0, 48) : "Neues Gespräch";
}

export function listChats(uid, store) {
  const list = store.get(indexKey(uid), []);
  let changed = false;
  for (const key of [`chat:${uid}`, `suite:${uid}`]) {
    if (list.some((c) => c.key === key) || !store.get(key, []).length) continue;
    list.push({ id: newId(), key, at: 0 }); changed = true;
  }
  if (changed) store.set(indexKey(uid), list);
  return [...list].sort((a, b) => b.at - a.at).map((c) => ({ ...c, title: chatTitle(store.get(c.key, [])) }));
}

/** Neues Gespräch; ein schon leeres wird wiederverwendet. */
export function newChat(uid, store, now = Date.now()) {
  const empty = listChats(uid, store).find((c) => !store.get(c.key, []).length);
  if (empty) { touchChat(uid, empty.key, store, now); return empty; }
  const id = newId(), entry = { id, key: `chat:${uid}:c:${id}`, at: now };
  store.set(indexKey(uid), [...store.get(indexKey(uid), []), entry]);
  return entry;
}

/** Gewünschtes Gespräch, sonst das zuletzt benutzte, sonst ein neues. */
export function currentChat(uid, wanted, store) {
  const list = listChats(uid, store);
  return list.find((c) => c.id === wanted) || list[0] || newChat(uid, store);
}

export function touchChat(uid, key, store, now = Date.now()) {
  store.set(indexKey(uid), store.get(indexKey(uid), []).map((c) => (c.key === key ? { ...c, at: now } : c)));
}

export function removeChat(uid, id, store) {
  const list = store.get(indexKey(uid), []), gone = list.find((c) => c.id === id);
  if (!gone) return;
  store.set(gone.key, []);
  store.set(indexKey(uid), list.filter((c) => c.id !== id));
}

/** Abgleich mit dem Konto. api: list() → [{id, at, deleted}], get(id) → {data, at}, put(id, title, data, at, deleted). Der neuere Stand gewinnt. */
export async function syncChats(uid, store, api) {
  const remote = new Map((await api.list()).map((r) => [r.id, r]));
  let pulled = 0;
  for (const r of remote.values()) {
    const list = store.get(indexKey(uid), []), mine = list.find((c) => c.id === r.id);
    if (r.deleted) { if (mine && mine.at <= r.at) removeChat(uid, r.id, store); continue; }
    if (mine && mine.at >= r.at) continue;
    const full = await api.get(r.id);
    const key = mine?.key || `chat:${uid}:c:${r.id}`;
    store.set(key, full.data);
    store.set(indexKey(uid), [...store.get(indexKey(uid), []).filter((c) => c.id !== r.id), { id: r.id, key, at: r.at }]);
    pulled += 1;
  }
  for (const c of store.get(indexKey(uid), [])) {
    const data = store.get(c.key, []), r = remote.get(c.id);
    if (data.length && (!r || c.at > r.at)) await api.put(c.id, chatTitle(data), data, c.at, false).catch(() => {});
  }
  return pulled;
}
