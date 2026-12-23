// Event-Rechnung ohne Oberfläche: Kosten, Tickets (auch live aus Eventfrog), Bar, Garderobe, Break-even, Szenarien, Ticket-Tempo.
// Keine Imports – läuft im Browser und in Node (Tests: tests/eventmath.test.mjs).
// Kosten-Katalog: staff = Personen × Stunden × €/h · loc = kann im Location-Preis enthalten sein
export const COSTS = [
  ["security", "Security", "staff", true, "Faustregel: ab 100 Gästen mind. 2, je weitere 100 Gäste +1"],
  ["einlass", "Einlass / Kasse", "staff", true, ""], ["bar", "Bar-Personal", "staff", true, ""], ["garderobe", "Garderoben-Personal", "staff", true, ""],
  ["dj", "DJ / Künstler-Gagen", "fixed", false, ""], ["ton", "Ton / PA", "fixed", true, ""], ["licht", "Licht / DMX / Nebel", "fixed", true, ""],
  ["gema", "GEMA", "fixed", false, "Musik öffentlich → GEMA anmelden; Kosten je nach Raumgröße/Eintritt"], ["versicherung", "Veranstalter-Haftpflicht", "fixed", true, ""],
  ["getraenke", "Getränke-Einkauf (wenn nicht über Bar unten)", "fixed", false, "Leer lassen, wenn du die Bar unten einträgst"], ["deko", "Deko / Bühne", "fixed", false, ""],
  ["werbung", "Werbung / Ads", "fixed", false, ""], ["druck", "Druck (Flyer, Bänder, Plakate)", "fixed", false, ""], ["reinigung", "Reinigung / Müll", "fixed", true, ""],
  ["sani", "Sanitätsdienst", "fixed", true, "Bei größeren Events oft Auflage"], ["genehmigung", "Genehmigung / Gestattung", "fixed", false, ""], ["toiletten", "Toiletten / Mobil-WC", "fixed", true, ""],
  ["strom", "Strom / Aggregat", "fixed", true, ""], ["transport", "Transport / Miete Material", "fixed", false, ""], ["sonstiges", "Sonstiges / Puffer", "fixed", false, "Empfehlung: 5–10 % Puffer"],
];
export const emptyCalc = (a = {}) => ({
  guests: Number(a.guests) || Number(a.capacity) || 100,
  location: { net: 0, vat: 19, note: "" },
  costs: {}, tickets: [{ name: "Ticket", qty: Number(a.capacity || a.guests) || 100, price: Number(a.ticket_price) || 0 }], free: 0, feeBuyer: true, feePct: 0,
  door: { qty: 0, price: 0 }, bar: [], wardrobe: { price: 2, rate: 60 }, change: 0, buffer: 0,
  ...(Number(a.capacity) ? { cap: Number(a.capacity) } : {}),
});
export const num = (v) => (Number.isFinite(+v) ? +v : 0);
export const r2 = (x) => Math.round(x * 100) / 100;

