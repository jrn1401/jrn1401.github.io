// KI-Studio ↔ KI-Netz: Anfragen an die eigenen PCs/den Oracle-Server statt an Cloud-KI.
// Wird genutzt, wenn als Modell „KI-Netz · …“ gewählt ist, oder automatisch, wenn die Cloud-KI am Tageslimit ist.
// Nur über nx_ai_submit/nx_ai_cancel und die eigene Zeile in nx_ai_jobs (RLS).
import { sb, rpc } from "./api.js";

import { pickModel, kinetzJob } from "./kinetz-core.js";
import { ownModels, netPlan } from "./chat.js";
import { confirmDialog } from "./ui.js";

export { KINETZ_PREFIX, pickModel, stufeFuer, isLimitError } from "./kinetz-core.js";
let cache = null;

// Erreichbare KI-Netz-Modelle für mich (leer = kein Mitglied oder kein PC online). 60 s zwischengespeichert.
export async function kinetzModels() {
  if (cache && Date.now() - cache.at < 60000) return cache.list;
  let list = [];
  try { list = await rpc("nx_ai_models"); } catch { list = []; }
  cache = { at: Date.now(), list: Array.isArray(list) ? list : [] };
  return cache.list;
}

// Eine Anfrage ans KI-Netz; wartet höchstens timeoutMs auf das Ergebnis
export async function kinetzGen({ model, prompt, ...rest }) {
  const m = model || pickModel(await kinetzModels(), prompt);
  if (!m) throw new Error("Im KI-Netz ist gerade kein Rechner online.");
  return kinetzJob({ sb, rpc }, { ...rest, prompt, model: m });
}

// „Nur mein PC“ aus der Chat-Auswahl gilt auch für alle Werkzeuge
export const nurMeinPc = () => { try { return localStorage.getItem("cc:chat:own") === "true"; } catch { return false; } };

// Ja/Nein gilt 5 Minuten, damit ein Werkzeug mit mehreren Anfragen nur einmal fragt
let consent = null, consentAt = 0;
function askForeign() {
  if (!consent || Date.now() - consentAt > 300000) {
    consentAt = Date.now();
    consent = confirmDialog("An einen fremden PC senden?",
      "Dieses Werkzeug schickt Daten aus deinem Konto mit. Im KI-Netz kann ein fremder PC rechnen, dort sind sie grundsätzlich einsehbar.",
      { ok: "Trotzdem senden" });
  }
  return consent;
}

// Werkzeug-Anfrage mit Kontodaten: eigener PC vor fremdem, fremder nur nach Rückfrage
export async function kinetzGenPrivat({ model, prompt, input = {}, ...rest }) {
  const mine = await rpc("nx_ai_my_overview").catch(() => null);
  const own = ownModels(mine);
  const plan = netPlan({ me: mine?.me, own, ownOnly: nurMeinPc() });
  if (plan === "blocked") throw new Error("„Nur mein PC“ ist gewählt, aber dein PC ist gerade nicht erreichbar, pausiert oder beschäftigt. Nichts wurde gesendet. Ändern kannst du das in der Modellauswahl im Chat.");
  if (plan === "own") {
    return kinetzJob({ sb, rpc }, { ...rest, prompt, model: own.includes(model) ? model : pickModel(own.map((m) => ({ model: m })), prompt), input: { ...input, own_only: true } });
  }
  if (plan === "ask" && !(await askForeign())) throw new Error("Nicht gesendet. Wähle eine Cloud-KI oder verbinde deinen eigenen PC.");
  return kinetzGen({ ...rest, model, prompt, input });
}
