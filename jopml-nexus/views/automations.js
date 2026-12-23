// #/automationen – „Wenn … / Nur wenn … / Dann …“ zum Zusammenklicken (Tabelle nx_automations, Durchlauf alle 5 Minuten).
// Aktionen wirken nur im eigenen Konto: benachrichtigen, Aufgabe, Vault-Notiz, freigegebenes Makro. Keine Webhooks.
import { sb, rpc } from "../lib/api.js";
import { h, icon, clear, toast, toastErr, modal, confirmDialog, empty, naNote, fmtDateTime } from "../lib/ui.js";
import { TRIGGERS, ACTIONS, BASIS_ACTIONS, WEEKDAYS, TEMPLATES, describeTrigger, sentence, problem, isItemTrigger } from "../lib/automations.js";

const missing = (e) => /nx_automations|nx_automation_preview|does not exist|schema cache|PGRST20[25]|42P01|42883/i.test(`${e?.message || ""} ${e?.code || ""}`);
const clone = (x) => JSON.parse(JSON.stringify(x));

export default async function automationsView() {
  const root = h("div");
  let rows = [], live = true, plus = true, macros = [];

  // Gibt es die erweiterte Datenbank schon? Sonst nur das, was die alte kann.
  async function probe() {
    try { await rpc("nx_automation_preview", { p_trigger: { type: "manual" }, p_condition: null, p_actions: [{ type: "notify", title: "x" }] }); plus = true; }
    catch (e) { if (!missing(e)) throw e; plus = false; }
  }
  async function loadMacros() {
    const { data } = await sb.from("nx_apps").select("id,name,capabilities,last_seen,poll_seconds");
    macros = (data || []).flatMap((a) => (a.capabilities?.commands || []).filter((c) => String(c.name).startsWith("makro."))
      .map((c) => ({ app_id: a.id, command: c.name, name: c.description || c.name.slice(6), app: a.name })));
  }
  async function load() {
    const { data, error } = await sb.from("nx_automations").select("*").order("created_at");
    if (error) { if (missing(error)) { live = false; rows = []; return; } throw error; }
    rows = data || [];
  }
  const reload = async () => { try { await load(); list(); } catch (e) { toastErr(e); } };

  // ---------- Liste ----------
  function toggle(r) {
    return h("label.switch", { title: r.enabled ? "Eingeschaltet" : "Ausgeschaltet" },
      h("input", { type: "checkbox", checked: r.enabled, "aria-label": `„${r.name}“ ein- oder ausschalten`, onchange: async (e) => {
        const { error } = await sb.from("nx_automations").update({ enabled: e.target.checked }).eq("id", r.id);
        if (error) toastErr(error);
        reload();
      } }), h("span"));
  }
  const bad = (s) => /nicht möglich|Tagesgrenze|gesperrt/i.test(s || "");
  const card = (r) => h("section.card.au-item", { class: r.enabled ? "" : "au-off", "data-auto": r.name },
    h("div.au-top", h("strong", r.name), toggle(r)),
    h("p.au-sentence", sentence(r)),
    h("div.au-state", { class: bad(r.last_status) ? "au-bad" : "" },
      r.last_run ? `Zuletzt ${fmtDateTime(r.last_run)}: ${r.last_status || ""}`
        : !r.enabled ? "Ausgeschaltet" : isItemTrigger(r.trigger?.type) ? "Wartet auf den ersten Treffer" : r.next_run ? `Nächster Lauf ${fmtDateTime(r.next_run)}` : "Noch nie gelaufen"),
    h("div.row.wrap.au-btns",
      h("button.btn.sm", { onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { const m = await rpc("nx_automation_run_now", { p_id: r.id }); toast(m, bad(m) ? "err" : "ok", 6000); } catch (er) { toastErr(er); } await reload(); } }, icon("play"), "Jetzt"),
      h("button.btn.sm", { onclick: () => editor(r) }, icon("edit"), "Ändern"),
      h("button.btn.sm", { onclick: () => history(r) }, icon("clock"), "Verlauf"),
      h("button.btn.sm.ghost", { "aria-label": `„${r.name}“ löschen`, onclick: async () => {
        if (!(await confirmDialog("Löschen?", `„${r.name}“ und ihr Verlauf werden gelöscht.`))) return;
        const { error } = await sb.from("nx_automations").delete().eq("id", r.id);
        if (error) toastErr(error);
        reload();
      } }, icon("trash"))));

  async function history(r) {
    const { data, error } = await sb.from("nx_automation_runs").select("id,at,status,message").eq("automation_id", r.id).order("at", { ascending: false }).limit(30);
    if (error) return toastErr(error);
    modal(`Verlauf · ${r.name}`, data.length
      ? h("div.list", data.map((x) => h("div.list-item", h("div.li-main",
        h("div.li-title", fmtDateTime(x.at), " ", h("span.badge", { class: x.status === "ok" ? "b-ok" : x.status === "fehler" ? "b-bad" : "b-idle" }, x.status === "ok" ? "erledigt" : x.status)),
        h("div.li-sub", x.message || "")))))
      : empty("clock", "Noch kein Lauf", "Der Verlauf zeigt die letzten 30 Tage."), { wide: true });
  }

  const templates = () => h("div.row.wrap.au-templates", TEMPLATES.filter((t) => plus || (basic(t.trigger.type) && !t.condition && t.actions.every((a) => BASIS_ACTIONS.includes(a.type))))
    .map((t) => h("button.btn.sm", { onclick: () => editor({ ...clone(t), id: null }) }, icon("plus"), t.name)));
  const basic = (type) => TRIGGERS.find((x) => x.type === type)?.basis;

  function list() {
    clear(root,
      h("div.page-head", h("div", h("h1", "Automatisierungen"), h("p", "Wenn etwas passiert, erledigt Nexus den Rest.")),
        h("div.actions", h("button.btn.primary", { onclick: () => (live ? editor(null) : toast("Noch nicht eingerichtet", "err")) }, icon("plus"), "Neu"))),
      live ? null : naNote("Automatisierungen sind noch nicht in der Datenbank eingerichtet."),
      live && !plus ? naNote("Aufgaben, Events, Vault, Bedingungen, Makros und Testlauf kommen mit dem nächsten Datenbank-Update.") : null,
      rows.length ? h("div.au-grid", rows.map(card)) : empty("zap", "Noch keine Automatisierung", "Tippe eine Vorlage an oder baue eine eigene."),
      live ? h("div.au-start", h("h3", "Vorlagen"), templates()) : null);
  }

  // ---------- Editor ----------
  function editor(row) {
    const d = row ? clone(row) : { name: "", trigger: { type: "daily", at: "08:00" }, condition: null, actions: [{ type: "notify", title: "" }], enabled: true };
    d.condition ||= null;
    const sum = h("p.au-summary", { "aria-live": "polite" });
    const out = h("div");
    const err = h("div.login-err.hidden", { role: "alert" });
    const summary = () => { sum.textContent = sentence(d); out.replaceChildren(); err.classList.add("hidden"); };
    const select = (label, value, options, set) => h("select.input", { "aria-label": label, onchange: (e) => set(e.target.value) },
      options.map(([v, t]) => h("option", { value: v, selected: String(value) === String(v) }, t)));
    const input = (label, value, set, props = {}) => h("input.input", { "aria-label": label, value: value ?? "", ...props, oninput: (e) => { set(e.target.value); summary(); } });
    const field = (label, el, hint) => h("div.field", h("label", label), el, hint ? h("div.hint", hint) : null);

    const whenBox = h("div.au-fields"), ifBox = h("div.au-fields"), thenBox = h("div.stack");
    const t = () => d.trigger;
    const time = (label = "Uhrzeit") => field(label, input(label, t().at || "08:00", (v) => { t().at = v; }, { type: "time" }));
    const number = (label, key, min, max, hint) => field(label, input(label, t()[key], (v) => { t()[key] = v === "" ? "" : Number(v); }, { type: "number", min, max, inputmode: "numeric" }), hint);

    function drawWhen() {
      const type = t().type;
      clear(whenBox,
        field("Wenn …", select("Wenn", type, TRIGGERS.filter((x) => plus || x.basis).map((x) => [x.type, x.label]), (v) => {
          d.trigger = { type: v, ...clone(TRIGGERS.find((x) => x.type === v).def) };
          if (d.condition?.type === "contains" && !isItemTrigger(v)) d.condition = null;
          drawWhen(); drawIf(); drawThen(); summary();
        })),
        type === "weekly" ? field("Wochentag", select("Wochentag", t().weekday, WEEKDAYS.map((w, i) => [i + 1, w]), (v) => { t().weekday = Number(v); summary(); })) : null,
        type === "monthly" ? number("Am wievielten?", "day", 1, 28) : null,
        type === "interval" ? number("Alle … Minuten", "minutes", 15, 99999, "Mindestens 15") : null,
        ["daily", "weekly", "monthly"].includes(type) ? time() : null,
        type === "task_due" || type === "event_near" ? [number("Tage vorher", "days", 0, type === "task_due" ? 30 : 60, "0 = am selben Tag"), time("Ab Uhrzeit")] : null,
        type === "vault_new" ? field("Nur mit Schlagwort (optional)", input("Schlagwort", t().tag, (v) => { if (v.trim()) t().tag = v.trim(); else delete t().tag; }, { maxlength: 40, placeholder: "z. B. idee" })) : null);
    }

    function drawIf() {
      const c = d.condition;
      const options = [["", "immer"], ["weekdays", "nur an bestimmten Tagen"], ...(isItemTrigger(t().type) ? [["contains", "nur wenn der Titel etwas enthält"]] : []), ["open_tasks", "nur wenn viel offen ist"]];
      clear(ifBox,
        field("Nur wenn … (optional)", select("Bedingung", c?.type || "", options, (v) => {
          d.condition = v === "weekdays" ? { type: v, days: [1, 2, 3, 4, 5] } : v === "contains" ? { type: v, text: "" } : v === "open_tasks" ? { type: v, min: 3 } : null;
          drawIf(); summary();
        })),
        c?.type === "weekdays" ? h("div.au-days", { role: "group", "aria-label": "Wochentage" }, WEEKDAYS.map((w, i) => h("button.btn.sm", { type: "button", class: c.days.includes(i + 1) ? "primary" : "", "aria-pressed": String(c.days.includes(i + 1)), onclick: () => {
          c.days = c.days.includes(i + 1) ? c.days.filter((x) => x !== i + 1) : [...c.days, i + 1].sort();
          drawIf(); summary();
        } }, w))) : null,
        c?.type === "contains" ? field("Wort im Titel", input("Wort im Titel", c.text, (v) => { c.text = v; }, { maxlength: 60 })) : null,
        c?.type === "open_tasks" ? field("Mindestens so viele offene Aufgaben", input("Offene Aufgaben", c.min, (v) => { c.min = v === "" ? "" : Number(v); }, { type: "number", min: 1, max: 999 })) : null);
    }

    function step(a, i) {
      const hint = isItemTrigger(t().type) ? "{titel} und {datum} werden durch den Treffer ersetzt." : null;
      const types = Object.entries(ACTIONS).filter(([k]) => plus || BASIS_ACTIONS.includes(k));
      const mkey = (m) => `${m.app_id}|${m.command}`;
      return h("div.au-step",
        h("div.au-step-head", h("span.au-num", i + 1),
          select(`Aktion ${i + 1}`, a.type, types, (v) => {
            d.actions[i] = v === "macro" ? { type: v, title: "" } : { type: v, title: a.type === "macro" ? "" : a.title, ...(a.body ? { body: a.body } : {}) };
            if (v === "macro" && macros.length) { const m = macros[0]; Object.assign(d.actions[i], { app_id: m.app_id, command: m.command, title: m.name.slice(0, 120) }); }
            drawThen(); summary();
          }),
          d.actions.length > 1 ? h("button.icon-btn", { type: "button", "aria-label": `Aktion ${i + 1} entfernen`, onclick: () => { d.actions.splice(i, 1); drawThen(); summary(); } }, icon("x")) : null),
        a.type === "macro"
          ? (macros.length ? field("Welches Makro?", select("Makro", mkey(a), macros.map((m) => [mkey(m), `${m.name} (${m.app})`]), (v) => {
            const m = macros.find((x) => mkey(x) === v);
            Object.assign(a, { app_id: m.app_id, command: m.command, title: m.name.slice(0, 120) }); summary();
          }), "Startet nur, wenn der Launcher am PC läuft.")
            : h("p.muted", "Noch kein Makro freigegeben. Im JOPML-Launcher unter „My macros“ mit Nexus verbinden und ein Makro freigeben. ", h("a", { href: "#/apps" }, "Zur App-Zentrale")))
          : [field("Titel", input(`Titel ${i + 1}`, a.title, (v) => { a.title = v; }, { maxlength: 120, placeholder: a.type === "task" ? "Was ist zu tun?" : a.type === "note" ? "Name der Notiz" : "Was soll ich dir sagen?" }), hint),
            field("Text (optional)", h("textarea.input", { rows: 2, maxlength: 1000, "aria-label": `Text ${i + 1}`, oninput: (e) => { if (e.target.value) a.body = e.target.value; else delete a.body; summary(); } }, a.body || "")),
            a.type === "task" ? field("Fällig in … Tagen (optional)", input(`Fällig ${i + 1}`, a.due_in_days, (v) => { if (v === "") delete a.due_in_days; else a.due_in_days = Number(v); }, { type: "number", min: 0, max: 999 })) : null]);
    }
    function drawThen() {
      clear(thenBox, d.actions.map(step),
        d.actions.length < 5 ? h("button.btn.sm.au-add", { type: "button", onclick: () => { d.actions.push({ type: "notify", title: "" }); drawThen(); summary(); } }, icon("plus"), "Danach noch etwas") : null);
    }

    const clean = () => ({ name: (d.name || "").trim() || describeTrigger(d.trigger).slice(0, 80), trigger: d.trigger, actions: d.actions, ...(plus ? { condition: d.condition } : {}) });
    const check = () => {
      const p = problem(d.trigger, d.actions, d.condition);
      err.textContent = p || ""; err.classList.toggle("hidden", !p);
      return !p;
    };

    async function test(btn) {
      if (!check()) return;
      btn.disabled = true;
      try {
        const r = await rpc("nx_automation_preview", { p_trigger: d.trigger, p_condition: d.condition, p_actions: d.actions, p_id: d.id || null });
        if (!r.ok) { err.textContent = r.problem; err.classList.remove("hidden"); return; }
        const item = isItemTrigger(d.trigger.type);
        const head = item ? (r.total ? `Treffer jetzt (${r.total}): ${r.items.join(", ")}` : "Gerade trifft nichts zu. So sähe es mit einem Beispiel aus:")
          : !r.met ? "Gerade ist die Bedingung nicht erfüllt – es würde nichts passieren. Sonst:" : r.next_run ? `Nächster Lauf ${fmtDateTime(r.next_run)}. Dann passiert:` : "Bei „Jetzt“ passiert:";
        clear(out, h("div.au-preview",
          h("strong", "Testlauf – nichts wurde verändert"), h("p", head),
          r.warn ? h("p.au-bad", r.warn) : null, r.hint ? h("p.muted", r.hint) : null,
          h("ol", r.steps.map((s) => h("li", h("span", `${ACTIONS[s.type]}: „${s.title}“`), s.body ? h("div.muted", s.body) : null, s.warn ? h("div.au-bad", s.warn) : null)))));
        out.scrollIntoView({ block: "nearest" });
      } catch (e) { toastErr(e); } finally { btn.disabled = false; }
    }
    async function save(btn) {
      if (!check()) return;
      btn.disabled = true;
      const obj = clean();
      const { error } = await (d.id ? sb.from("nx_automations").update(obj).eq("id", d.id) : sb.from("nx_automations").insert(obj));
      btn.disabled = false;
      if (error) { err.textContent = String(error.message).replace(/^automation_(invalid|limit): /, ""); err.classList.remove("hidden"); return; }
      toast("Gespeichert");
      reload();
    }

    drawWhen(); drawIf(); drawThen(); summary();
    clear(root,
      h("div.page-head", h("div", h("h1", d.id ? "Automatisierung ändern" : "Neue Automatisierung"))),
      h("div.au-editor",
        sum,
        h("section.card.card-pad", whenBox),
        plus ? h("section.card.card-pad", ifBox) : null,
        h("section.card.card-pad", h("div.au-label", "Dann …"), thenBox),
        field("Name (optional)", input("Name", d.name, (v) => { d.name = v; }, { maxlength: 80, placeholder: "z. B. Flyer-Erinnerung" })),
        err, out,
        h("div.au-bar",
          h("button.btn.ghost", { type: "button", onclick: list }, "Abbrechen"),
          plus ? h("button.btn", { type: "button", onclick: (e) => test(e.currentTarget) }, icon("play"), "Testlauf") : null,
          h("button.btn.primary", { type: "button", onclick: (e) => save(e.currentTarget) }, "Speichern"))));
    window.scrollTo(0, 0);
  }

  try {
    await load();
    if (live) await probe();
    if (plus) await loadMacros().catch(() => {});
    list();
  } catch (e) { clear(root, empty("alert", "Konnte nicht geladen werden", e.message)); }
  return root;
}
