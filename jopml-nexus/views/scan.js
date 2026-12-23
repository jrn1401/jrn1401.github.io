// Einlass: Ticket-QR mit der Handykamera prüfen. #/scan/<cc|nx>/<eventId> (angemeldet) oder #/einlass/<token> (Helfer).
// Gezählt wird nur, was der Server bestätigt. Ohne Netz wird nichts als gültig angezeigt.
import { rpc } from "../lib/api.js";
import { h, icon, fmtDateTime, fmtNum, errMsg } from "../lib/ui.js";

const RESULT = {
  ok: ["Gültig – einlassen", "#0f7b3f"], used: ["Schon benutzt – nicht einlassen", "#b3261e"], void: ["Storniert – nicht einlassen", "#b3261e"],
  invalid: ["Ungültig – nicht einlassen", "#b3261e"], cancelled: ["Event abgesagt", "#b3261e"], offline: ["Kein Netz – nicht geprüft", "#9a6700"], error: ["Nicht geprüft", "#9a6700"],
};

let jsqrP = null;
const loadJsQr = () => (jsqrP ||= new Promise((res, rej) => {
  if (window.jsQR) return res(window.jsQR);
  const s = document.createElement("script"); s.src = "vendor/jsqr-1.4.0.js"; s.onload = () => res(window.jsQR); s.onerror = () => { jsqrP = null; rej(new Error("Scanner konnte nicht geladen werden.")); };
  document.head.appendChild(s);
}));

export function scanPanel({ kind = null, eventId = null, token = null }) {
  const head = h("div", h("h1", "Einlass"));
  const video = h("video", { playsinline: true, muted: true, style: { width: "100%", maxHeight: "46vh", objectFit: "cover", borderRadius: "12px", background: "#000", display: "none" } });
  const result = h("div", { role: "status", "aria-live": "assertive" });
  const count = h("div.faint", { style: { textAlign: "center" } });
  const camBtn = h("button.btn.primary", { style: { width: "100%", justifyContent: "center", height: "48px" }, onclick: () => (stream ? stop() : start()) }, icon("ticket"), "Kamera starten");
  const manual = h("input.input", { placeholder: "Code eintippen (NXT-…)", "aria-label": "Ticket-Code", autocomplete: "off" });
  const form = h("form.row", { style: { gap: "8px" }, onsubmit: (e) => { e.preventDefault(); if (manual.value.trim()) check(manual.value.trim()).then(() => { manual.value = ""; }); } }, manual, h("button.btn", { type: "submit" }, "Prüfen"));
  const root = h("div.stack", { style: { maxWidth: "460px", margin: "0 auto" } }, head, result, video, camBtn, form, count);
  let stream = null, timer = null, busy = false, lastCode = "", lastAt = 0;

  function show(res, t, extra, retry) {
    const [text, color] = RESULT[res] || RESULT.error;
    result.replaceChildren(h("div", { style: { background: color, color: "#fff", borderRadius: "14px", padding: "20px 16px", textAlign: "center" } },
      h("div", { style: { fontSize: "24px", fontWeight: 700 } }, text),
      t ? h("div", { style: { fontSize: "17px", marginTop: "6px" } }, [`#${t.num}`, t.name, t.category].filter(Boolean).join(" · ")) : null,
      res === "used" && t?.used_at ? h("div", { style: { marginTop: "4px" } }, `Eingelassen ${fmtDateTime(t.used_at)} (${t.used_by || "?"})`) : null,
      extra ? h("div", { style: { marginTop: "6px" } }, extra) : null,
      retry ? h("button.btn", { style: { marginTop: "10px" }, onclick: retry }, "Nochmal prüfen") : null));
  }
  function apply(r) {
    const ev = r.event || {};
    head.replaceChildren(h("h1", "Einlass"), h("p.faint", { style: { margin: 0 } }, [ev.name, ev.date ? fmtDateTime(ev.date) : null, r.door].filter(Boolean).join(" · ")));
    count.textContent = `${fmtNum(r.stats.used)} von ${fmtNum(r.stats.total)} Tickets eingelassen (Stand ${new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })})`;
    if (r.result) { show(r.result, r.ticket); navigator.vibrate?.(r.result === "ok" ? 80 : [80, 60, 80]); }
  }
  const call = (code) => rpc("nx_ticket_scan", { p_code: code, p_kind: kind, p_event: eventId, p_token: token });
  async function check(code) {
    if (busy) return;
    busy = true;
    result.replaceChildren(h("div.banner", h("div", "Prüfe …")));
    try { apply(await call(code)); }
    catch (e) {
      const off = !navigator.onLine || /fetch|network|load failed/i.test(e.message);
      // Bei Netzproblemen ist offen, ob der Server das Ticket schon gebucht hat – das steht dann beim zweiten Versuch da.
      show(off ? "offline" : "error", null, off ? "Netz prüfen, dann erneut. Zeigt es danach „schon benutzt“ mit der Uhrzeit von eben, war es dieser Scan." : /not_shared/.test(e.message) ? "Dieser Helfer-Link ist gesperrt oder abgelaufen." : errMsg(e), () => { busy = false; check(code); });
    } finally { busy = false; }
  }
  function stop() {
    clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); stream = null;
    video.style.display = "none"; camBtn.replaceChildren(icon("ticket"), "Kamera starten");
  }
  async function start() {
    try {
      const detector = "BarcodeDetector" in window ? await window.BarcodeDetector.getSupportedFormats().then((f) => (f.includes("qr_code") ? new window.BarcodeDetector({ formats: ["qr_code"] }) : null)) : null;
      const jsqr = detector ? null : await loadJsQr();
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      video.srcObject = stream; video.style.display = "block"; await video.play();
      camBtn.replaceChildren(icon("x"), "Kamera aus");
      const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });
      const tick = async () => {
        if (!stream) return;
        if (!root.isConnected) return stop();
        let code = null;
        try {
          if (video.videoWidth) {
            if (detector) code = (await detector.detect(video))[0]?.rawValue || null;
            else {
              const s = Math.min(1, 640 / video.videoWidth); canvas.width = video.videoWidth * s; canvas.height = video.videoHeight * s;
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              code = jsqr(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: "dontInvert" })?.data || null;
            }
          }
        } catch { /* einzelnes Bild nicht lesbar */ }
        // Derselbe Code vor der Kamera zählt nur einmal
        if (code && !busy) { if (code !== lastCode || Date.now() - lastAt > 6000) { lastCode = code; lastAt = Date.now(); check(code); } else lastAt = Date.now(); }
        timer = setTimeout(tick, 180);
      };
      tick();
    } catch (e) {
      stop();
      show("error", null, /NotAllowed|Permission/i.test(`${e.name} ${e.message}`) ? "Kamera ist nicht erlaubt. In den Browser-Einstellungen erlauben oder den Code eintippen." : "Kamera nicht verfügbar. Code eintippen geht immer.");
    }
  }
  call(null).then(apply).catch((e) => {
    if (/not_shared/.test(e.message)) { root.replaceChildren(h("div.banner.bad", "Dieser Helfer-Link ist gesperrt oder abgelaufen.")); return; }
    show("error", null, errMsg(e));
  });
  window.addEventListener("hashchange", () => stop(), { once: true });
  return root;
}

export default async function scanView({ args: [kind, id] }) {
  return h("div", h("div.crumb", h("a", { href: "#/projects?gruppe=events" }, "Events"), icon("chevronR"), h("a", { href: `#/events/${id}` }, "Event"), icon("chevronR"), h("span", "Einlass")), scanPanel({ kind, eventId: id }));
}
