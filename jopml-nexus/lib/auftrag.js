export const AUFTRAG_INSTRUCTIONS=`Du ordnest einen frei geschriebenen oder diktierten Wunsch zu einem Auftrag. Schreibe den Wunsch NICHT um und deute ihn nicht um.
Antworte NUR mit JSON: {"punkte":["…"],"ergaenzt":["…"],"vorschlaege":["…"],"offen":["…"]}
punkte: jeder einzelne Wunsch aus dem Text, getrennt, möglichst in den Worten des Nutzers, keiner darf fehlen.
ergaenzt: nur was technisch nötig ist, damit es funktioniert, und nicht im Text steht.
vorschlaege: freiwillige Verbesserungen (höchstens 5).
offen: was unklar oder widersprüchlich ist, als kurze Frage. Nichts davon raten.`;const i=(n,e)=>(Array.isArray(n)?n:[]).map(r=>typeof r=="string"?r.trim().slice(0,500):"").filter(Boolean).slice(0,e);export function parseAuftrag(n){const e=String(n||"").match(/\{[\s\S]*\}/);if(!e)return null;let r;try{r=JSON.parse(e[0])}catch{return null}const t={punkte:i(r.punkte,40),ergaenzt:i(r.ergaenzt,20),vorschlaege:i(r.vorschlaege,5),offen:i(r.offen,20)};return t.punkte.length||t.ergaenzt.length||t.vorschlaege.length||t.offen.length?t:null}const s=n=>n.map(e=>`- ${e}`).join(`
`);export function auftragBloecke(n,e){return[{id:"wunsch",titel:"Dein ursprünglicher Wunsch",text:`${String(n).trim()}${e.punkte.length>1?`

Einzelpunkte:
${s(e.punkte)}`:""}`},{id:"ergaenzt",titel:"Technisch ergänzt, damit es funktioniert",text:s(e.ergaenzt)},{id:"vorschlaege",titel:"Vorschlag der KI (freiwillig)",text:s(e.vorschlaege)},{id:"offen",titel:"Noch ungeklärt",text:s(e.offen)}]}export function auftragText(n,e,{mitVorschlaegen:r=!1}={}){return auftragBloecke(n,e).filter(t=>t.text&&(r||t.id!=="vorschlaege")).map(t=>`## ${t.titel}
${t.text}`).join(`

`)}
