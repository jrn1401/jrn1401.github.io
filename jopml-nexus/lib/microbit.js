export function parseMeldung(n){const t=n.indexOf("NXMB ");if(t<0)return null;try{const e=JSON.parse(n.slice(t+5));return e&&typeof e=="object"?e:null}catch{return null}}export function schreibBefehle(n){const t=String(n).replace(/\r\n?/g,`
`).replace(/[\u{10000}-\u{10ffff}]/gu,""),e=["f=open('main.py','w')"];for(let i=0;i<t.length;i+=64)e.push(`f.write(${JSON.stringify(t.slice(i,i+64))})`);return e.push("f.close()"),e.join(`
`)+`
`}export function ledCode(n,t){const e=Math.min(2e3,Math.max(50,Math.round(Number(t))||400));return`from microbit import *
bilder = [
${n.map(w=>`    "${[0,5,10,15,20].map(u=>w.slice(u,u+5).map(o=>o?"9":"0").join("")).join(":")}",`).join(`
`)}
]
print('NXMB {"prog":"eigen","text":"Dein LED-Bild laeuft"}')
while True:
    for b in bilder:
        display.show(Image(b))
        sleep(${e})
`}const d=n=>new Promise(t=>setTimeout(t,n));export async function openMicrobit(n,t){if(!navigator.serial)throw new Error("Dieser Browser kann kein USB. Nimm Chrome oder Edge am Rechner.");const e=await navigator.serial.requestPort({filters:[{usbVendorId:3368}]});await e.open({baudRate:115200});const i=e.writable.getWriter(),w=e.readable.getReader(),u=new TextDecoder;let o="",s="",f=!1;(async()=>{try{for(;;){const c=await w.read();if(c.done)break;const a=u.decode(c.value,{stream:!0});s=(s+a).slice(-2e3),o=(o+a).slice(-4e3);let r;for(;(r=o.indexOf(`
`))>=0;)n(o.slice(0,r).trim()),o=o.slice(r+1)}}catch{}f||t?.()})();async function l(c){const a=new TextEncoder().encode(c);for(let r=0;r<a.length;r+=32)await i.write(a.slice(r,r+32)),await d(12)}async function h(c,a){const r=Date.now()+a;for(;Date.now()<r;){if(s.includes(c))return;await d(50)}throw new Error("Das Micro:bit antwortet nicht. Spiel zuerst eines der Programme aus dem Paket auf.")}return{async install(c){await l("\r"),await d(300),s="",await l(""),await h("raw REPL",3e3),s="",await l(schreibBefehle(c)),await l(""),await h(">",2e4);const a=s.includes("Traceback");if(await l(""),await d(200),await l(""),a)throw new Error("Das Speichern auf dem Board hat nicht geklappt. Vielleicht ist der Code zu lang.")},async close(){f=!0,await w.cancel().catch(()=>{}),w.releaseLock(),i.releaseLock(),await e.close().catch(()=>{})}}}