// Ticket-Kategorie mit Preisstufen: phases [{until:"YYYY-MM-DD", price, qty?}] – danach gilt „price“ (Endpreis)
export function catRevenue(t, mode = "avg") {
  const ph = (t.phases || []).filter((p) => num(p.price) > 0 && (p.until || p.qty));
  if (num(t.priceEnd) > 0 && !ph.length) { const a = num(t.price), b = num(t.priceEnd); return num(t.qty) * (mode === "start" ? a : mode === "end" ? b : (a + b) / 2); }
  if (mode === "start" && ph.length) return num(t.qty) * num(ph[0].price);
  if (mode === "end") return num(t.qty) * num(t.price || ph.at(-1)?.price);
  if (!ph.length) return num(t.qty) * num(t.price);
  let left = num(t.qty), rev = 0;
  const withQty = ph.filter((p) => num(p.qty) > 0);
  if (withQty.length) { for (const p of withQty) { const q = Math.min(left, num(p.qty)); rev += q * num(p.price); left -= q; } return rev + left * num(t.price || ph.at(-1).price); }
  const prices = [...ph.map((p) => num(p.price)), num(t.price) || ph.at(-1).price];
  return num(t.qty) * prices.reduce((a, b) => a + b, 0) / prices.length;
}
export function currentPrice(t, today = new Date().toISOString().slice(0, 10)) {
  const p = (t.phases || []).filter((x) => x.until && num(x.price) > 0).sort((a, b) => a.until.localeCompare(b.until)).find((x) => x.until >= today);
  return p ? num(p.price) : num(t.price);
}
// Live-Kalkulation: echte Verkäufe je Kategorie (Eventfrog) + Rest zum aktuellen Preis.
// Aktueller Preis = höherer Wert aus „Preis jetzt“ und Preis des zuletzt verkauften Tickets › sonst Preisstufe nach Datum › Startpreis.
const normName = (x) => String(x || "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9äöüß]+/g, " ").trim();
export function withLive(calc, tickets) {
  const tiers = Array.isArray(tickets?.tiers) ? tickets.tiers : [];
  if (!calc || !calc.live || !tiers.length) return calc;
  return { ...calc, _live: tiers, _liveAt: tickets.as_of || tickets.updated_at || null, _liveCap: num(tickets.shop_capacity) || null };
}
export function liveTier(t, i, tiers) {
  const n = normName(t.name);
  return tiers.find((x) => x.name === t.name) || tiers.find((x) => normName(x.name) === n) || tiers.find((x) => n && (normName(x.name).startsWith(n) || n.startsWith(normName(x.name)))) || null;
}
// der höhere Wert aus „Preis jetzt“ (von Hand) und letztem echten Verkaufspreis – so veraltet ein eingetragener Preis nicht, wenn Eventfrog weiter erhöht
const maxPrice = (t) => Math.max(num(t.price), num(t.priceEnd), num(t.priceNow), ...(t.phases || []).map((p) => num(p.price)));
export function nowPrice(t, tier) {
  let lp = num(tier?.last_price); const mx = maxPrice(t);
  if (mx && lp > mx * 1.05) { const k = Math.round(lp / mx); lp = k > 1 && Math.abs(lp / k - mx) < 0.06 * mx ? lp / k : mx; }   // Sammelbestellung → durch Anzahl teilen
  return Math.max(num(t.priceNow), lp) || currentPrice(t);
}
// Rest-Tickets verteilen: "order" = Kategorien der Reihe nach · "mix" = anteilig nach offenem Kontingent (realistischer, wenn alle gleichzeitig verkauft werden)
function allocate(open, left, mode) {
  const out = open.map(() => 0); let rest = Math.max(0, Math.floor(left));
  if (mode !== "mix") { open.forEach((o, i) => { const q = Math.min(rest, o); out[i] = q; rest -= q; }); return out; }
  const tot = open.reduce((a, b) => a + b, 0); if (!tot) return out;
  const take = Math.min(rest, tot), raw = open.map((o) => (o / tot) * take);
  raw.forEach((r, i) => { out[i] = Math.min(open[i], Math.floor(r)); });
  let missing = take - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; missing > 0 && k < order.length * 2; k++) { const i = order[k % order.length][1]; if (out[i] < open[i]) { out[i]++; missing--; } }
  return out;
}
// Von Hand eingetragene Verkäufe je Kategorie (Feld „schon verkauft“) wie Live-Verkäufe behandeln, wenn kein Shop verbunden ist.
export function manualLive(c) {
  if (c._live?.length || !(c.tickets || []).some((t) => num(t.sold) > 0)) return c;
  // jede Kategorie braucht einen eigenen Namen, sonst würden Verkäufe doppelt zugeordnet
  const seen = new Set();
  const tickets = c.tickets.map((t, i) => { let name = String(t.name || "").trim() || `Ticket ${i + 1}`; while (seen.has(name)) name += " "  + "·"; seen.add(name); return { ...t, name, qty: Math.max(num(t.qty), num(t.sold)) }; });
  return { ...c, tickets, _manual: true, _live: tickets.map((t) => ({ name: t.name, sold: num(t.sold), revenue: num(t.sold) * num(t.price || t.priceNow) })) };
}
export function compute(c0, mode = "avg") {
  const c = manualLive({ ...emptyCalc(), ...(c0 || {}) });
  // Stufen: now = nur bereits verkauft · min = vorsichtig · avg = erwartet · max = optimistisch
  const lvl = mode === "min" ? "min" : mode === "max" ? "max" : mode === "now" ? "now" : "avg";
  const pMode = mode === "min" ? "start" : mode === "max" ? "end" : mode === "now" ? "start" : mode;
  // Bar & Garderobe: bei barRange:false in allen Szenarien gleich pro Gast (nur die Gästezahl ändert sich)
  const fac = c.barRange === false ? 1 : lvl === "min" ? 0.75 : lvl === "max" ? 1.25 : 1;
  const capLim = num(c.cap);
  const Gexp = Math.max(0, num(c.guests));
  const capAll = (c.tickets || []).reduce((s, t) => s + num(t.qty), 0) + num(c.door?.qty);
  let G = lvl === "min" ? (num(c.guestsMin) || Math.round(Gexp * 0.7)) : lvl === "max" ? (num(c.guestsMax) || Math.round(Gexp * 1.2)) : Gexp;
  if (lvl === "max" && capAll) G = Math.min(G, Math.max(capAll, Gexp));
  if (capLim) G = Math.min(G, capLim);                  // nie mehr Gäste, als die Location erlaubt
  const live = Array.isArray(c._live) && c._live.length ? c._live : null;
  const liveSold = live ? (c.tickets || []).reduce((s, t, i) => s + num(liveTier(t, i, live)?.sold), 0) : 0;
  if (lvl === "now" && live) G = liveSold;
  G = Math.max(0, G, liveSold);   // nie weniger Gäste als schon Tickets verkauft
  const locGross = num(c.location?.net) * (1 + num(c.location?.vat) / 100);
  const lines = [];
  if (locGross) lines.push(["Location (brutto)", locGross]);
  for (const [id, label, kind] of COSTS) {
    const x = c.costs?.[id]; if (!x || x.st !== "cost") continue;
    const v = kind === "staff" ? num(x.persons) * num(x.hours) * num(x.rate) + num(x.amount) : num(x.amount);
    if (v) lines.push([label, v]);
  }
  for (const x of c.extra || []) if (num(x.amount)) lines.push([x.name || "Extra", num(x.amount)]);
  const fixed = lines.reduce((s, l) => s + l[1], 0);
  const buffer = fixed * num(c.buffer) / 100;
  const tixAll = (c.tickets || []).filter((t) => num(t.qty));
  const catSum = tixAll.reduce((s, t) => s + num(t.qty), 0);
  const quota = num(c.quota);                            // Gesamtkontingent im Ticket-Shop (begrenzt alle Kategorien zusammen)
  const avail = quota ? Math.min(catSum, quota) : catSum;
  const presale = Math.min(avail, Math.max(0, G - num(c.door?.qty)));
  const fill = c.fill === "mix" ? "mix" : "order";
  let cats;
  if (live) {
    // verkauft ist fest; der Rest bis zur Gästezahl wird verteilt (Reihenfolge oder anteilig) und zum aktuellen Preis (min) bis Endpreis (max) gerechnet
    const tiers = tixAll.map((t, i) => liveTier(t, i, live));
    const sold = tiers.map((x) => num(x?.sold));
    const rem = allocate(tixAll.map((t, i) => Math.max(0, num(t.qty) - sold[i])), Math.max(0, presale - liveSold), fill);
    cats = tixAll.map((t, i) => {
      const tier = tiers[i], soldRev = num(tier?.revenue);
      const pNow = nowPrice(t, tier), pEnd = Math.max(pNow, num(t.priceEnd) || num(t.price));
      const p = pMode === "start" ? pNow : pMode === "end" ? pEnd : (pNow + pEnd) / 2;
      const used = sold[i] + rem[i], rev = soldRev + rem[i] * p;
      return { name: t.name || "Ticket", qty: num(t.qty), used, rev, avg: used ? rev / used : 0, t, live: true, sold: sold[i], soldRev, rem: rem[i], pNow, pEnd, pRem: p, lastAt: tier?.last_at || null };
    });
  } else {
    const use = allocate(tixAll.map((t) => num(t.qty)), presale, fill);
    cats = tixAll.map((t, i) => { const used = use[i]; const rev = catRevenue({ ...t, qty: used }, pMode); return { name: t.name || "Ticket", qty: num(t.qty), used, rev, avg: used ? rev / used : 0, t }; });
  }
  const tixQty = cats.reduce((s, x) => s + x.used, 0);
  const tixGross = cats.reduce((s, x) => s + x.rev, 0);
  // Ticket-Gebühren nur, wenn du sie trägst: % vom Umsatz + fester Betrag pro Ticket, ggf. zzgl. MwSt
  const feeAmt = c.feeBuyer ? 0 : (tixGross * num(c.feePct) / 100 + tixQty * num(c.feeFixed)) * (1 + num(c.feeVat) / 100);
  const fee = tixGross ? feeAmt / tixGross : 0;
  const tixRev = tixGross - feeAmt;
  // Freikarten: im Plan zahlen sie nicht; live ist der echte Umsatz schon ohne sie
  const paid = live ? tixQty : Math.max(0, tixQty - num(c.free));
  const tixIncome = live ? tixRev : tixRev * (paid / (tixQty || 1));
  const avgPrice = tixQty ? tixIncome / tixQty : 0;
  // Abendkasse gibt es erst am Abend: „Stand jetzt“ rechnet sie nicht mit
  const doorRev = lvl === "now" ? 0 : num(c.door?.qty) * num(c.door?.price);
  // Freigetränke (z. B. VIP): diese Gäste kaufen nichts an der Bar, ihre Getränke kosten den Einkaufspreis
  const perSell = (c.bar || []).reduce((s, b) => s + num(b.sell) * num(b.per), 0);
  const perBuy = (c.bar || []).reduce((s, b) => s + num(b.buy) * num(b.per), 0);
  const perDrinks = (c.bar || []).reduce((s, b) => s + num(b.per), 0);
  const avgBuy = perDrinks ? perBuy / perDrinks : 0;
  const freeG = cats.reduce((s, x) => s + (num(x.t.drinks) > 0 ? x.used : 0), 0);
  const freeDrinkCost = cats.reduce((s, x) => s + x.used * num(x.t.drinks), 0) * avgBuy;
  const barG = Math.max(0, G - freeG);
  const barRev = perSell * fac * barG;
  const barBuy = perBuy * fac * barG + freeDrinkCost;
  const wRate = Math.min(100, num(c.wardrobe?.rate) * fac);
  const wItems = c.wardrobe?.mode === "person" ? 1 : (num(c.wardrobe?.items) || 1);
  const ward = num(c.wardrobe?.price) * G * wRate / 100 * wItems;
  const perGuestExtra = G ? (barRev - barBuy + ward) / G : 0;
  const costs = fixed + buffer + barBuy;
  const income = tixIncome + doorRev + barRev + ward;
  // Aufschlüsselung der Einnahmen: „est“ = geschätzt (nicht echtes Geld), z. B. Garderobe = Preis × Gäste × Anteil
  const incomeParts = [["Tickets (nach Gebühr)", r2(tixIncome), false], ["Abendkasse", r2(doorRev), false], ["Bar (Verkauf)", r2(barRev), true], ["Garderobe (geschätzt: Preis × Gäste × Anteil)", r2(ward), true]].filter((x) => x[1]);
  const totalFixed = fixed + buffer;
  const beAll = avgPrice + perGuestExtra > 0 ? Math.ceil(totalFixed / (avgPrice + perGuestExtra)) : null;
  const beTickets = avgPrice > 0 ? Math.ceil(totalFixed / avgPrice) : null;
  const result = income - costs;
  const scen = [0.5, 0.75, 1].map((p) => { const g = Math.round(G * p); return [p, g, r2(g * avgPrice + g * perGuestExtra - totalFixed)]; });
  // Hinweise, die man sofort sehen muss
  const warn = [];
  if (capLim && quota > capLim) warn.push(`Das Gesamtkontingent im Ticket-Shop (${quota}) ist größer als die erlaubten ${capLim} Personen. Im Shop auf ${capLim} senken.`);
  else if (capLim && !quota && catSum > capLim) warn.push(`Die Ticket-Kategorien ergeben zusammen ${catSum} Tickets, erlaubt sind ${capLim} Personen. Im Formular „Gesamtkontingent im Shop“ eintragen (oder im Shop begrenzen).`);
  if (capLim && num(c._liveCap) > capLim) warn.push(`Im Ticket-Shop ist das Gesamtkontingent ${c._liveCap} – mehr als die ${capLim} erlaubten Personen. Sofort auf ${capLim} senken.`);
  if (capLim && liveSold > capLim) warn.push(`Schon ${liveSold} Tickets verkauft – mehr als ${capLim} erlaubte Personen!`);
  if ((c.costs?.getraenke?.st === "cost") && (c.bar || []).length) warn.push("Getränke-Einkauf steht bei den Kosten UND die Bar ist ausgefüllt – der Einkauf wird doppelt gezählt.");
  const feeFrac = tixGross ? feeAmt / tixGross : (c.feeBuyer ? 0 : num(c.feePct) / 100);
  const barPer = (perSell - perBuy) * fac, wardPer = num(c.wardrobe?.price) * Math.min(100, num(c.wardrobe?.rate) * fac) / 100 * wItems;
  const perCat = cats.map((x) => {
    const p = x.live ? x.pNow : num(x.t.price) || num(x.t.priceEnd);
    const ticket = p * (1 - feeFrac) - (c.feeBuyer ? 0 : num(c.feeFixed) * (1 + num(c.feeVat) / 100));
    const extra = num(x.t.drinks) > 0 ? -num(x.t.drinks) * avgBuy + wardPer : barPer + wardPer;
    return { name: x.name, open: Math.max(0, x.qty - (x.live ? x.sold : 0)), price: r2(p), fee: r2(p - ticket), drinks: num(x.t.drinks), bar: r2(num(x.t.drinks) > 0 ? -num(x.t.drinks) * avgBuy : barPer), ward: r2(wardPer), per: r2(ticket + extra) };
  });
  const out = { live: !!live, perCat, catSum, quota: quota || null, liveSold, G, Gexp, lvl, fac, wRate, wItems, lines, cats, avail, presale, tixGross: r2(tixGross), fee, feeAmt: r2(feeAmt), mode, fixed: r2(fixed), buffer: r2(buffer), locGross: r2(locGross), tixQty, paid, tixRev: r2(tixIncome), avgPrice: r2(avgPrice), doorRev: r2(doorRev), barRev: r2(barRev), barBuy: r2(barBuy), ward: r2(ward),
    freeG, freeDrinkCost: r2(freeDrinkCost), barG, cap: capLim || null, fill, warn, perGuestExtra: r2(perGuestExtra), costs: r2(costs), income: r2(income), incomeParts, result: r2(result), beAll, beTickets, scen, totalFixed: r2(totalFixed) };
  if (mode === "avg") {
    const X = { min: compute(c0, "min"), max: compute(c0, "max") };
    out.priceScen = [["Minimum", X.min], ["Durchschnitt", null], ["Maximum", X.max]].map(([l, Y]) => [l, Y ? Y.result : out.result, Y ? Y.beAll : out.beAll, Y ? Y.tixRev : out.tixRev, Y ? Y.G : G, Y ? Y.income : out.income, Y ? Y.costs : out.costs]);
    // Stand jetzt (nur bereits verkaufte Tickets) und wie viele Tickets noch bis zur schwarzen Null fehlen
    if (live) {
      const N = compute(c0, "now"); out.now = N;
      // N.result = verkaufte Tickets + Bar & Garderobe, die genau diese Gäste am Abend voraussichtlich bringen − Fixkosten
      // N.cash   = nur das echte Ticket-Geld (nach Gebühr) − Fixkosten: so viel ist heute wirklich gedeckt
      N.cash = r2(N.tixRev - N.totalFixed);
      const dG = G - N.G, marg = dG > 0 ? (out.result - N.result) / dG : (avgPrice + perGuestExtra);
      out.marginal = r2(marg);
      out.beMore = N.result >= 0 ? 0 : marg > 0 ? Math.ceil(-N.result / marg) : null;
      // Break-even-Punkt: schon erreicht → der echte Punkt (aus den verkauften Tickets), nicht die heutige Verkaufszahl
      out.beAt = out.beMore === null ? null : N.result >= 0 ? Math.min(N.G, N.beAll ?? N.G) : N.G + out.beMore;
      // Nur mit Ticket-Geld (ohne Bar/Garderobe): wie viele Tickets fehlen noch, bis die Fixkosten bezahlt sind
      const margT = dG > 0 ? (out.tixRev - N.tixRev) / dG : avgPrice;
      out.marginalTix = r2(margT);
      out.beTixMore = N.cash >= 0 ? 0 : margT > 0 ? Math.ceil(-N.cash / margT) : null;
      out.beTixAt = out.beTixMore === null ? null : N.cash >= 0 ? Math.min(N.G, N.beTickets ?? N.G) : N.G + out.beTixMore;
    }
  }
  // Eine Break-even-Zahl für alle Anzeigen: bei laufendem Verkauf der echte Punkt, sonst der gerechnete
  out.be = out.beAt ?? out.beAll; out.beTix = out.beTixAt ?? out.beTickets;
  if (out.priceScen && out.beAt != null) out.priceScen[1][2] = out.be;
  return out;
}

