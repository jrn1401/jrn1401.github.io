// Schnitt, Audio und Abläufe im Chat: Die Nachricht geht an den Assistenten der Creator Suite auf dem eigenen PC.
// Er schlägt Aktionen vor; ausgeführt wird erst auf Klick (Kosten vorher sichtbar).
import { h, icon, errMsg, toast, confirmDialog } from "./ui.js";
import { viewButton } from "./suiteview.js";
import { engine, mediaView } from "./chatmedia.js";

const slim = (a) => ({ id: a.id, type: a.type, title: a.title, description: a.description, usd: a.estimate?.usd || 0, status: a.status });

export async function askSuite(text, { history, status, pc = engine() }) {
  status("Deine Creator Suite wird gefragt …");
  let conv = [...history].reverse().find((m) => m.suiteConv)?.suiteConv;
  const send = () => pc.json(`/conversations/${conv}/messages`, { method: "POST", json: { content: text.slice(0, 20000) }, timeout: 300000 });
  const start = async () => { conv = (await pc.json("/conversations", { method: "POST", json: { title: text.slice(0, 60) } })).conversation.id; };
  let r;
  if (!conv) { await start(); r = await send(); }
  else {
    // In der Suite gelöschtes Gespräch: neu beginnen
    try { r = await send(); } catch (e) { if (!/nicht gefunden/i.test(e.message)) throw e; await start(); r = await send(); }
  }
  return { text: r.text, model: "Creator Suite", suiteConv: conv, tasks: (r.actions || []).map(slim) };
}

/** Eine bestätigte Aktion ausführen und auf ihr Ergebnis warten. Ändert task (status, media, projectId). */
export async function runTask(task, { pc = engine(), onStep = () => {} } = {}) {
  const { action } = await pc.json(`/assistant/actions/${encodeURIComponent(task.id)}/execute`, { method: "POST", json: { idempotencyKey: `nexus-${task.id}`.slice(0, 80) }, timeout: 300000 });
  const res = action.result || {};
  task.status = action.status;
  if (res.generationId) {
    onStep("Dein PC rechnet …");
    const g = await pc.wait(res.generationId);
    task.media = g.results.map((x) => ({ id: x.assetId, kind: g.kind === "music" ? "music" : g.kind }));
  }
  if (action.type === "create_project_from_prompt" || action.type === "propose_timeline_change") task.projectId = res.projectId;
  if (res.bpm) task.note = `Tempo: ${Math.round(res.bpm)} BPM`;
  if (res.runId) task.note = "Ablauf gestartet. Den Fortschritt siehst du in der Creator Suite unter „Abläufe“.";
  if (res.proposalId) task.note = "Änderungsvorschlag erstellt. Annehmen oder ablehnen kannst du im Schnitt der Creator Suite.";
}

/** Projekt als Video rendern und im Gespräch zeigen. */
export async function renderTask(task, { pc = engine(), onStep = () => {}, every = 3000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const { render } = await pc.json(`/projects/${encodeURIComponent(task.projectId)}/renders`, { method: "POST", json: { quality: "draft" } });
  for (let waited = 0; waited <= 30 * 60_000; waited += every) {
    const r = (await pc.json(`/renders/${encodeURIComponent(render.id)}`)).render;
    if (r.status === "done") { task.media = [{ id: r.id, kind: "video", path: `/renders/${r.id}/file` }]; return; }
    if (r.status !== "queued" && r.status !== "rendering") throw new Error(r.error || "Das Rendern ist fehlgeschlagen.");
    onStep(`Video wird gerendert … ${r.progress || 0} %`);
    await sleep(every);
  }
  throw new Error("Das Rendern dauert lange. Das Video erscheint später in der Creator Suite.");
}

const busy = new Set();
/** Karten für die vorgeschlagenen Aktionen unter einer Antwort. changed() speichert und zeichnet neu. */
export function taskCards(tasks, changed) {
  return h("div.stack.chat-tasks", tasks.map((t) => {
    const step = h("span.faint", t.note || "");
    const go = async (fn) => {
      if (busy.has(t.id)) return;
      if (fn === runTask && t.usd > 0 && !(await confirmDialog("Kostenpflichtig ausführen?", `„${t.title}“ kostet ca. ${t.usd.toFixed(2)} $ bei deinem Anbieter.`, { ok: "Ausführen", danger: false }))) return;
      busy.add(t.id); step.textContent = "Läuft …";
      try { await fn(t, { onStep: (s) => { step.textContent = s; } }); } catch (e) { toast(errMsg(e), "err"); step.textContent = errMsg(e); busy.delete(t.id); return; }
      busy.delete(t.id); changed();
    };
    const reject = async () => {
      try { await engine().json(`/assistant/actions/${encodeURIComponent(t.id)}/reject`, { method: "POST" }); t.status = "rejected"; changed(); } catch (e) { toast(errMsg(e), "err"); }
    };
    return h("div.tool-card",
      h("span.chat-example-ic", icon("zap")),
      h("div.tool-card-text", h("b", t.title), h("small", t.description || ""), step,
        t.media ? mediaView(t.media) : null),
      t.status === "pending" || t.status === "failed" ? h("div.row", h("button.btn.sm.primary", { type: "button", onclick: () => go(runTask) }, t.usd > 0 ? `Ausführen (ca. ${t.usd.toFixed(2)} $)` : "Ausführen"),
        h("button.btn.sm.ghost", { type: "button", onclick: reject }, "Ablehnen"))
        : h("div.row", h("span.badge", { class: t.status === "executed" ? "b-ok" : "b-idle" }, t.status === "executed" ? "Ausgeführt" : "Abgelehnt"),
          t.projectId && !t.media ? h("button.btn.sm", { type: "button", onclick: () => go(renderTask) }, icon("film"), "Als Video rendern") : null,
          t.projectId ? viewButton("cut", `/projects/${encodeURIComponent(t.projectId)}/edit`, "Feinschnitt öffnen") : null,
          t.media?.some((m) => m.kind === "music") ? viewButton("dj") : null));
  }));
}
