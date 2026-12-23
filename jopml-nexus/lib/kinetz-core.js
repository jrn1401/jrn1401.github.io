// KI-Netz ohne Bindung an eine Oberfläche: Modellwahl und Auftrag (Nexus-Chat und Drawing Studio teilen sich das).
// Keine Importe, damit auch der Vite-Build von drawing-studio/ die Datei direkt nutzen kann.
export const KINETZ_PREFIX = "kinetz:";

// Stufe nach der Anfrage (wie in der Creator Suite, services/engine/src/ai/local-tiers.ts)
const STUFEN = [
  ["mini", /^(cs-mini|qwen3:1\.7b)/i],
  ["stark", /^gpt-oss/i],
  ["code", /coder|codestral|devstral|^cs-code/i],
  ["einfach", /^(cs-chat|qwen3(\.5)?:(2b|4b))/i],
  ["mittel", /^(cs-plan|qwen3(\.5)?:(8b|9b))/i],
];
const SCHWER = /(```|\b(refactor\w*|architektur|algorithm\w*|beweis\w*|analysier\w*|debugg?\w*|fehlersuche|schritt für schritt|durchdenk\w*|komplex\w*|typescript|python|javascript|sql|regex|programmier\w*|function|class)\b)/i;
const REIHE = {
  einfach: ["einfach", "mini", "mittel", "code", "stark"],
  mittel: ["mittel", "einfach", "code", "mini", "stark"],
  stark: ["stark", "code", "mittel", "einfach", "mini"],
};
export const stufeFuer = (prompt) => {
  const t = String(prompt).trim();
  if (SCHWER.test(t) || t.length > 1500) return "stark";
  return t.length < 160 && t.split(/\s+/).length <= 8 ? "einfach" : "mittel";
};
export const pickModel = (list, prompt = "") => {
  const reihe = REIHE[stufeFuer(prompt)];
  const platz = (m) => { const i = reihe.indexOf(STUFEN.find(([, re]) => re.test(m.model))?.[0]); return i < 0 ? reihe.length : i; };
  const size = (m) => Number((m.model.match(/(\d+(?:\.\d+)?)b/) || [])[1] || 0);
  return list.filter((m) => !/embed|-sicherung/i.test(m.model))
    .sort((a, b) => platz(a) - platz(b) || size(b) - size(a) || Number(b.always_on) - Number(a.always_on))[0]?.model || null;
};

// Eine Anfrage ans KI-Netz. deps = { sb, rpc } des Aufrufers. signal bricht den Auftrag ab.
export async function kinetzJob({ sb, rpc }, { system, prompt, model, timeoutMs = 180000, input = {}, onPartial, signal, pollMs = 2500 }) {
  const messages = [...(system ? [{ role: "system", content: system }] : []), { role: "user", content: String(prompt).slice(0, 60000) }];
  const id = await rpc("nx_ai_submit", { p_kind: "chat", p_model: model, p_input: { ...input, messages } });
  const cancel = () => { Promise.resolve(rpc("nx_ai_cancel", { p_job: id })).catch(() => {}); };
  const job = await new Promise((resolve) => {
    let done = false;
    const end = (j) => { if (done) return; done = true; clearInterval(t); clearTimeout(to); signal?.removeEventListener("abort", stop); resolve(j); };
    const stop = () => { cancel(); end({ status: "cancelled", error: "Abgebrochen" }); };
    const poll = async () => {
      const { data } = await sb.from("nx_ai_jobs").select("id,status,result,error,partial").eq("id", id).maybeSingle();
      if (data && ["done", "failed", "cancelled"].includes(data.status)) end(data);
      else if (data?.partial && !done) onPartial?.(String(data.partial));
    };
    const t = setInterval(poll, pollMs);
    const to = setTimeout(() => { cancel(); end({ status: "failed", error: "Zeitüberschreitung im KI-Netz" }); }, timeoutMs);
    signal?.addEventListener("abort", stop);
    if (signal?.aborted) stop(); else poll();
  });
  if (job.status !== "done" || !job.result) throw new Error(job.error || "KI-Netz: keine Antwort");
  return { text: String(job.result.text || ""), model: `${KINETZ_PREFIX}${model}` };
}

// Ist die Cloud-KI am Limit (oder nicht erreichbar)? Dann darf das KI-Netz übernehmen.
export const isLimitError = (e) => /Tageslimit|Limit erreicht|limit|quota|429|zu viele|überlastet|nicht erreichbar/i.test(String(e?.message || e));