// ---------------------------------------------------------------- Ticket-Analyse
// tickets: { sold, revenue, capacity, tiers, daily:[{d,n}] } · snaps: [{at, sold}] (optional, für Uhrzeiten)
export function analyze({ tickets = {}, eventDate, capacity, breakEven, snaps = [] }) {
  const sold = num(tickets.sold), cap = num(capacity || tickets.capacity);
  let daily = Array.isArray(tickets.daily) ? tickets.daily.filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.d)) : [];
  if (!daily.length && snaps.length > 1) { const m = new Map(); for (let i = 1; i < snaps.length; i++) { const dd = new Date(snaps[i].at).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); m.set(dd, (m.get(dd) || 0) + Math.max(0, snaps[i].sold - snaps[i - 1].sold)); } daily = [...m].map(([d, n]) => ({ d, n })); }
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  const first = daily[0]?.d;
  const daysSince = first ? Math.max(1, Math.round((Date.parse(today) - Date.parse(first)) / 864e5) + 1) : null;
  const avgDay = daysSince ? sold / daysSince : null;
  const last7 = daily.filter((x) => Date.parse(x.d) > Date.parse(today) - 7 * 864e5).reduce((s, x) => s + x.n, 0);
  const rate7 = daily.length ? last7 / Math.min(7, daysSince || 7) : null;
  const daysLeft = eventDate ? Math.max(0, Math.ceil((new Date(eventDate) - Date.now()) / 864e5)) : null;
  const rate = rate7 ?? avgDay;
  const forecast = rate !== null && daysLeft !== null ? Math.round(sold + rate * daysLeft) : null;
  const needSell = cap && daysLeft ? Math.max(0, cap - sold) / Math.max(1, daysLeft) : null;
  const needBE = breakEven && daysLeft ? Math.max(0, breakEven - sold) / Math.max(1, daysLeft) : null;
  const soldOutIn = rate > 0 && cap ? Math.ceil(Math.max(0, cap - sold) / rate) : null;
  const wd = [0, 0, 0, 0, 0, 0, 0]; for (const x of daily) wd[(new Date(`${x.d}T12:00:00`).getDay() + 6) % 7] += x.n;
  const hours = Array(24).fill(0); let hasHours = false;
  for (let i = 1; i < snaps.length; i++) { const dlt = snaps[i].sold - snaps[i - 1].sold; if (dlt > 0) { hasHours = true; hours[+new Date(snaps[i].at).toLocaleString("de-DE", { hour: "2-digit", hour12: false, timeZone: "Europe/Berlin" })] += dlt; } }
  const best = daily.reduce((b, x) => (x.n > (b?.n || 0) ? x : b), null);
  return { sold, cap, daily, daysSince, avgDay, rate7, rate, daysLeft, forecast, needSell, needBE, soldOutIn, wd, hours, hasHours, best, revenue: num(tickets.revenue) };
}

