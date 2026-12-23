// Besitzer-Seite zum gemeinsamen Arbeiten: einladen (Team mit Konto oder Link ohne Konto), Rechte, sperren,
// sehen wer was geändert hat und zurücknehmen. Alle Prüfungen macht der Server (nx_team.sql).
import { rpc } from "./api.js";
import { h, icon, toast, toastErr, copyText, fmtDate, fmtAgo, confirmDialog, modal, liveUpdate, errMsg } from "./ui.js";
import { linkUrl } from "./share.js";

export const TEAM_KINDS = ["event", "nx_event", "project", "nx_project"];
const LABEL = { infos: "Infos (Ort, Zeit, Text)", aufgaben: "Aufgaben", ablauf: "Ablauf", schichten: "Schichten", gaeste: "Gästeliste", technik: "Technik",
  locations: "Locations", kontakte: "Kontaktdaten", kosten: "Kosten", einnahmen: "Einnahmen", module: "Listen und Tabellen", notizen: "Notizen" };
const AREAS = {
  event: ["infos", "aufgaben", "ablauf", "schichten", "gaeste", "technik", "locations", "kontakte", "kosten", "einnahmen"],
  project: ["infos", "aufgaben", "module"], nx_project: ["infos", "module"], vault: ["notizen"],
};
AREAS.nx_event = AREAS.event;
const LEVEL = { "": "nicht sichtbar", view: "ansehen", add: "eintragen", edit: "bearbeiten" };
const PRESET = {
  guest: { infos: "view", aufgaben: "add", ablauf: "view", schichten: "add", gaeste: "add", module: "add" },
  team: { infos: "edit", aufgaben: "edit", ablauf: "edit", schichten: "edit", gaeste: "edit", technik: "edit", locations: "edit", module: "edit", notizen: "add" },
};
const ERR = { not_owner: "Das kann nur, wem es gehört.", no_rights: "Mindestens einen Bereich freigeben.", bad_area: "Bitte einen Bereich wählen – nie der ganze Vault.",
  vault_needs_account: "Den Vault gibt es nur mit Konto.", full: "Zu viele aktive Zugänge.", changed_since: "Das wurde danach nochmal geändert – bitte von Hand anpassen.",
  vault_history: "Frühere Fassungen stehen im Vault selbst.", bad_days: "Ablauf zwischen 1 und 365 Tagen." };
const fail = (e) => { const m = errMsg(e); const k = Object.keys(ERR).find((x) => m.includes(x)); toast(k ? ERR[k] : m, "err", 6000); };

let ready = null;
/** true, sobald nx_team.sql eingespielt ist. */
export function teamReady() {
  if (!ready) ready = rpc("nx_team_mine").then(() => true).catch((e) => { if (/nx_team_mine|schema cache|does not exist/i.test(errMsg(e))) return false; ready = null; return false; });
  return ready;
}

function rightsPicker(kind, value) {
  const selects = AREAS[kind].map((a) => {
    const levels = a === "kontakte" || a === "infos" && kind === "vault" ? ["", "view"] : Object.keys(LEVEL);
    const s = h("select.input", { "aria-label": LABEL[a], style: { width: "auto" } }, levels.map((v) => h("option", { value: v }, LEVEL[v])));
    s.value = value?.[a] || "";
    return [a, s];
  });
  const el = h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))", gap: "6px 16px" } },
    selects.map(([a, s]) => h("label.row.between", { style: { gap: "8px" } }, h("span", LABEL[a]), s)));
  return { el, get: () => Object.fromEntries(selects.filter(([, s]) => s.value).map(([a, s]) => [a, s.value])), set: (v) => selects.forEach(([a, s]) => { s.value = v[a] && [...s.options].some((o) => o.value === v[a]) ? v[a] : ""; }) };
}
const rightsText = (r) => Object.entries(r || {}).map(([a, l]) => `${LABEL[a]?.split(" (")[0] || a}: ${LEVEL[l]}`).join(", ");

