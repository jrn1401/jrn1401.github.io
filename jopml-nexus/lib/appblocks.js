// Eigene Module der Handy-App aus Bausteinen (Liste, Zähler, Notiz, Links, Tabelle). Nur Daten, kein fremder Code:
// alle Eingaben landen als Text im Dokument, Links nur als https/http/mailto/tel.
import { h, icon, toast, modal, confirmDialog, formModal } from "./ui.js";
import { BLOCKS, ICONS, newBlock, newId, safeUrl } from "./appmods.js";

const field = (label, el) => h("div.field", h("label", label), el);

// Neues Modul oder Name/Symbol ändern. ic = Symbol-Zeichner der Handy-App.
export function moduleDialog(mod, ic, onDone) {
  let icon = mod?.icon || "spark", first = "list";
  const name = h("input.input", { maxlength: 40, placeholder: "z. B. Training, Einkauf, Bandprobe", value: mod?.name || "", "aria-label": "Name" });
  const icons = h("div.m-icons");
  const drawIcons = () => icons.replaceChildren(...ICONS.map((k) => h("button", { type: "button", class: k === icon ? "on" : "", "aria-label": `Symbol ${k}`, "aria-pressed": String(k === icon), onclick: () => { icon = k; drawIcons(); } }, ic(k, 20))));
  drawIcons();
  const m = modal(mod ? "Modul bearbeiten" : "Eigenes Modul", h("div.stack", { style: { gap: "12px" } }, field("Name", name), field("Symbol", icons),
    mod ? null : field("Erster Baustein", h("select.input", { "aria-label": "Erster Baustein", onchange: (e) => { first = e.target.value; } }, BLOCKS.map(([v, t]) => h("option", { value: v }, t))))), { foot: [
    h("button.btn.ghost", { onclick: () => m.close() }, "Abbrechen"),
    h("button.btn.primary", { onclick: () => {
      const n = name.value.trim();
      if (!n) return toast("Bitte einen Namen eingeben", "err");
      m.close();
      onDone(mod ? Object.assign(mod, { name: n, icon }) : { id: `u_${newId()}`, name: n, icon, blocks: [newBlock(first)] });
    } }, mod ? "Speichern" : "Erstellen")] });
}