// Neue Kalkulation (z. B. aus dem Projekt) mit der alten zusammenführen: leere/0-Werte überschreiben nie vorhandene Angaben
export function mergeCalc(oldC, newC) {
  if (!oldC) return newC;
  const empty = (v) => v === null || v === undefined || v === "" || v === 0 || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.values(v).some((x) => !empty(x)));
  const m = (a, b) => {
    if (Array.isArray(b)) return empty(b) ? a : b;
    if (b && typeof b === "object") { const out = { ...(a || {}) }; for (const k of Object.keys(b)) out[k] = m(a?.[k], b[k]); return out; }
    return empty(b) ? a : b;
  };
  return m(oldC, newC);
}

// ---------------------------------------------------------------- Ticketpreis-Empfehlung
// „gerade“ = volle Euro (z. B. 6 €) · „ungerade“ = auf ,79 (z. B. 5,79 €). Immer aufgerundet, nie unter dem nötigen Betrag.
export function roundPrice(x, style = "gerade") {
  if (!(x > 0)) return 0;
  if (style !== "ungerade") return Math.ceil(r2(x));
  let p = Math.floor(x) + 0.79;
  if (p < r2(x) - 0.001) p += 1;
  return r2(p);
}
// Preis, bei dem die Kosten gedeckt sind (plus Wunschgewinn), wenn „share“ % der erwarteten Gäste kommen.
// Bar und Garderobe je Gast zählen mit (Schätzung). Ergibt: nötiger Netto-Betrag je Ticket, Gebühr, gerundeter Preis.
export function recommendPrice(calc, { style = "gerade", share = 80, target = 0 } = {}) {
  const R = compute({ ...calc, live: false, _live: undefined, tickets: (calc.tickets || []).map((t) => ({ ...t, sold: 0 })) });
  const guests = Math.max(0, Math.round(R.Gexp * share / 100));
  const paid = Math.max(0, guests - num(calc.free));
  if (!paid) return null;
  const perGuest = R.perGuestExtra;
  const need = Math.max(0, (R.totalFixed + num(target) - guests * perGuest) / paid);
  const vat = 1 + num(calc.feeVat) / 100;
  const gross = calc.feeBuyer === false ? (need + num(calc.feeFixed) * vat) / Math.max(0.01, 1 - num(calc.feePct) / 100 * vat) : need;
  return { price: roundPrice(gross, style), need: r2(gross), fixed: r2(R.totalFixed), perGuest: r2(perGuest), guests, paid, share, target: num(target), style };
}
// Empfehlung auf alle Kategorien anwenden: vorhandene Preisverhältnisse bleiben (z. B. Early Bird bleibt günstiger).
export function applyRecommended(tickets, rec) {
  if (!rec || !rec.price) return tickets;
  const priced = tickets.filter((t) => num(t.price) > 0);
  const weight = priced.reduce((s, t) => s + (num(t.qty) || 1), 0);
  const avg = weight ? priced.reduce((s, t) => s + num(t.price) * (num(t.qty) || 1), 0) / weight : 0;
  return tickets.map((t) => {
    const f = avg && num(t.price) > 0 ? num(t.price) / avg : 1;
    return { ...t, price: roundPrice(rec.need * f, rec.style), priceEnd: "", phases: [] };
  });
}

