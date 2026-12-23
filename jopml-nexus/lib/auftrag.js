// Prompt-Engine Stufe 1: aus freiem Text vier sichtbare Blöcke. Der Wortlaut des Nutzers bleibt unverändert –
// die KI liefert nur Einzelpunkte, Ergänzungen, Vorschläge und offene Fragen dazu.
export const AUFTRAG_INSTRUCTIONS = `Du ordnest einen frei geschriebenen oder diktierten Wunsch zu einem Auftrag. Schreibe den Wunsch NICHT um und deute ihn nicht um.
Antworte NUR mit JSON: {"punkte":["…"],"ergaenzt":["…"],"vorschlaege":["…"],"offen":["…"]}
punkte: jeder einzelne Wunsch aus dem Text, getrennt, möglichst in den Worten des Nutzers, keiner darf fehlen.
ergaenzt: nur was technisch nötig ist, damit es funktioniert, und nicht im Text steht.
vorschlaege: freiwillige Verbesserungen (höchstens 5).
offen: was unklar oder widersprüchlich ist, als kurze Frage. Nichts davon raten.`;

const liste = (v, max) => (Array.isArray(v) ? v : []).map((x) => (typeof x === "string" ? x.trim().slice(0, 500) : "")).filter(Boolean).slice(0, max);

// Antwort der KI → Blöcke, oder null wenn nichts Verwertbares dabei ist
export function parseAuftrag(text) {
  const m = String(text || "").match(/\{[\s\S]*\}/);
  if (!m) return null;
  let j; try { j = JSON.parse(m[0]); } catch { return null; }
  const a = { punkte: liste(j.punkte, 40), ergaenzt: liste(j.ergaenzt, 20), vorschlaege: liste(j.vorschlaege, 5), offen: liste(j.offen, 20) };
  return a.punkte.length || a.ergaenzt.length || a.vorschlaege.length || a.offen.length ? a : null;
}

const zeilen = (l) => l.map((x) => `- ${x}`).join("\n");

// Die vier Blöcke in fester Reihenfolge; leere Blöcke bleiben sichtbar
export function auftragBloecke(wunsch, a) {
  return [
    { id: "wunsch", titel: "Dein ursprünglicher Wunsch", text: `${String(wunsch).trim()}${a.punkte.length > 1 ? `\n\nEinzelpunkte:\n${zeilen(a.punkte)}` : ""}` },
    { id: "ergaenzt", titel: "Technisch ergänzt, damit es funktioniert", text: zeilen(a.ergaenzt) },
    { id: "vorschlaege", titel: "Vorschlag der KI (freiwillig)", text: zeilen(a.vorschlaege) },
    { id: "offen", titel: "Noch ungeklärt", text: zeilen(a.offen) },
  ];
}

// Ganzer Auftrag zum Weitergeben. Vorschläge nur, wenn der Nutzer sie ausdrücklich mitnimmt.
export function auftragText(wunsch, a, { mitVorschlaegen = false } = {}) {
  return auftragBloecke(wunsch, a).filter((b) => b.text && (mitVorschlaegen || b.id !== "vorschlaege"))
    .map((b) => `## ${b.titel}\n${b.text}`).join("\n\n");
}