/** Der ganze Teil „Gemeinsam arbeiten“ eines Elements. vault: { root } für einen Vault-Bereich. */
export function teamPanel(kind, itemId, { root = null } = {}) {
  const box = h("div.stack", { style: { gap: "16px" } });
  const list = h("div.stack", { style: { gap: "10px" } });
  const vault = kind === "vault";
  let guests = false;
  const picker = rightsPicker(kind, PRESET.team);
  const days = h("select.input", { "aria-label": "Gültig" }, [["1", "1 Tag"], ["7", "7 Tage"], ["30", "30 Tage"], ["90", "90 Tage"], ["365", "1 Jahr"]].map(([v, t]) => h("option", { value: v }, `gültig ${t}`)));
  days.value = "30";
  const mails = h("input.input", { type: "text", maxlength: 600, placeholder: "Nur für diese E-Mails (leer = jeder mit Link)", "aria-label": "E-Mails der Personen" });
  const ways = h("div.row.wrap", { role: "tablist", "aria-label": "Wer arbeitet mit?", style: { gap: "6px" } });
  const hint = h("p.muted", { style: { margin: 0 } });
  const drawWays = () => {
    ways.replaceChildren(...[[false, "Team (mit Konto)"], [true, "Ohne Konto"]].filter(([g]) => !vault || !g).map(([g, t]) =>
      h("button.chip", { type: "button", role: "tab", "aria-selected": String(g === guests), class: g === guests ? "on" : "", onclick: () => { guests = g; picker.set(g ? PRESET.guest : PRESET.team); drawWays(); } }, t)));
    mails.hidden = guests;
    hint.textContent = guests ? "Link öffnen, Namen eingeben, loslegen. Er kann weitergeschickt werden – darum sind Kosten, Einnahmen und Kontakte zunächst verborgen."
      : vault ? "Nur dieser Bereich. Die KIs der Eingeladenen sehen ihn in ihrem Stand und können dort eintragen." : "Eingeladene melden sich an und arbeiten am Original. Löschen, Teilen und Rechte bleiben bei dir.";
  };
  drawWays();

  const create = async (e) => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      const emails = mails.value.split(/[,;\s]+/).filter(Boolean);
      const r = await rpc("nx_team_share", { p_kind: kind, p_item: itemId, p_rights: picker.get(), p_guests: guests, p_days: Number(days.value), p_emails: guests || !emails.length ? null : emails, p_label: "", p_root: root });
      copyText(linkUrl(r.token)); toast("Link erstellt und kopiert");
      await draw();
    } catch (er) { fail(er); }
    btn.disabled = false;
  };

  const change = (title, value, shareKind, save) => {
    const p = rightsPicker(shareKind, value);
    const m = modal(title, p.el, { wide: true, foot: [h("button.btn.ghost", { onclick: () => m.close() }, "Abbrechen"),
      h("button.btn.primary", { onclick: async () => { try { await save(p.get()); m.close(); await draw(); } catch (er) { fail(er); } } }, "Speichern")] });
  };

  let guestShares = [];
  const shareRow = (s) => h("div.card.card-pad",
    h("div.row.between.wrap", { style: { gap: "8px" } },
      h("div", h("div.li-title", s.guests ? "Link ohne Konto" : s.emails?.length ? s.emails.join(", ") : "Team-Link", s.area ? ` · ${s.area}` : ""),
        h("div.li-sub", [`bis ${fmtDate(s.expires_at)}`, `${s.open_count}× geöffnet`, s.last ? `zuletzt ${s.last.who} ${fmtAgo(s.last.at)}: ${s.last.detail}` : "noch nichts geändert"].join(" · ")),
        h("div.li-sub", rightsText(s.rights))),
      h("div.row.wrap", { style: { gap: "4px" } },
        h("button.btn.sm", { onclick: () => { copyText(linkUrl(s.token)); toast("Link kopiert"); } }, icon("copy"), "Link"),
        h("button.btn.sm", { onclick: () => { copyText(s.token); toast("Zugangsschlüssel kopiert"); } }, "Schlüssel"),
        h("button.btn.sm", { onclick: () => change("Rechte ändern", s.rights, kind, (r) => rpc("nx_team_update", { p_share: s.id, p_rights: r })) }, "Rechte"),
        h("button.btn.sm", { onclick: async () => { try { await rpc("nx_team_update", { p_share: s.id, p_days: Number(days.value) }); toast(`Verlängert: ${days.value} Tage ab jetzt`); await draw(); } catch (er) { fail(er); } } }, "Verlängern"),
        h("button.btn.sm.ghost", { onclick: async () => {
          if (!(await confirmDialog("Link sperren?", "Niemand kommt mehr über diesen Zugang hinein, auch nicht auf schon offenen Seiten. Eingetragenes bleibt.", { ok: "Sperren" }))) return;
          try { await rpc("nx_team_update", { p_share: s.id, p_revoke: true }); toast("Gesperrt"); await draw(); } catch (er) { fail(er); }
        } }, "Sperren"))),
    s.members.length ? h("div.list", { style: { marginTop: "8px" } }, s.members.map((m) => h("div.list-item", h("div.li-icon", icon("users")),
      h("div.li-main", h("div.li-title", m.name), h("div.li-sub", [`da ${fmtAgo(m.last_at)}`, m.last ? `geändert: ${m.last.detail}` : null, m.rights ? rightsText(m.rights) : null].filter(Boolean).join(" · "))),
      h("button.btn.sm.ghost", { onclick: () => change(`Rechte für ${m.name}`, m.rights || s.rights, kind, (r) => rpc("nx_team_member", { p_share: s.id, p_user: m.user, p_rights: r })) }, "Rechte"),
      h("button.icon-btn", { title: "Entfernen", "aria-label": `${m.name} entfernen`, onclick: async () => {
        if (!(await confirmDialog("Mitglied entfernen?", `${m.name} kommt mit diesem Konto nicht mehr hinein. Bei Links ohne Konto zusätzlich den Link sperren.`, { ok: "Entfernen" }))) return;
        try {
          await rpc("nx_team_member", { p_share: s.id, p_user: m.user, p_removed: true }); toast("Entfernt");
          // Sonst kommt die Person ausgeloggt über einen offenen Link ohne Konto wieder hinein
          const offen = guestShares;
          if (offen.length && await confirmDialog("Offenen Link ohne Konto sperren?", `Solange er gilt, kommt ${m.name} darüber ohne Anmeldung wieder hinein. Sperren trifft alle, die diesen Link nutzen.`, { ok: "Link sperren" })) {
            for (const g of offen) await rpc("nx_team_update", { p_share: g.id, p_revoke: true });
            toast("Link gesperrt");
          }
          await draw();
        } catch (er) { fail(er); }
      } }, icon("x"))))) : null);

  async function draw() {
    try {
      const d = await rpc("nx_team_list", { p_kind: kind, p_item: itemId });
      const shares = vault && root ? d.shares.filter((s) => s.root === root) : d.shares;
      guestShares = shares.filter((s) => s.guests && new Date(s.expires_at) > new Date());
      list.replaceChildren(
        ...(shares.length ? shares.map(shareRow) : [h("div.faint", { style: { fontSize: "13px" } }, "Noch niemand eingeladen.")]),
        ...(d.log.length ? [h("details", h("summary", "Wer hat was geändert"), h("div.list", d.log.map((l) => h("div.list-item",
          h("div.li-main", h("div.li-sub", `${l.who} · ${fmtAgo(l.at)}`), h("div", { style: l.undone ? { textDecoration: "line-through" } : null }, l.detail)),
          l.undo && !l.undone ? h("button.btn.sm.ghost", { onclick: async () => { try { await rpc("nx_team_undo", { p_log: l.id }); toast("Zurückgenommen"); await draw(); } catch (er) { fail(er); } } }, "Rückgängig") : null))))] : []));
    } catch (e) { list.replaceChildren(h("div.banner.bad", errMsg(e))); }
  }

  box.append(ways, hint, picker.el, h("div.row.wrap", { style: { gap: "8px" } }, mails, days), h("div.row", h("button.btn.primary", { onclick: create }, icon("link"), "Link erstellen und kopieren")), h("h4", { style: { margin: "6px 0 0" } }, "Zugänge"), list);
  draw();
  return box;
}