// ---------------------------------------------------------------- KI trägt ins Formular ein
// Die KI liefert nur die Felder, die sie ändern will. Alles wird geprüft (Zahlen ≥ 0, bekannte Kostenarten); Rückgabe: neue Kalkulation + Liste der Änderungen.
export function applyAiPatch(calc, patch) {
  const c = JSON.parse(JSON.stringify(calc || emptyCalc())); const changes = [];
  const ok = (v) => v !== null && v !== "" && v !== undefined && Number.isFinite(+v) && +v >= 0;
  const set = (obj, key, val, label) => { if (!ok(val) || num(obj[key]) === +val) return; changes.push(`${label}: ${obj[key] ?? "–"} → ${+val}`); obj[key] = +val; };
  const p = patch || {};
  set(c, "guests", p.guests, "Erwartete Gäste");
  set(c, "cap", p.cap, "Max. Personen");
  set(c, "buffer", p.buffer, "Puffer %");
  c.location ||= { net: 0, vat: 19 };
  set(c.location, "net", p.location_net, "Location netto €");
  set(c.location, "vat", p.location_vat, "MwSt %");
  c.costs ||= {};
  for (const [id, v] of Object.entries(p.costs || {})) {
    const def = COSTS.find((x) => x[0] === id);
    if (!def || !ok(v)) continue;
    const old = c.costs[id]?.st === "cost" ? num(c.costs[id].amount) : null;
    if (old === +v) continue;
    c.costs[id] = { ...(c.costs[id] || {}), st: "cost", amount: +v };
    changes.push(`${def[1]}: ${old ?? "–"} → ${+v} €`);
  }
  c.extra ||= [];
  for (const x of p.extra || []) {
    const name = String(x?.name || "").slice(0, 80).trim();
    if (!name || !ok(x.amount)) continue;
    const old = c.extra.find((e) => e.name === name);
    if (old) { if (num(old.amount) === +x.amount) continue; changes.push(`${name}: ${old.amount} → ${+x.amount} €`); old.amount = +x.amount; }
    else { c.extra.push({ name, amount: +x.amount }); changes.push(`${name}: neu ${+x.amount} €`); }
  }
  c.tickets ||= [];
  for (const x of p.tickets || []) {
    const name = String(x?.name || "").slice(0, 80).trim();
    if (!name) continue;
    let t = c.tickets.find((y) => String(y.name).toLowerCase() === name.toLowerCase());
    if (!t) { t = { name, qty: "", price: "", priceEnd: "", phases: [] }; c.tickets.push(t); changes.push(`Neue Kategorie „${name}“`); }
    for (const [k, l] of [["qty", "Anzahl"], ["price", "Preis"], ["priceEnd", "Endpreis"], ["sold", "schon verkauft"]]) set(t, k, x[k], `${name} – ${l}`);
  }
  c.wardrobe ||= { price: 2, rate: 60 };
  set(c.wardrobe, "price", p.wardrobe_price, "Garderobe €");
  set(c.wardrobe, "rate", p.wardrobe_rate, "Garderobe % Nutzung");
  return { calc: c, changes };
}

