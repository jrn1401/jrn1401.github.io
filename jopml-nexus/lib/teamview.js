// Geteiltes Original (#/s/<schlüssel>): Event, Projekt oder Vault-Bereich – für Gäste ohne Konto und Team-Mitglieder.
// Alles, was hier zu sehen oder zu ändern ist, prüft der Server (nx_team.sql). Die Seite zeigt nur, was er schickt.
import { rpc } from "./api.js";
import { h, icon, toast, fmtDateTime, fmtAgo, fmtEUR, formModal, confirmDialog, errMsg, md, patch, liveUpdate, copyText, empty } from "./ui.js";
import { summary } from "./eventmath.js";

export const EVENT_STATUS = { idea: "Idee", planning: "In Planung", confirmed: "Fest", done: "Vorbei", cancelled: "Abgesagt" };
export const SECTIONS = [
  ["aufgaben", "Aufgaben", "check", ["task", "post"], "task", "Neue Aufgabe"], ["ablauf", "Ablauf", "clock", ["schedule"], "schedule", "Neuer Punkt"],
  ["schichten", "Schichten", "clock", ["shift"], "shift", "Neue Schicht"], ["gaeste", "Gästeliste", "users", ["guest"], "guest", "Name"],
  ["technik", "Technik", "zap", ["tech"], "tech", "Material"], ["locations", "Locations", "pin", ["location"], "location", "Ort"],
  ["kosten", "Kosten", "wallet", ["cost"], "cost", "Wofür?"], ["einnahmen", "Einnahmen", "wallet", ["income"], "income", "Woher?"],
];
const RANK = { view: 1, add: 2, edit: 3 };
export const can = (rights, area, need = "view") => (RANK[rights?.[area]] || 0) >= RANK[need];

const ERR = {
  forbidden: "Dafür hast du hier kein Recht.", name_required: "Bitte zuerst deinen Namen eintragen.", busy: "Sehr viele Änderungen gerade – bitte kurz warten.",
  too_long: "Der Text ist zu lang.", bad_number: "Bitte eine Zahl eingeben, z. B. 12,50.", bad_url: "Bitte eine Adresse mit https:// eingeben.",
  empty: "Bitte etwas eingeben.", gone_row: "Das wurde inzwischen entfernt.", gone: "Das wurde gelöscht.", full: "Hier passt nichts mehr rein.",
  secret: "Das sieht nach einem Passwort oder Schlüssel aus – so etwas wird nicht geteilt.", exists: "Eine Notiz mit diesem Titel gibt es schon.",
  conflict: "Jemand hat die Notiz inzwischen geändert – bitte neu öffnen.", not_shared: "Dieser Zugang wurde beendet.",
};
export const teamError = (e) => { const m = errMsg(e); const k = Object.keys(ERR).find((x) => new RegExp(`\\b${x}\\b`).test(m)); return k ? ERR[k] : m; };

