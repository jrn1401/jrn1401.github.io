#!/usr/bin/env node
// Nexus „Auftrag immer zuerst“: Hook für Claude Code und Codex (Ereignis UserPromptSubmit).
// Jede größere Eingabe geht zuerst an Nexus; Arbeitsweise, Regeln und Stand werden der KI als Kontext mitgegeben.
// Der eigene Text bleibt unverändert (ersetzen können diese Programme ihn nicht).
// Adresse (geheim): Datei ~/.nexus/link oder Umgebungsvariable NEXUS_LINK.
// Geht etwas schief (offline, Link abgelaufen), passiert nichts: die KI arbeitet wie ohne Hook.
import { readFileSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const SECRET = /(nx[a-z]_[0-9a-f]{32,}|sk-[A-Za-z0-9_-]{20,}|xai-[A-Za-z0-9]{20,}|gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|eyJ[A-Za-z0-9_-]{15,}\.eyJ|-----BEGIN [A-Z ]*PRIVATE KEY)/;

/** Kurzes, Befehle und alles, was nach einem Schlüssel aussieht, bleibt hier. */
export const worthSending = (prompt) => {
  const p = String(prompt || "").trim();
  return p.length >= 40 && !p.startsWith("/") && !SECRET.test(p);
};

// Erster großer Auftrag der Sitzung: voller Auftrag. Danach nur, wenn ein neuer Zweck dazukommt (spart Tokens).
export function pick(out, seen) {
  if (!out || out.kurz || !out.auftrag) return { text: "", seen };
  const zweck = Array.isArray(out.zweck) ? out.zweck : [];
  if (seen && !zweck.some((z) => !seen.includes(z))) return { text: "", seen };
  return { text: `[Von Nexus aufbereitet. Arbeite nach diesem Auftrag; maßgeblich bleibt der Wortlaut des Nutzers.]\n${String(out.auftrag).slice(0, 7500)}`,
    seen: [...new Set([...(seen || []), ...zweck])] };
}

export async function ask(link, prompt, save, fetcher = fetch) {
  const r = await fetcher(link, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "prepare_task", arguments: { wunsch: prompt.slice(0, 20000), speichern: save } } }) });
  const j = await r.json();
  if (j.result?.isError) return null;
  return JSON.parse(j.result?.content?.[0]?.text ?? "null");
}

async function main() {
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  const event = JSON.parse(input);
  if (!worthSending(event.prompt)) return;
  let link = process.env.NEXUS_LINK;
  try { link ||= readFileSync(join(homedir(), ".nexus", "link"), "utf8").trim(); } catch { return; }
  if (!/^https:\/\/[^\s]+\/nx-mcp\/nxm_[0-9a-f]{48}$/.test(link)) return;
  const file = join(tmpdir(), `nexus-auftrag-${String(event.session_id || "x").replace(/[^A-Za-z0-9-]/g, "").slice(0, 80)}.json`);
  let seen = null;
  try { seen = JSON.parse(readFileSync(file, "utf8")); } catch { /* erste Eingabe */ }
  const { text, seen: now } = pick(await ask(link, event.prompt, !seen), seen);
  if (!text) return;
  writeFileSync(file, JSON.stringify(now));
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: text } }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(() => {});