// changed() merkt die Änderung vor; redraw() zeichnet das Modul neu (Tippen zeichnet nicht neu)
export function moduleView(mod, ic, { changed, redraw, edit }) {
  const act = (fn) => () => { fn(); changed(); redraw(); };
  const xBtn = (label, fn) => h("button.m-x", { type: "button", "aria-label": label, onclick: fn }, icon("x"));
  const addRow = (placeholder, add, extra = null) => {
    const inp = h("input.input", { placeholder, maxlength: 200, "aria-label": placeholder, enterkeyhint: "done" });
    const go = () => { if (add(inp.value.trim(), extra?.value.trim())) { changed(); redraw(); } };
    for (const el of [inp, extra]) el?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });
    return h("div.m-add", inp, extra, h("button.btn", { type: "button", "aria-label": "Hinzufügen", onclick: go }, "+"));
  };

  const body = {
    list: (b) => [
      ...b.items.map((it, i) => h("div.m-li", h("label.m-check", h("input", { type: "checkbox", checked: it.done, onchange: (e) => { it.done = e.target.checked; changed(); redraw(); } }), h("span", { class: it.done ? "done" : "" }, it.t)),
        xBtn(`„${it.t}“ entfernen`, act(() => b.items.splice(i, 1))))),
      addRow("Neuer Eintrag", (t) => t && b.items.push({ t, done: false })),
      b.items.some((i) => i.done) ? h("button.btn.sm.ghost.m-mt", { type: "button", onclick: act(() => { b.items = b.items.filter((i) => !i.done); }) }, "Erledigte entfernen") : null],
    counter: (b) => {
      const out = h("output.m-count", String(b.value));
      const step = (d) => () => { b.value = d === 0 ? 0 : Math.round((b.value + d) * 1000) / 1000; out.textContent = String(b.value); changed(); };
      return [out, h("div.m-countbar", h("button.btn", { type: "button", "aria-label": "Weniger", onclick: step(-b.step) }, `− ${b.step}`), h("button.btn.ghost", { type: "button", onclick: step(0) }, "Zurücksetzen"),
        h("button.btn.primary", { type: "button", "aria-label": "Mehr", onclick: step(b.step) }, `+ ${b.step}`))];
    },
    note: (b) => [h("textarea.input", { rows: 5, maxlength: 20000, placeholder: "Schreib etwas …", "aria-label": b.title || "Notiz", oninput: (e) => { b.text = e.target.value; changed(); } }, b.text)],
    link: (b) => {
      const url = h("input.input", { placeholder: "Adresse (https://…)", maxlength: 1000, "aria-label": "Adresse", inputmode: "url", autocapitalize: "off" });
      return [...b.items.map((it, i) => h("div.m-li", h("a.m-linkit", { href: safeUrl(it.url) || "#", target: "_blank", rel: "noopener noreferrer" }, it.t || it.url), xBtn(`Link „${it.t || it.url}“ entfernen`, act(() => b.items.splice(i, 1))))),
        addRow("Titel", (t, u) => { const href = safeUrl(u); if (!href) { toast("Bitte eine gültige Web-Adresse eingeben", "err"); return false; } return b.items.push({ t: t || href.replace(/^https?:\/\//, "").slice(0, 60), url: href }); }, url)];
    },
    table: (b) => [
      h("div.m-tblw", h("table.m-tbl",
        h("thead", h("tr", b.cols.map((c, i) => h("th", h("input", { value: c, maxlength: 40, "aria-label": `Name Spalte ${i + 1}`, oninput: (e) => { b.cols[i] = e.target.value; changed(); } }))), h("th"))),
        h("tbody", b.rows.map((r, y) => h("tr", r.map((v, x) => h("td", h("input", { value: v, maxlength: 200, "aria-label": `${b.cols[x]}, Zeile ${y + 1}`, oninput: (e) => { r[x] = e.target.value; changed(); } }))),
          h("td", xBtn(`Zeile ${y + 1} entfernen`, act(() => b.rows.splice(y, 1))))))))),
      h("div.m-btnrow",
        h("button.btn.sm", { type: "button", onclick: act(() => b.rows.push(b.cols.map(() => ""))) }, "+ Zeile"),
        b.cols.length < 8 ? h("button.btn.sm", { type: "button", onclick: act(() => { b.cols.push(`Spalte ${b.cols.length + 1}`); b.rows.forEach((r) => r.push("")); }) }, "+ Spalte") : null,
        b.cols.length > 1 ? h("button.btn.sm.ghost", { type: "button", onclick: async () => { if (await confirmDialog("Letzte Spalte entfernen?", `„${b.cols.at(-1)}“ und ihre Einträge werden gelöscht.`, { ok: "Entfernen" })) act(() => { b.cols.pop(); b.rows.forEach((r) => r.pop()); })(); } }, "− Spalte") : null)],
  };

  const blockMenu = (b, i) => () => {
    const m = modal("Baustein", h("div.stack", { style: { gap: "8px" } },
      h("button.btn.m-wide", { onclick: () => { m.close(); formModal("Umbenennen", [{ name: "t", label: "Überschrift", value: b.title, max: 60 }], async (v) => { b.title = v.t.trim(); changed(); redraw(); }); } }, "Umbenennen"),
      b.type === "counter" ? h("button.btn.m-wide", { onclick: () => { m.close(); formModal("Schrittweite", [{ name: "s", label: "Pro Tipp", type: "number", value: b.step, step: "any" }], async (v) => { b.step = Math.abs(Number(v.s)) || 1; changed(); redraw(); }); } }, "Schrittweite") : null,
      i > 0 ? h("button.btn.m-wide", { onclick: () => { m.close(); act(() => mod.blocks.splice(i - 1, 0, ...mod.blocks.splice(i, 1)))(); } }, "Nach oben") : null,
      h("button.btn.m-wide.danger", { onclick: async () => { m.close(); if (await confirmDialog("Baustein löschen?", "Sein Inhalt wird gelöscht.", { ok: "Löschen" })) act(() => mod.blocks.splice(i, 1))(); } }, "Löschen")));
  };
  const addBlock = () => {
    const m = modal("Baustein hinzufügen", h("div.stack", { style: { gap: "8px" } }, BLOCKS.map(([type, label, icon]) =>
      h("button.btn.m-wide", { onclick: () => { m.close(); act(() => mod.blocks.push(newBlock(type)))(); } }, ic(icon, 18), label))));
  };

  return h("div.m-pad",
    h("div.m-head", h("h1.m-ellip", mod.name), h("button.btn.sm", { onclick: edit }, "Bearbeiten")),
    mod.blocks.map((b, i) => h("section.m-card", h("div.m-card-h", h("span.m-ellip", b.title), h("button.m-x.m-more", { type: "button", "aria-label": `Baustein „${b.title}“ bearbeiten`, onclick: blockMenu(b, i) }, "⋯")), body[b.type](b))),
    mod.blocks.length < 20 ? h("button.btn.m-wide.m-mt", { onclick: addBlock }, "+ Baustein") : null);
}
