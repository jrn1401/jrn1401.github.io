// „Eventbetrieb“: Line-up, Schichten, Getränke, Tickets und Pflichten in einer Karte mit Reitern (für cc_ und nx_-Events).
import { sb, q, rpc } from "./api.js";
import { h, icon, fmtEUR, fmtNum, toast, toastErr, formModal, confirmDialog, errMsg } from "./ui.js";
import { ARTIST_STATUS, DRINK_STATUS, fixEnd, lineup, syncLineup, shifts, drinks } from "./evops-logic.js";
import { FIELDS, duties, normalize, asTasks, DISCLAIMER } from "./eventduties.js";
import { ticketsPanel } from "./tickets.js";

let readyP = null;
export const eventPlusReady = () => (readyP ||= rpc("nx_event_plus").then(() => true, (e) => { if (/nx_event_plus|schema cache|does not exist/i.test(e.message)) return false; readyP = null; throw e; }));
const needSql = () => h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "Noch nicht freigeschaltet: Dafür muss das Datenbank-Update „event-plus“ einmal ausgeführt werden.");

const time = (d) => (d ? new Date(d).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : "");
const day = (d) => new Date(d).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });
const when = (i) => (i.at ? `${day(i.at)} ${time(i.at)}${i.ends_at ? `–${time(i.ends_at)}` : ""}` : "Zeit offen");
const toLocal = (d) => (d ? new Date(new Date(d).getTime() - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
const iso = (v) => (v ? new Date(v).toISOString() : null);
const money = (v) => (v === "" || v === undefined || v === null ? null : Number(String(v).replace(",", ".")));
const note = (cls, text) => h("div.banner", { class: cls, style: { margin: "0 0 8px" } }, icon("info"), h("div", text));

/**
 * @param o { kind: "cc"|"nx", ev: {id,name,date,status,capacity}, items(), calc(), saveCalc(calc), reload(), shiftForm(item?), details }
 */
export function opsCard(o) {
  const table = o.kind === "cc" ? "cc_event_items" : "nx_event_items";
  const tabKey = `nx:evops:${o.ev.id}`;
  let tab = "lineup"; try { tab = sessionStorage.getItem(tabKey) || tab; } catch { /* */ }
  const body = h("div.card-body.stack");
  const tabs = h("div.tabs", { style: { margin: "0 16px" }, role: "tablist" });
  const TABS = [["lineup", "Line-up"], ["shifts", "Schichten"], ["drinks", "Getränke"], ["tickets", "Tickets"], ["duties", "Pflichten"]];

  const write = async (p) => { try { await q(p); await o.reload(); } catch (e) { toastErr(e); } };
  const insert = (row) => sb.from(table).insert({ ...row, event_id: o.ev.id });
  const remove = async (i) => { if (await confirmDialog("Eintrag löschen?", `„${i.title}“ wird entfernt.`, { ok: "Löschen" })) await write(sb.from(table).delete().eq("id", i.id)); };
  // Status, Betrag und Knöpfe bleiben auf dem Handy zusammen in einer Zeile
  const tail = (...kids) => h("div.row", { style: { gap: "8px", marginLeft: "auto", flex: "none" } }, ...kids);
  const iconBtn = (ic, label, fn) => h("button.icon-btn", { type: "button", "aria-label": label, title: label, onclick: fn }, icon(ic));

  // ---------- Line-up
  function artistForm(it) {
    const base = o.ev.date ? toLocal(o.ev.date) : "";
    formModal(it ? "Künstler bearbeiten" : "Künstler hinzufügen", [
      { name: "title", label: "Name", value: it?.title, required: true, max: 200 },
      { name: "at", label: "Spielt ab", type: "datetime-local", half: true, value: it ? toLocal(it.at) : base },
      { name: "ends_at", label: "bis", type: "datetime-local", half: true, value: it ? toLocal(it.ends_at) : "" },
      { name: "amount", label: "Gage (€)", type: "number", step: "0.01", min: 0, half: true, value: it?.amount ?? "" },
      { name: "status", label: "Status", type: "select", half: true, value: it?.status || "angefragt", options: Object.entries(ARTIST_STATUS).map(([k, v]) => [k, v[0]]) },
      { name: "contact", label: "Kontakt", value: it?.contact, max: 200, placeholder: "Telefon, E-Mail oder Instagram" },
      { name: "paid", label: "Gage schon bezahlt", type: "checkbox", value: !!it?.paid },
      { name: "note", label: "Notiz (z. B. Bühne, Technik)", value: it?.note, max: 2000 },
    ], async (v) => {
      const at = iso(v.at);
      const row = { kind: "artist", title: v.title, at, ends_at: fixEnd(at, iso(v.ends_at)), amount: money(v.amount), status: v.status, contact: v.contact || null, paid: !!v.paid, note: v.note || "" };
      await q(it ? sb.from(table).update(row).eq("id", it.id) : insert(row));
      await o.reload();
    }, { submit: it ? "Speichern" : "Hinzufügen" });
  }
  function lineupTab() {
    const L = lineup(o.items());
    return [
      L.clashes.map(([a, b]) => note("warn", `Überschneidung: ${a.title} (${when(a)}) und ${b.title} (${when(b)}).`)),
      L.acts.length ? h("div.list", L.acts.map((i) => h("div.list-item",
        h("div.li-main", h("div.li-title", { style: i.status === "abgesagt" ? { textDecoration: "line-through", color: "var(--text-3)" } : null }, i.title),
          h("div.li-sub", [when(i), i.contact, i.note].filter(Boolean).join(" · "))),
        tail(h("span.badge", { class: (ARTIST_STATUS[i.status] || ARTIST_STATUS.angefragt)[1] }, (ARTIST_STATUS[i.status] || ARTIST_STATUS.angefragt)[0]),
        i.amount != null ? h("span.nowrap", { title: i.paid ? "bezahlt" : "noch offen" }, fmtEUR(i.amount), i.paid ? " ✓" : "") : null,
        iconBtn("edit", `${i.title} bearbeiten`, () => artistForm(i)), iconBtn("trash", `${i.title} löschen`, () => remove(i)))))) : h("p.faint", { style: { margin: 0 } }, "Noch niemand im Line-up."),
      h("div.row.between.wrap", { style: { gap: "8px" } }, h("button.btn.sm", { onclick: () => artistForm() }, icon("plus"), "Künstler"),
        L.live.length ? h("span.faint", { style: { fontSize: "13px" } }, `Gagen ${fmtEUR(L.fees)} (bestätigt ${fmtEUR(L.confirmed)}) · stehen in der Kalkulation unter „DJ / Künstler-Gagen“`) : null),
    ];
  }

  // ---------- Schichten
  function shiftsTab() {
    const S = shifts(o.items());
    const dbl = new Set(S.double.flat().map((i) => i.id));
    return [
      S.double.map(([a, b]) => note("bad", `Doppelt eingeteilt: ${a.assignee} bei „${a.title}“ (${when(a)}) und „${b.title}“ (${when(b)}).`)),
      S.gaps.map((g) => note("warn", `Lücke bei „${g.title}“: ${day(g.from)} ${time(g.from)}–${time(g.to)} ist niemand eingeteilt.`)),
      S.free.length ? note("warn", `${S.free.length} ${S.free.length === 1 ? "Schicht ist" : "Schichten sind"} noch frei.`) : null,
      S.list.length ? h("div.list", S.list.map((i) => h("div.list-item",
        h("div.li-main", h("div.li-title", i.title), h("div.li-sub", [when(i), i.note].filter(Boolean).join(" · "))),
        tail(h("span.badge", { class: !i.assignee ? "b-warn" : dbl.has(i.id) ? "b-bad" : "b-ok" }, i.assignee || "frei"),
        iconBtn("edit", `${i.title} bearbeiten`, () => o.shiftForm(i)), iconBtn("trash", `${i.title} löschen`, () => remove(i)))))) : h("p.faint", { style: { margin: 0 } }, "Noch keine Schichten. Der Titel ist die Aufgabe (z. B. Bar, Einlass), so findet Nexus Lücken."),
      h("div", h("button.btn.sm", { onclick: () => o.shiftForm() }, icon("plus"), "Schicht")),
    ];
  }

  // ---------- Getränke
  function drinkForm(row, ready) {
    formModal(row ? row.name : "Getränk hinzufügen", [
      { name: "name", label: "Getränk", value: row?.name, required: true, max: 80, placeholder: "z. B. Bier 0,5 l" },
      { name: "per", label: "Stück pro Gast (Schätzung)", type: "number", step: "0.1", min: 0, half: true, value: row?.per ?? 1 },
      { name: "pack", label: "Stück je Kiste/Gebinde", type: "number", min: 1, half: true, value: row?.pack ?? 24 },
      { name: "buy", label: "Einkauf € / Stück", type: "number", step: "0.01", min: 0, half: true, value: row?.buy ?? "" },
      { name: "sell", label: "Verkauf € / Stück", type: "number", step: "0.01", min: 0, half: true, value: row?.sell ?? "" },
      ...(ready ? [{ name: "supplier", label: "Lieferant", half: true, value: row?.supplier, max: 120 }, { name: "contact", label: "Kontakt Lieferant", half: true, value: row?.contact, max: 200 },
        { name: "status", label: "Bestellung", type: "select", value: row?.status || "offen", options: Object.entries(DRINK_STATUS).map(([k, v]) => [k, v[0]]) }] : []),
    ], async (v) => {
      const c = JSON.parse(JSON.stringify(o.calc() || {})); c.bar ||= [];
      const entry = { ...(row ? c.bar[row.index] : {}), name: v.name, per: money(v.per) || 0, pack: money(v.pack) || 1, buy: money(v.buy) || 0, sell: money(v.sell) || 0 };
      if (row) c.bar[row.index] = entry; else c.bar.push(entry);
      delete c.derived;
      await o.saveCalc(c);
      if (ready) {
        const order = { kind: "drink", title: v.name, assignee: v.supplier || null, contact: v.contact || null, status: v.status };
        if (row?.order) await q(sb.from(table).update(order).eq("id", row.order.id));
        else if (v.supplier || v.contact || v.status !== "offen") await q(insert(order));
      }
      await o.reload();
    }, { submit: row ? "Speichern" : "Hinzufügen" });
  }
  function drinksTab(ready) {
    const D = drinks(o.calc(), o.items());
    return [
      h("p.faint", { style: { margin: 0, fontSize: "13px" } }, `Schätzung für ${fmtNum(D.guests)} zahlende Gäste laut Kalkulation. Die Getränke sind dieselben wie in der Bar der Kalkulation.`),
      D.rows.length ? h("div.list", D.rows.map((r) => h("div.list-item",
        h("div.li-main", h("div.li-title", r.name), h("div.li-sub", [`≈ ${fmtNum(r.need)} Stück`, r.pack > 1 ? `${fmtNum(r.packs)} × ${r.pack}er` : null, r.supplier, r.contact].filter(Boolean).join(" · "))),
        tail(ready ? h("span.badge", { class: DRINK_STATUS[r.status]?.[1] }, DRINK_STATUS[r.status]?.[0] || r.status) : null,
        h("span.nowrap", { title: "Einkauf in ganzen Gebinden (geschätzt)" }, r.buy ? `≈ ${fmtEUR(r.cost)}` : "Preis fehlt"),
        iconBtn("edit", `${r.name} bearbeiten`, () => drinkForm(r, ready)),
        iconBtn("trash", `${r.name} löschen`, async () => {
          if (!(await confirmDialog("Getränk entfernen?", `„${r.name}“ verschwindet auch aus der Bar der Kalkulation.`, { ok: "Entfernen" }))) return;
          try { const c = JSON.parse(JSON.stringify(o.calc())); c.bar.splice(r.index, 1); await o.saveCalc(c); if (r.order) await q(sb.from(table).delete().eq("id", r.order.id)); await o.reload(); } catch (e) { toastErr(e); }
        }))))) : h("p.faint", { style: { margin: 0 } }, "Noch keine Getränke."),
      h("div.row.between.wrap", { style: { gap: "8px" } }, h("button.btn.sm", { onclick: () => drinkForm(null, ready) }, icon("plus"), "Getränk"),
        D.total ? h("span.faint", { style: { fontSize: "13px" } }, `Einkauf gesamt ≈ ${fmtEUR(D.total)} (ganze Gebinde)`) : null),
      ready ? null : needSql(),
    ];
  }

  // ---------- Pflichten
  function dutiesTab() {
    const c = o.calc(), d = o.details?.() || {};
    const flags = { date: o.ev.date ? String(o.ev.date).slice(0, 10) : "", guests: c?.guests || o.ev.capacity || "", music: true, alcohol: (c?.bar || []).length > 0, online: true,
      artists: lineup(o.items()).live.length > 0, minors: /1[46]/.test(String(d.age || "")) };
    const have = new Set(o.items().filter((i) => i.kind === "task").map((i) => i.title));
    const list = duties(flags);
    const missing = list.items.filter((i) => !have.has(`${o.ev.name}: ${i.title}`.slice(0, 200)));
    const next = missing.filter((i) => i.due).slice(0, 4);
    const choose = () => formModal("Was trifft auf das Event zu?", FIELDS.map(([k, label, type]) => ({ name: k, label, type: type === "bool" ? "checkbox" : type, value: normalize(flags)[k] ?? "", ...(type === "bool" ? {} : { half: true }) })), async (v) => {
      const rows = asTasks(duties(v), o.ev.name).filter((t) => !have.has(t.title.slice(0, 200)))
        .map((t) => ({ kind: "task", title: t.title.slice(0, 200), at: t.due, note: t.note.slice(0, 2000), event_id: o.ev.id }));
      if (!rows.length) return toast("Alle passenden Pflichten sind schon Aufgaben.", "info");
      await q(sb.from(table).insert(rows)); toast(`${rows.length} Aufgaben mit Fristen angelegt`); await o.reload();
    }, { submit: "Als Aufgaben übernehmen" });
    return [
      next.length ? h("div.list", next.map((i) => h("div.list-item", h("div.li-main", h("div.li-title", i.title), h("div.li-sub", i.where)),
        h("span.badge", { class: i.state === "ueberfaellig" ? "b-bad" : i.state === "bald" ? "b-warn" : "b-idle" }, i.state === "ueberfaellig" ? "Frist vorbei" : `bis ${day(i.due)}`)))) : h("p.faint", { style: { margin: 0 } }, o.ev.date ? "Keine offenen Fristen mehr." : "Mit einem Datum rechnet Nexus die Fristen aus."),
      h("div.row.between.wrap", { style: { gap: "8px" } }, h("button.btn.sm", { onclick: choose }, icon("check"), "Prüfen und als Aufgaben übernehmen"), h("a.btn.sm.ghost", { href: "#/pflichten" }, "Alle Pflichten")),
      h("p.faint", { style: { margin: 0, fontSize: "12px" } }, DISCLAIMER),
    ];
  }

  async function draw() {
    tabs.replaceChildren(...TABS.map(([k, label]) => h("button", { type: "button", role: "tab", "aria-selected": k === tab ? "true" : "false", class: k === tab ? "on" : "", onclick: () => { tab = k; try { sessionStorage.setItem(tabKey, k); } catch { /* */ } draw(); } }, label)));
    const mine = tab;
    try {
      const ready = await eventPlusReady();
      if (mine !== tab) return;
      const out = tab === "lineup" ? (ready ? lineupTab() : [needSql()]) : tab === "shifts" ? shiftsTab() : tab === "drinks" ? drinksTab(ready)
        : tab === "tickets" ? (ready ? [ticketsPanel({ kind: o.kind, ev: o.ev })] : [needSql()]) : dutiesTab();
      body.replaceChildren(...out.flat().filter(Boolean));
    } catch (e) { body.replaceChildren(h("div.banner.bad", errMsg(e))); }
  }
  draw();
  return h("section.card", { id: "sec-ops", style: { marginBottom: "16px" } }, h("div.card-head", h("h3.row", icon("users"), "Eventbetrieb")), tabs, body);
}

// Nach Änderungen am Line-up (auch von Helfern) die Gagen in der Kalkulation nachziehen.
export async function keepLineupInCalc(calc, items, save) {
  const next = syncLineup(calc, items);
  if (next) { try { await save(next); return next; } catch (e) { toastErr(e); } }
  return calc;
}
