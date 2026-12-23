// Line-up, Schichten und Getränke: reine Rechnung ohne Oberfläche (Tests: tests/evops.test.mjs).
import { num, r2, compute } from "./eventmath.js";

export const ARTIST_STATUS = { angefragt: ["Angefragt", "b-warn"], bestaetigt: ["Bestätigt", "b-ok"], abgesagt: ["Abgesagt", "b-bad"] };
export const DRINK_STATUS = { offen: ["Offen", "b-warn"], bestellt: ["Bestellt", "b-pri"], geliefert: ["Geliefert", "b-ok"] };

const span = (i) => { const a = Date.parse(i.at), b = Date.parse(i.ends_at); return Number.isFinite(a) && Number.isFinite(b) && b > a ? [a, b] : null; };
const overlap = (x, y) => x[0] < y[1] && y[0] < x[1];
const key = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");

// Ende vor Beginn heißt: nach Mitternacht (höchstens ein Tag weiter).
export function fixEnd(at, endsAt) {
  const a = Date.parse(at), b = Date.parse(endsAt);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b > a) return endsAt || null;
  return a - b < 864e5 ? new Date(b + 864e5).toISOString() : endsAt;
}

function pairs(list, sameGroup) {
  const out = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = span(list[i]), b = span(list[j]);
    if (a && b && sameGroup(list[i], list[j]) && overlap(a, b)) out.push([list[i], list[j]]);
  }
  return out;
}

export function lineup(items = []) {
  const acts = items.filter((i) => i.kind === "artist").sort((a, b) => String(a.at || "9").localeCompare(String(b.at || "9")));
  const live = acts.filter((i) => i.status !== "abgesagt");
  const fee = (l) => r2(l.reduce((s, i) => s + num(i.actual ?? i.amount), 0));
  return {
    acts, live,
    fees: fee(live), confirmed: fee(live.filter((i) => i.status === "bestaetigt")),
    open: live.filter((i) => i.status !== "bestaetigt").length,
    clashes: pairs(live, () => true),
  };
}

// Die Gagen aus dem Line-up stehen in der Kalkulation unter „DJ / Künstler-Gagen“. Rückgabe: neue Kalkulation oder null (nichts zu ändern).
const DJ = "DJ / Künstler-Gagen";
export function syncLineup(calc, items = []) {
  if (!calc) return null;
  const c = JSON.parse(JSON.stringify(calc));
  const old = c.costs?.dj;
  const L = lineup(items);
  const priced = L.live.filter((i) => num(i.actual ?? i.amount) > 0);
  if (priced.length) {
    c.costs ||= {};
    const before = old?.lineup ? old.before : old;
    c.costs.dj = { st: "cost", amount: L.fees, lineup: true, ...(before ? { before } : {}) };
    c.paid = { ...(c.paid || {}) };
    if (priced.every((i) => i.paid)) c.paid[DJ] = true; else delete c.paid[DJ];
    if (!Object.keys(c.paid).length) delete c.paid;
  } else if (old?.lineup) {
    if (old.before) c.costs.dj = old.before; else delete c.costs.dj;
    if (c.paid) delete c.paid[DJ];
  } else return null;
  return JSON.stringify(c) === JSON.stringify(calc) ? null : c;
}

export function shifts(items = []) {
  const list = items.filter((i) => i.kind === "shift").sort((a, b) => key(a.title).localeCompare(key(b.title)) || String(a.at || "9").localeCompare(String(b.at || "9")));
  const free = list.filter((i) => !key(i.assignee));
  const double = pairs(list, (a, b) => !!key(a.assignee) && key(a.assignee) === key(b.assignee));
  // Lücke: in derselben Aufgabe liegt zwischen zwei Schichten Zeit, in der niemand eingeteilt ist
  const gaps = [];
  const byTitle = new Map();
  for (const s of list) if (span(s)) { const k = key(s.title); byTitle.set(k, [...(byTitle.get(k) || []), s]); }
  for (const group of byTitle.values()) {
    let end = null;
    for (const s of group.sort((a, b) => Date.parse(a.at) - Date.parse(b.at))) {
      const [a, b] = span(s);
      if (end !== null && a > end) gaps.push({ title: s.title, from: new Date(end).toISOString(), to: s.at });
      end = end === null ? b : Math.max(end, b);
    }
  }
  const noTime = list.filter((i) => !span(i));
  return { list, free, double, gaps, noTime };
}

// Einkaufsliste aus der Bar der Kalkulation: Stück = Verbrauch pro Gast × Gäste (Schätzung), wie in compute().
export function drinks(calc, items = [], tickets = {}) {
  const c = calc || {};
  const bar = (c.bar || []).map((b, index) => ({ ...b, index }));
  const R = calc ? compute(c) : null;
  const perAll = bar.reduce((s, b) => s + num(b.per), 0);
  const freeDrinks = R ? R.cats.reduce((s, x) => s + x.used * num(x.t.drinks), 0) : 0;
  const orders = items.filter((i) => i.kind === "drink");
  const rows = bar.filter((b) => key(b.name)).map((b) => {
    const need = R ? Math.ceil(r2(num(b.per) * R.fac * R.barG + (perAll ? freeDrinks * num(b.per) / perAll : 0))) : 0;
    const pack = Math.max(1, Math.round(num(b.pack)) || 1);
    const packs = Math.ceil(need / pack);
    const order = orders.find((o) => key(o.title) === key(b.name)) || null;
    return { index: b.index, name: b.name, buy: num(b.buy), sell: num(b.sell), per: num(b.per), pack, need, packs, cost: r2(packs * pack * num(b.buy)), supplier: order?.assignee || "", contact: order?.contact || "", status: order?.status || "offen", order };
  });
  return { rows, guests: R ? R.barG : 0, total: r2(rows.reduce((s, x) => s + x.cost, 0)), tickets };
}