const toLocal = (d) => (d ? new Date(new Date(d).getTime() - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
const iso = (v) => (v ? new Date(v).toISOString() : "");

export function teamView(token, first, { onGone } = {}) {
  let data = first, busy = false;
  const drafts = new Map();
  const root = h("div", { dataset: { live: "root" } });
  let myName = ""; try { myName = localStorage.getItem("cc:team:name") || ""; } catch { /* privat */ }
  const guest = () => !data.me;

  const gone = (e) => { if (/not_shared|login_required|\bgone\b/.test(errMsg(e))) { onGone?.(); return true; } return false; };
  const update = (next) => { if (!next || next.same || next.conflict) return; data = next; draw(); };

  const askName = () => new Promise((done) => {
    if (!guest() || myName) return done(true);
    let ok = false;
    const m = formModal("Wie heißt du?", [{ name: "n", label: "Dein Name (sehen die anderen)", required: true, max: 40 }], async (v) => {
      myName = v.n.trim(); try { localStorage.setItem("cc:team:name", myName); } catch { /* privat */ } ok = true; draw();
    }, { submit: "Weiter" });
    const t = setInterval(() => { if (!m?.el?.isConnected) { clearInterval(t); done(ok); } }, 150);
  });

  // Eine Änderung senden. Bei Konflikt fragen, ob die eigene Eingabe gelten soll.
  async function act(action) {
    if (!(await askName())) return false;
    busy = true;
    try {
      let r = await rpc("nx_team_act", { p_token: token, p_action: action, p_name: myName });
      if (r.conflict) {
        const cur = r.current === undefined || r.current === null || r.current === "" ? "(leer)" : String(r.current).slice(0, 300);
        const yes = await confirmDialog("Inzwischen geändert", `${r.by || "Jemand"} hat das gerade geändert. Jetzt steht dort: ${cur}. Mit deiner Eingabe überschreiben?`, { ok: "Überschreiben", danger: false });
        if (!yes) { await load(); return false; }
        r = await rpc("nx_team_act", { p_token: token, p_action: { ...action, force: "true" }, p_name: myName });
        if (r.conflict) { toast("Der Eintrag hat sich verschoben – bitte nochmal.", "info"); await load(); return false; }
      }
      update(r);
      return true;
    } catch (e) { if (!gone(e)) toast(teamError(e), "err"); return false; } finally { busy = false; }
  }
  async function load() {
    try { update(await rpc("nx_team_peek", { p_token: token, p_sig: data.sig })); } catch (e) { gone(e); }
  }

  const addRow = (key, fields, submit) => {
    const inputs = fields.map(([name, props]) => {
      const k = `${key}:${name}`;
      const i = h("input.input", { ...props, style: { flex: name === "title" ? "2 1 160px" : "1 1 100px", minWidth: "0" }, oninput: (e) => drafts.set(k, e.target.value) });
      i.value = drafts.get(k) || "";
      return [name, i, k];
    });
    const go = async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(inputs.map(([n, i]) => [n, i.value.trim()]));
      if (!inputs[0][1].value.trim()) return inputs[0][1].focus();
      const saved = inputs.map(([, i, k]) => [k, i.value]);
      for (const [, i, k] of inputs) { drafts.delete(k); i.value = ""; }
      document.activeElement?.blur?.();
      if (!(await submit(v))) { for (const [k, val] of saved) drafts.set(k, val); draw(); }
    };
    return h("form.row.wrap", { style: { gap: "6px", marginTop: "10px" }, onsubmit: go }, inputs.map((x) => x[1]), h("button.btn", { type: "submit" }, icon("plus"), "Hinzufügen"));
  };

  // Mehrere Felder eines Dings ändern: nur Geändertes senden, jedes mit dem bisher gesehenen Wert
  const editForm = (title, target, obj, fields) => formModal(title, fields.map(([name, label, type, opts]) => ({
    name, label, type: type === "ts" ? "datetime-local" : type === "num" ? "text" : type, max: name === "description" ? 8000 : name === "note" ? 2000 : 300,
    value: type === "ts" ? toLocal(obj[name]) : obj[name] ?? "", ...(opts ? { options: opts } : {}),
  })), async (v) => {
    for (const [name, , type] of fields) {
      const old = obj[name] ?? "";
      const val = type === "ts" ? iso(v[name]) : type === "checkbox" ? !!v[name] : String(v[name] ?? "").trim();
      const same = type === "ts" ? toLocal(old) === v[name] : type === "checkbox" ? !!old === val : String(old) === val;
      if (same) continue;
      if (!(await act({ op: "set", target, id: obj.id, field: name, value: val, old }))) return;
    }
  });

  const itemCard = ([area, title, ic, kinds, addKind, hint]) => {
    if (!can(data.rights, area)) return null;
    const list = data.items.filter((i) => kinds.includes(i.kind));
    const money = area === "kosten" || area === "einnahmen";
    const amount = (i) => i.actual ?? i.amount;
    const editable = can(data.rights, area, "edit");
    const fields = [["title", area === "gaeste" ? "Name" : "Titel", "text"],
      ...(["aufgaben", "ablauf", "schichten", "technik"].includes(area) ? [["at", "Wann", "ts"]] : []), ...(area === "schichten" ? [["ends_at", "Ende", "ts"]] : []),
      ...(["aufgaben", "schichten", "technik"].includes(area) ? [["assignee", "Wer?", "text"]] : []),
      ...(money || (can(data.rights, "kosten", "edit") && ["technik", "locations"].includes(area)) ? [["amount", "Betrag geplant (€)", "num"], ["actual", "Tatsächlich (€)", "num"]] : []),
      ...(can(data.rights, "kontakte") && ["gaeste", "technik", "locations", "kosten"].includes(area) ? [["contact", "Kontakt", "text"]] : []),
      ...(area !== "gaeste" || can(data.rights, "kontakte") ? [["note", "Notiz", "text"]] : [])];
    return h("section.card", { id: `team-${area}` }, h("div.card-head", h("h3.row", icon(ic), title, list.length ? h("span.faint", { style: { fontWeight: 400 } }, ` ${list.length}`) : null)),
      h("div.card-body", list.length ? h("div.list", list.map((i) => h("div.list-item",
        ["aufgaben", "gaeste", "technik"].includes(area) ? h("input", { type: "checkbox", checked: i.done, "data-c": String(!!i.done), disabled: !can(data.rights, area, "add"), "aria-label": `${i.title} erledigt`,
          style: { width: "20px", height: "20px", accentColor: "var(--primary)" },
          onchange: async (e) => { const c = e.target; if (!(await act({ op: "set", target: "item", id: i.id, field: "done", value: c.checked }))) c.checked = !c.checked; } }) : null,
        h("div.li-main", h("div.li-title", { style: i.done ? { textDecoration: "line-through", color: "var(--text-3)" } : null }, i.title),
          h("div.li-sub", [i.at ? fmtDateTime(i.at) : null, i.ends_at ? `bis ${new Date(i.ends_at).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}` : null, i.assignee, i.contact, i.note].filter(Boolean).join(" · "))),
        amount(i) !== undefined && amount(i) !== null ? h("span.nowrap", fmtEUR(amount(i))) : null,
        editable ? h("button.icon-btn", { "aria-label": `${i.title} bearbeiten`, onclick: () => editForm("Bearbeiten", "item", i, fields) }, icon("edit")) : null)))
        : h("p.faint", { style: { margin: 0, fontSize: "13px" } }, "Noch nichts eingetragen."),
        can(data.rights, area, "add") ? addRow(area, [["title", { placeholder: hint, maxlength: 200, "aria-label": `${title}: ${hint}` }],
          ...(money ? [["amount", { placeholder: "€", inputmode: "decimal", maxlength: 12, "aria-label": `${title}: Betrag` }]] : []),
          ...(area === "schichten" || area === "aufgaben" ? [["assignee", { placeholder: "Wer?", maxlength: 120, "aria-label": `${title}: Wer` }]] : [])],
          (v) => act({ op: "add", itemKind: addKind, ...v })) : null));
  };

  const eventBody = () => {
    const e = data.event, infos = can(data.rights, "infos");
    let numbers = null;
    if (data.money) {
      const S = summary({ calc: data.money.calc, tickets: data.money.tickets || {}, items: data.items, ticketPrice: data.money.ticket_price });
      const tile = (k, v) => h("div.card.stat", h("div.k", k), h("div.v", v));
      numbers = h("div.grid.g-4", { style: { marginBottom: "16px" } }, tile("Tickets verkauft", String(S.ist.sold)), tile("Eingenommen", fmtEUR(S.ist.income)), tile("Kosten", fmtEUR(S.ist.costs)),
        S.prognose ? tile("Prognose Ergebnis", fmtEUR(S.prognose.result)) : tile("Ergebnis bisher", fmtEUR(S.heute.result)));
    }
    return [
      infos ? h("section.card.card-pad", { style: { marginBottom: "16px" } },
        h("div.row.between", h("div.li-sub", [e.event_date ? fmtDateTime(e.event_date) : "Datum offen", e.location, EVENT_STATUS[e.status]].filter(Boolean).join(" · ")),
          can(data.rights, "infos", "edit") ? h("button.btn.sm", { onclick: () => editForm("Event bearbeiten", "event", e,
            [["name", "Name", "text"], ["event_date", "Datum & Uhrzeit", "ts"], ["location", "Ort", "text"], ["status", "Stand", "select", Object.entries(EVENT_STATUS)], ["description", "Beschreibung", "textarea"]]) }, icon("edit"), "Ändern") : null),
        e.description ? h("div", { style: { marginTop: "8px" } }, md(e.description)) : null) : null,
      numbers,
      h("div.stack", { style: { gap: "16px" } }, SECTIONS.map(itemCard)),
    ];
  };

  const widgetCard = (w) => {
    const add = can(data.rights, "module", "add"), edit = can(data.rights, "module", "edit");
    const base = { op: "widget", m: w.m || "", i: w.i };
    const head = h("div.card-head", h("h3", w.title || { checklist: "Liste", table: "Tabelle", links: "Links", markdown: "Text", stats: "Zahlen", timeline: "Termine" }[w.type]),
      edit && w.type === "markdown" ? h("button.btn.sm.ghost", { onclick: () => formModal("Text ändern", [{ name: "t", label: "Text", type: "textarea", value: w.content, max: 20000, rows: 10, ai: false }],
        async (v) => { await act({ ...base, sub: "text", value: v.t, old: w.content }); }) }, icon("edit"), "Ändern") : null);
    let body;
    if (w.type === "checklist") body = [h("div.list", w.items.map((it, row) => h("label.list-item", { style: { cursor: add ? "pointer" : "default" } },
      h("input", { type: "checkbox", checked: !!it.done, "data-c": String(!!it.done), disabled: !add, style: { width: "20px", height: "20px", accentColor: "var(--primary)" },
        onchange: async (ev) => { const c = ev.target; if (!(await act({ ...base, sub: "check", row, text: it.text, value: c.checked }))) c.checked = !c.checked; } }),
      h("div.li-main", { style: it.done ? { textDecoration: "line-through", color: "var(--text-3)" } : null }, it.text)))),
      add ? addRow(`w${w.m}${w.i}`, [["title", { placeholder: "Neuer Eintrag", maxlength: 200, "aria-label": `${w.title || "Liste"}: neuer Eintrag` }]], (v) => act({ ...base, sub: "add", value: v.title })) : null];
    else if (w.type === "table") body = [h("div", { style: { overflowX: "auto" } }, h("table.table", h("thead", h("tr", w.columns.map((c) => h("th", String(c))))),
      h("tbody", w.rows.map((r, row) => h("tr", w.columns.map((c, col) => h("td", edit ? h("input.input", { value: r[col] ?? "", maxlength: 200, "aria-label": `${c}, Zeile ${row + 1}`, style: { minWidth: "90px" },
        onchange: async (ev) => { const el = ev.target; el.nxTyped = false; el.blur(); if (!(await act({ ...base, sub: "cell", row, col, value: el.value, old: r[col] ?? "" }))) el.value = r[col] ?? ""; } }) : String(r[col] ?? "")))))))),
      add ? addRow(`w${w.m}${w.i}`, w.columns.map((c, col) => [col ? `c${col}` : "title", { placeholder: String(c), maxlength: 200, "aria-label": `${c} (neue Zeile)` }]),
        (v) => act({ ...base, sub: "row", cells: w.columns.map((_, col) => v[col ? `c${col}` : "title"] || "") })) : null];
    else if (w.type === "links") body = [h("div.list", w.items.filter((l) => /^https?:\/\//.test(l.url || "")).map((l) => h("a.list-item", { href: l.url, target: "_blank", rel: "noopener noreferrer nofollow" }, h("div.li-icon", icon("link")), h("div.li-main", l.title || l.url)))),
      add ? addRow(`w${w.m}${w.i}`, [["title", { placeholder: "https://…", maxlength: 1000, "aria-label": "Neuer Link", inputmode: "url" }]], (v) => act({ ...base, sub: "add", url: v.title })) : null];
    else if (w.type === "markdown") body = md(String(w.content || ""));
    else body = h("div.list", (w.items || []).map((it) => h("div.list-item", h("div.li-main", it.title || it.label || it.name || ""), h("span.nowrap", String(it.value ?? it.date ?? "")))));
    return h("section.card", head, h("div.card-body", body));
  };

  const projectBody = () => {
    const p = data.project;
    const taskEdit = can(data.rights, "aufgaben", "edit");
    return [
      can(data.rights, "infos") ? h("section.card.card-pad", { style: { marginBottom: "16px" } },
        h("div.row.between", h("div.li-sub", [p.status, p.url].filter(Boolean).join(" · ")),
          can(data.rights, "infos", "edit") ? h("button.btn.sm", { onclick: () => editForm("Projekt bearbeiten", "project", p, [["name", "Name", "text"], ["description", "Beschreibung", "textarea"]]) }, icon("edit"), "Ändern") : null),
        p.description ? md(p.description) : null) : null,
      h("div.stack", { style: { gap: "16px" } },
        data.tasks ? h("section.card", h("div.card-head", h("h3.row", icon("check"), "Aufgaben")), h("div.card-body",
          h("div.list", data.tasks.map((t) => h("div.list-item",
            h("input", { type: "checkbox", checked: t.done, "data-c": String(!!t.done), disabled: !can(data.rights, "aufgaben", "add"), "aria-label": `${t.title} erledigt`, style: { width: "20px", height: "20px", accentColor: "var(--primary)" },
              onchange: async (e) => { const c = e.target; if (!(await act({ op: "set", target: "task", id: t.id, field: "done", value: c.checked }))) c.checked = !c.checked; } }),
            h("div.li-main", h("div.li-title", { style: t.done ? { textDecoration: "line-through", color: "var(--text-3)" } : null }, t.title), h("div.li-sub", [t.due ? fmtDateTime(t.due) : null, t.assignee, t.note].filter(Boolean).join(" · "))),
            taskEdit ? h("button.icon-btn", { "aria-label": `${t.title} bearbeiten`, onclick: () => editForm("Aufgabe bearbeiten", "task", t, [["title", "Titel", "text"], ["due", "Fällig", "ts"], ["assignee", "Wer?", "text"], ["note", "Notiz", "text"]]) }, icon("edit")) : null))),
          can(data.rights, "aufgaben", "add") ? addRow("tasks", [["title", { placeholder: "Neue Aufgabe", maxlength: 200, "aria-label": "Neue Aufgabe" }], ["assignee", { placeholder: "Wer?", maxlength: 120, "aria-label": "Wer?" }]], (v) => act({ op: "add", ...v })) : null)) : null,
        (data.widgets || []).map(widgetCard)),
    ];
  };

  const vaultBody = () => {
    const add = can(data.rights, "notizen", "add"), edit = can(data.rights, "notizen", "edit");
    const noteForm = (title, fields, send) => formModal(title, fields, async (v) => { await send(v); });
    return [
      add ? h("div.row", { style: { marginBottom: "12px" } }, h("button.btn.primary", { onclick: () => noteForm("Neue Notiz", [{ name: "title", label: "Titel", required: true, max: 200 }, { name: "text", label: "Text", type: "textarea", max: 8000, rows: 8, ai: false }],
        (v) => act({ op: "note", title: v.title, text: v.text })) }, icon("plus"), "Notiz eintragen")) : null,
      h("div.stack", { style: { gap: "12px" } }, data.notes.map((n) => h("section.card", h("div.card-head", h("h3", n.label), h("div.row", { style: { gap: "4px" } },
        add ? h("button.btn.sm.ghost", { onclick: () => noteForm(`Ergänzen: ${n.label}`, [{ name: "text", label: "Text", type: "textarea", required: true, max: 8000, rows: 6, ai: false }], (v) => act({ op: "note", sub: "append", id: n.id, text: v.text })) }, icon("plus"), "Ergänzen") : null,
        edit ? h("button.icon-btn", { "aria-label": `${n.label} ändern`, onclick: () => noteForm(`Ändern: ${n.label}`, [{ name: "text", label: "Text", type: "textarea", value: n.note || "", max: 8000, rows: 10, ai: false }], (v) => act({ op: "note", sub: "edit", id: n.id, text: v.text, version: n.version })) }, icon("edit")) : null)),
        n.note || n.path ? h("div.card-body", n.path ? h("div.li-sub", n.path.replace(/^ > /, "")) : null, n.note ? h("div", { style: { whiteSpace: "pre-wrap", fontSize: "14px" } }, n.note) : null) : null))),
    ];
  };

  function draw() {
    const name = data.event?.name || data.project?.name || data.area || "";
    const anyWrite = Object.values(data.rights || {}).some((v) => v !== "view");
    // Ein angetipptes Häkchen ist keine angefangene Eingabe: sonst bliebe seine Karte auf altem Stand stehen
    for (const x of root.querySelectorAll("input[type=checkbox]")) { x.nxTyped = false; if (x === document.activeElement) x.blur(); }
    patch(root,
      h("div.page-head", h("div", h("h1", name), h("p", [data.from ? `geteilt von ${data.from}` : null, anyWrite ? "Du arbeitest am selben Stand mit" : "Nur ansehen"].filter(Boolean).join(" · "))),
        h("div.actions", h("button.btn.sm", { onclick: () => { copyText(token); toast("Zugangsschlüssel kopiert"); } }, icon("copy"), "Schlüssel"))),
      guest() && anyWrite ? h("div.na-note", { style: { marginBottom: "16px" } }, icon("users"), h("div", myName ? `Du trägst als „${myName}“ ein. ` : "Du brauchst kein Konto. Beim ersten Eintrag fragen wir deinen Namen. ",
        myName ? h("button.btn.sm.ghost", { onclick: () => { myName = ""; try { localStorage.removeItem("cc:team:name"); } catch { /* privat */ } askName(); } }, "Ändern") : null)) : null,
      h("div.stack", { dataset: { live: "root" }, style: { gap: "0" } }, data.event ? eventBody() : data.project ? projectBody() : data.notes ? vaultBody() : empty("lock", "Nichts zu sehen", "")),
      data.log?.length ? h("details.card.card-pad", { style: { marginTop: "16px" } }, h("summary", "Zuletzt geändert"), h("div.list", data.log.map((l) => h("div.list-item", h("div.li-main", h("div.li-sub", `${l.who} · ${fmtAgo(l.at)}`), h("div", l.detail)))))) : null);
  }

  draw();
  liveUpdate(root, async () => { if (!busy && !document.querySelector(".overlay")) await load(); }, 8000);
  return root;
}