// ---------------------------------------------------------------- Eine Zahl, eine Quelle
// Jede Anzeige (Überblick, Kalkulation, Eventliste, Projekt, Freigabe, Handy, KI) nimmt ihre Beträge von hier.
// ist = bisher wirklich passiert · heute = bisher eingenommen minus Kosten · prognose = geschätzt bis zum Event.
export const isTicketItem = (i) => String(i?.title || i?.name || "").startsWith("Ticketverkauf (echt");   // vom Abruf angelegt, steckt schon in den Ticketzahlen
const itemCost = (i) => (i.kind === "cost" || (i.kind === "artist" && i.status !== "abgesagt" && i.amount != null) || (i.kind === "tech" && i.amount != null) || (i.kind === "location" && i.status === "gebucht" && i.amount != null)) && num(i.actual ?? i.amount);
export function summary({ calc = null, tickets = {}, items = [], ticketPrice = 0 } = {}) {
  const t = tickets || {};
  const R = calc ? compute(withLive(calc, t)) : null;
  const own = !!calc && !calc.derived;   // echte Kalkulation – sonst zählen die einzelnen Kosten-Einträge
  const list = items || [];
  const lines = own
    ? [...R.lines, ...(R.buffer ? [["Puffer", R.buffer]] : [])].map(([label, amount]) => ({ label, amount: r2(amount), paid: !!calc.paid?.[label] }))
    : list.filter(itemCost).map((i) => ({ label: i.title || "Kosten", amount: r2(num(i.actual ?? i.amount)), paid: !!i.paid }));
  if (!own && !lines.length && R) lines.push(...R.lines.map(([label, amount]) => ({ label, amount: r2(amount), paid: false })));
  const costs = r2(lines.reduce((s, l) => s + l.amount, 0));
  const paid = r2(lines.filter((l) => l.paid).reduce((s, l) => s + l.amount, 0));
  const N = R ? R.now || compute(withLive(calc, t), "now") : null;
  const sold = t.sold != null ? num(t.sold) : R ? (R.liveSold || 0) : 0;
  const revenue = r2(t.revenue != null ? num(t.revenue) : R?.now ? R.now.tixGross : sold * num(ticketPrice));
  const rate = !calc || calc.feeBuyer !== false ? 0 : N?.tixGross ? N.feeAmt / N.tixGross : num(calc.feePct) / 100 * (1 + num(calc.feeVat) / 100);
  const fee = r2(revenue * rate), payout = r2(revenue - fee);
  const other = r2(list.filter((i) => i.kind === "income" && !isTicketItem(i)).reduce((s, i) => s + num(i.actual), 0));
  const result = r2(payout + other - costs);
  // geschätzte Bar/Garderobe genau der Gäste, die schon ein Ticket haben
  const extras = R ? r2(R.now ? R.now.result - R.now.cash : sold * R.perGuestExtra) : 0;
  return {
    ist: { sold, revenue, fee, payout, other, income: r2(payout + other), costs, paid, open: r2(costs - paid), lines },
    heute: { result, extras, withExtras: r2(result + extras) },
    prognose: R ? { guests: R.G, income: R.income, tickets: R.tixRev, bar: R.barRev, ward: R.ward, costs: R.costs, result: R.result,
      min: R.priceScen?.[0]?.[1] ?? null, max: R.priceScen?.[2]?.[1] ?? null, beAll: R.beAll, beAt: R.beAt ?? null } : null,
  };
}
export function summaryText(S) {
  const e = (v) => `${v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: true })} €`;
  const i = S.ist, p = S.prognose;
  return [`BISHER (echt): ${i.sold} Tickets, Umsatz ${e(i.revenue)}, Auszahlung nach Gebühren ${e(i.payout)}${i.other ? `, sonstige Einnahmen ${e(i.other)}` : ""}, Kosten ${e(i.costs)} (bezahlt ${e(i.paid)}, noch offen ${e(i.open)}), Ergebnis bisher ${e(S.heute.result)}`,
    p ? `PROGNOSE (geschätzt, ${p.guests} Gäste): Einnahmen ${e(p.income)}, Kosten ${e(p.costs)}, Ergebnis ${e(p.result)}${p.beAll ? `, Break-even ${p.beAt ?? p.beAll} Gäste` : ""}` : ""].filter(Boolean).join("\n");
}
