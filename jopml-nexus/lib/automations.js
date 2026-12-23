// Automatisierungen „Wenn … / Nur wenn … / Dann …“: Sätze, Vorprüfung und Vorlagen im Browser.
// Die verbindliche Prüfung macht die Datenbank (supabase/migrations/nx_automation_plus.sql) – Fehlertexte müssen passen.
export const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const LONG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

// basis: true = geht schon mit der alten Datenbank (vor nx_automation_plus.sql)
export const TRIGGERS = [
  { type: "daily", label: "jeden Tag", basis: true, def: { at: "08:00" } },
  { type: "weekly", label: "jede Woche", basis: true, def: { weekday: 1, at: "08:00" } },
  { type: "monthly", label: "jeden Monat", def: { day: 1, at: "08:00" } },
  { type: "interval", label: "regelmäßig alle paar Minuten", basis: true, def: { minutes: 60 } },
  { type: "task_due", label: "eine Aufgabe fällig wird", def: { days: 1, at: "08:00" } },
  { type: "event_near", label: "ein Event näher rückt", def: { days: 7, at: "08:00" } },
  { type: "vault_new", label: "etwas Neues im Vault landet", def: {} },
  { type: "manual", label: "ich auf „Jetzt“ tippe", basis: true, def: {} },
];
export const ACTIONS = { notify: "mich benachrichtigen", task: "eine Aufgabe anlegen", note: "eine Notiz in den Vault schreiben", macro: "ein Makro am PC starten" };
export const BASIS_ACTIONS = ["notify", "task"];
export const isItemTrigger = (type) => ["task_due", "event_near", "vault_new"].includes(type);

const atText = (t) => `um ${t.at || "08:00"} Uhr`;
const inDays = (n) => (Number(n) === 0 ? "am selben Tag" : Number(n) === 1 ? "1 Tag vorher" : `${n} Tage vorher`);

export function describeTrigger(t = {}) {
  if (t.type === "manual") return "nur von Hand";
  if (t.type === "interval") return `alle ${t.minutes} Minuten`;
  if (t.type === "daily") return `täglich ${atText(t)}`;
  if (t.type === "weekly") return `jeden ${WEEKDAYS[(Number(t.weekday) || 1) - 1]} ${atText(t)}`;
  if (t.type === "monthly") return `jeden Monat am ${t.day}. ${atText(t)}`;
  if (t.type === "task_due") return `wenn eine Aufgabe fällig ist (${inDays(t.days)}, ab ${t.at || "08:00"} Uhr)`;
  if (t.type === "event_near") return `wenn ein Event ansteht (${inDays(t.days)}, ab ${t.at || "08:00"} Uhr)`;
  if (t.type === "vault_new") return `wenn etwas Neues im Vault landet${t.tag ? ` mit #${String(t.tag).replace(/^#/, "")}` : ""}`;
  return "unbekannt";
}

export function describeCondition(c) {
  if (!c) return "";
  if (c.type === "weekdays") return `nur ${[...(c.days || [])].sort().map((d) => LONG[d - 1]).join(", ")}`;
  if (c.type === "contains") return `nur wenn der Titel „${c.text}“ enthält`;
  if (c.type === "open_tasks") return `nur wenn mindestens ${c.min} Aufgaben offen sind`;
  return "";
}

const actionText = (a) => {
  const t = `„${a.title || "…"}“`;
  if (a.type === "notify") return `benachrichtige mich: ${t}`;
  if (a.type === "task") return `lege die Aufgabe ${t} an`;
  if (a.type === "note") return `schreib die Vault-Notiz ${t}`;
  if (a.type === "macro") return `starte am PC das Makro ${t}`;
  return t;
};
/** Die ganze Regel als ein Satz. */
export function sentence(row) {
  const when = describeTrigger(row.trigger || {});
  const cond = describeCondition(row.condition);
  return `${when.charAt(0).toUpperCase()}${when.slice(1)}${cond ? `, ${cond}` : ""}: ${(row.actions || []).map(actionText).join(", dann ")}.`;
}