/** Vault-Bereich wählen und teilen. */
export async function vaultShareDialog() {
  try {
    const v = await rpc("nx_team_vault_areas");
    if (!v.areas?.length) return toast("Im Vault gibt es noch keinen Bereich. Lege z. B. unter „Projekte“ eine Notiz an.", "info", 6000);
    const sel = h("select.input", { "aria-label": "Bereich" }, v.areas.map((a) => h("option", { value: a.id }, a.path)));
    const body = h("div");
    const show = () => body.replaceChildren(teamPanel("vault", v.doc, { root: sel.value }));
    sel.addEventListener("change", show);
    modal("Vault-Bereich teilen", h("div.stack", { style: { gap: "12px" } }, h("div.field", h("label", "Welcher Bereich? Alles andere bleibt privat."), sel), body), { wide: true });
    show();
  } catch (e) { toastErr(e); }
}

/** Auf Projekt- und Eventseiten: wer arbeitet mit, und Änderungen anderer ohne Neuladen holen. */
export function teamCard(kind, id, { onChange } = {}) {
  const box = h("div", { dataset: { keep: `team-${id}` } });
  let since = 0, first = true, stop = null;
  const tick = async () => {
    const d = await rpc("nx_team_changes", { p_kind: kind, p_item: id, p_since: since });
    const fresh = !first && d.last > since;
    first = false; since = d.last;
    if (!d.shared && !d.new.length) return box.replaceChildren();
    const l = d.new[0];
    if (l) box.replaceChildren(h("div.na-note", { style: { marginBottom: "16px" } }, icon("users"), h("div", h("strong", "Gemeinsam: "), `${l.who} ${fmtAgo(l.at)} – ${l.detail}`)));
    else if (!box.firstChild) box.replaceChildren(h("div.na-note", { style: { marginBottom: "16px" } }, icon("users"), h("div", h("strong", "Gemeinsam: "), "Geteilt, noch keine Änderungen von anderen.")));
    if (fresh && onChange && !document.querySelector(".overlay")) await onChange();
  };
  teamReady().then((ok) => { if (!ok) return; tick().catch(() => {}); stop = liveUpdate(box, tick, 10_000); });
  box.nxStop = () => stop?.();
  return box;
}

