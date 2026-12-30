const l=[["vault_notiz",/vault|gehirn|notier|notiz|speicher|merk|eintrag|trag\w* .*ein|aufschreib|schreib .*auf/i],["datei",/datei|pdf|word|docx|dokument|export|herunterlad|markdown/i],["dokument",/(lange?|ausführlich\w*|umfangreich\w*) .*(pdf|dokument|bericht|datei)/i],["grundriss",/grundriss|zimmer|wohnung|haus\b|bungalow|statik|grundstück|garten|carport|räume?\b|wand|wände|tür|fenster|geschoss|etage|möbel|balkon|terrasse|küche/i],["skizze",/skizz\w*|diagramm|ablaufplan|flussdiagramm|mindmap|organigramm|zeichne/i],["design",/(farbe|design|akzent|aussehen).*(änder|mach|stell|zurück)|(änder|mach|stell)\w* .*(farbe|design|akzent)/i],["teilen",/teil\w*\b.*(projekt|event|website|seite)|(projekt|event|website)\b.*teilen|freigeb|freigabe/i],["seite",/öffne|zeig mir|wo (finde|ist)|einstellung/i],["helfer",/helfer|agent|subagent|gleichzeitig|parallel/i],["recherche",/recherch|im web|im internet|aktuell\w*|such\w* .*(web|netz|internet)/i],["vault_lesen",/vault|gehirn|was (weiß|habe|steht)|meine notiz|such\w* .*notiz/i],["projekt_anlegen",/neues projekt|projekt .*anlegen|leg\w* .*projekt .*an/i],["projekt_notiz",/ins projekt|in das projekt|zum projekt/i],["projekt_lesen",/projekt/i],["aufgabe",/aufgabe|erinner|to-?do|termin/i],["merken",/merk dir|merke dir/i],["vergessen",/vergiss/i],["loeschen",/lösch|entfern/i],["auftrag_an_ki",/auftrag|prompt|chatgpt|claude|gemini|grok|perplexity/i],["anweisung",/ab jetzt|immer wenn|künftig|von nun an/i],["automation",/jeden (tag|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|monat)|täglich|wöchentlich|monatlich|automatisier/i],["verknuepfen",/verknüpf|verbinde .* mit/i],["doppelte",/doppelt|duplikat/i],["medien",/(bild|video|musik|foto|song)\b/i]],o=["vault_lesen","projekt_lesen","uebersicht","grundriss","doppelte","verknuepfen"];export function werkzeugeLokal(e,n,{nurLokal:t=!1,privat:r=!0}={}){const i=new Set(l.filter(([,a])=>a.test(n)).map(([a])=>a));return i.has("dokument")&&i.delete("datei"),e.filter(([a])=>i.has(a)&&!(t&&a==="recherche")&&!(!r&&o.includes(a))).slice(0,5)}const s={vault_notiz:["titel: Einkauf","Milch und Brot kaufen."],datei:[`titel: Lerntipps
format: pdf`,`# Lerntipps

- Kurz und oft üben.`],dokument:[`titel: Bericht
format: pdf`,`Einleitung :: worum es geht
Ergebnis :: was herauskam`],aufgabe:[`titel: Mama anrufen
faellig: morgen 18 Uhr`,""],skizze:["titel: Ablauf",`[Start] -> {Alles da?}
{Alles da?} -> [Fertig] : ja
{Alles da?} -> [Nachholen] : nein`],design:["","blau"],grundriss:["titel: Meine Wohnung",'[{"do":"raum","name":"Bad","breite":2,"tiefe":3}]'],merken:["","Er trinkt gern Tee."],recherche:["","Öffnungszeiten Stadtbibliothek Köln"]},g=e=>{const[n,[t,r]]=[e.find(([i])=>s[i])?.[0]||"vault_notiz",s[e.find(([i])=>s[i])?.[0]||"vault_notiz"]];return`<<WERKZEUG ${n}
${t?`${t}
`:""}---
${r}
>>`};export const systemLokal=(e,{anweisungen:n="",nurLokal:t=!1,frage:r=""}={})=>["Du bist die KI in JOPML Nexus. Antworte auf Deutsch, klar und vollständig, in Markdown.","Behaupte nie, etwas gespeichert, gesucht oder erledigt zu haben, wenn kein ERGEBNIS das belegt.",t?"Du hast kein Internet. Nenne Zahlen, Preise und Gesetze als ungeprüft.":"",/\b(app|website|webseite|seite|spiel|rechner|programm\w*|html|code)\b/i.test(r)?"Sollst du eine App, Seite oder ein Spiel bauen, gib eine vollständige HTML-Datei in einem ```html Block.":"",e.length?`
Du kannst diese Werkzeuge benutzen:
${e.map(([i,a])=>`- ${i}: ${a}`).join(`
`)}

Passt ein Werkzeug zur Nachricht, antworte NUR mit dem Aufruf, genau in dieser Form (ohne HTML, ohne Erklärung):
${g(e)}
Passt keines, antworte normal.`:"",n?`
Immer befolgen:
${n.slice(0,600)}`:""].filter(Boolean).join(`
`).slice(0,3200),LIEST=["recherche","vault_lesen","projekt_lesen","uebersicht","helfer"];const u=/haus\b|wohnungen?\b|grundstück|statik|trag|garten|carport|garage|pool|geschoss|etage|stockwerk|dach|fassade|entwurf/i;export const befehlsHilfe=(e,n,t)=>!t||u.test(n)?e:e.split(`
`).filter((r,i)=>i===0||/^\{"do":"(raum|wandlaenge|tuer|moebel|umbenennen|loeschen)/.test(r)).join(`
`),kaputt=({text:e,aufrufe:n},t)=>n.some(r=>!t.includes(r.name))||!n.length&&(!e||/WERKZEUG|^\s*\{\s*"(name|tool|werkzeug)"/i.test(e))||!n.length&&t.length>0&&/\bich habe\b[^.!?\n]{0,80}\b(erstellt|gespeichert|angelegt|eingetragen|geändert|hinzugefügt|gelöscht|geteilt)\b/i.test(e);
