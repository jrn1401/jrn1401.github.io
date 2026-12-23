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