const KIND = { event: ["calendar", "Event"], nx_event: ["calendar", "Event"], project: ["folder", "Projekt"], nx_project: ["folder", "Projekt"], vault: ["layers", "Vault-Bereich"] };

/** „Woran ich mitarbeite“: Zugangsschlüssel öffnen, eigene Vault-Bereiche teilen, Geteiltes von anderen. */
export function teamHome({ vault = true } = {}) {
  const box = h("div");
  teamReady().then(async (ok) => {
    if (!ok) return;
    const mine = await rpc("nx_team_mine");
    const key = h("input.input", { placeholder: "Zugangsschlüssel oder Link", "aria-label": "Zugangsschlüssel oder Link", autocomplete: "off", style: { flex: 1, minWidth: "0" } });
    box.replaceChildren(h("section.card", { style: { marginBottom: "16px" } }, h("div.card-head", h("h3", "Gemeinsam arbeiten"),
      vault ? h("button.btn.sm", { onclick: vaultShareDialog }, icon("users"), "Vault-Bereich teilen") : null),
      h("div.card-body",
        h("form.row", { style: { gap: "6px" }, onsubmit: (e) => { e.preventDefault(); const m = key.value.match(/[0-9a-f]{32}/); if (!m) return toast("Das ist kein gültiger Schlüssel.", "err"); location.hash = `#/s/${m[0]}`; location.reload(); } }, key, h("button.btn", { type: "submit" }, "Öffnen")),
        mine.length ? h("div.list", { style: { marginTop: "8px" } }, mine.map((s) => h("a.list-item", { href: `#/s/${s.token}`, onclick: () => setTimeout(() => location.reload(), 0) },
          h("div.li-icon", icon(KIND[s.kind]?.[0] || "users")), h("div.li-main", h("div.li-title", s.name || "Gelöscht"), h("div.li-sub", `${KIND[s.kind]?.[1]} von ${s.from}`)), icon("chevronR"))))
          : h("p.faint", { style: { margin: "8px 0 0", fontSize: "13px" } }, "Was andere mit deinem Konto zum Mitarbeiten teilen, erscheint hier."))));
  }).catch(() => {});
  return box;
}