/** Gleiche Regeln wie nx_automation_problem – gibt Fehlertext oder null zurück. */
export function problem(trigger, actions, condition = null) {
  const t = trigger?.type;
  if (!TRIGGERS.some((x) => x.type === t)) return "Unbekannter Auslöser";
  const num = (v, lo, hi) => /^\d{1,5}$/.test(String(v ?? "")) && Number(v) >= lo && Number(v) <= hi;
  if (t === "interval" && !num(trigger.minutes, 0, 99999)) return "Intervall in Minuten fehlt";
  if (t === "interval" && Number(trigger.minutes) < 15) return "Kürzester Takt sind 15 Minuten";
  if (!["manual", "interval", "vault_new"].includes(t) && !/^([01]\d|2[0-3]):[0-5]\d$/.test(trigger.at || "08:00")) return "Uhrzeit ungültig (HH:MM)";
  if (t === "weekly" && !num(trigger.weekday, 1, 7)) return "Wochentag 1–7 fehlt";
  if (t === "monthly" && !num(trigger.day, 1, 28)) return "Tag im Monat: 1 bis 28";
  if (t === "task_due" && !num(trigger.days, 0, 30)) return "Tage vorher: 0 bis 30";
  if (t === "event_near" && !num(trigger.days, 0, 60)) return "Tage vorher: 0 bis 60";
  if (String(trigger.tag || "").length > 40) return "Schlagwort zu lang";
  if (!Array.isArray(actions) || actions.length < 1 || actions.length > 5) return "1 bis 5 Aktionen nötig";
  for (const a of actions) {
    if (!ACTIONS[a.type]) return "Nur Benachrichtigung, Aufgabe, Vault-Notiz oder Makro erlaubt";
    if (a.type === "macro" && (!a.app_id || !/^makro\./.test(a.command || ""))) return "Bitte ein freigegebenes Makro wählen";
    if (!a.title || a.title.length > 120) return "Jede Aktion braucht einen Titel (max. 120 Zeichen)";
    if ((a.body || "").length > 1000) return "Text zu lang (max. 1000 Zeichen)";
    if ("due_in_days" in a && !/^\d{1,3}$/.test(String(a.due_in_days))) return "Fälligkeit in Tagen ungültig";
  }
  if (condition) {
    if (condition.type === "weekdays" && !(condition.days?.length >= 1)) return "Mindestens einen Wochentag wählen";
    if (condition.type === "contains" && !isItemTrigger(t)) return "„Titel enthält“ geht nur bei Aufgabe, Event oder Vault-Eintrag";
    if (condition.type === "contains" && !String(condition.text || "").trim()) return "Wort für die Bedingung fehlt (max. 60 Zeichen)";
    if (condition.type === "open_tasks" && !num(condition.min, 1, 999)) return "Anzahl offener Aufgaben: 1 bis 999";
  }
  return null;
}

export const TEMPLATES = [
  { name: "Aufgabe wird fällig", trigger: { type: "task_due", days: 1, at: "08:00" }, actions: [{ type: "notify", title: "Morgen fällig: {titel}" }] },
  { name: "Event in einer Woche", trigger: { type: "event_near", days: 7, at: "09:00" }, actions: [{ type: "task", title: "Vorbereiten: {titel}", due_in_days: 2 }, { type: "notify", title: "{titel} ist am {datum}" }] },
  { name: "Neue Idee prüfen", trigger: { type: "vault_new" }, actions: [{ type: "task", title: "Idee prüfen: {titel}", due_in_days: 3 }] },
  { name: "Wochenplan am Montag", trigger: { type: "weekly", weekday: 1, at: "07:30" }, actions: [{ type: "task", title: "Woche planen", due_in_days: 0 }] },
  { name: "Lernen an Schultagen", trigger: { type: "daily", at: "16:00" }, condition: { type: "weekdays", days: [1, 2, 3, 4, 5] }, actions: [{ type: "notify", title: "Zeit zum Lernen", body: "30 Minuten für die nächste Klausur." }] },
];
