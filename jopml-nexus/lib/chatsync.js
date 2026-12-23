// Verbindung des Gesprächs-Abgleichs zur Datenbank. Ohne nx_chats.sql oder offline bleibt alles im Browser.
import { sb, q, rpc, local } from "./api.js";
import { syncChats, chatTitle } from "./chats.js";
import { scrub } from "./chat.js";

export const syncOn = () => local.get("chat:sync", true);
// Nie Schlüssel und keine Rückgängig-Funktionen hochladen
const clean = (data) => data.map(({ note, ...m }) => ({ ...m, text: scrub(m.text || "") }));
const api = {
  list: () => q(sb.from("nx_chats").select("id,at,deleted").order("at", { ascending: false }).limit(1000)),
  get: async (id) => (await q(sb.from("nx_chats").select("data,at").eq("id", id).limit(1)))[0],
  put: (id, title, data, at, deleted) => rpc("nx_chat_save", { p_id: id, p_title: title, p_data: clean(data), p_at: at, p_deleted: deleted }),
};

export const pullChats = (uid) => (syncOn() ? syncChats(uid, local, api).catch(() => 0) : Promise.resolve(0));
export function pushChat(uid, key) {
  if (!syncOn()) return;
  const c = local.get(`chats:${uid}`, []).find((x) => x.key === key), data = local.get(key, []);
  if (c && data.length) api.put(c.id, chatTitle(data), data, c.at, false).catch(() => {});
}
export function dropChat(id) { if (syncOn()) api.put(id, "", [], Date.now(), true).catch(() => {}); }
