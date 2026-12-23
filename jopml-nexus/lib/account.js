// Konto endgültig löschen (verlangen auch die App-Stores). Erst Dateien und Daten, dann das Anmeldekonto.
import { sb, rpc } from "./api.js";
import { formModal } from "./ui.js";

export function deleteAccountDialog() {
  formModal("Konto endgültig löschen", [
    { name: "word", label: "Das lässt sich nicht rückgängig machen. Tippe LÖSCHEN, um dein Konto und alle Daten zu entfernen.", required: true, max: 20 },
  ], async (v) => {
    if (v.word.trim().toUpperCase() !== "LÖSCHEN") throw new Error("Bitte tippe genau LÖSCHEN.");
    let abo = {};
    try { abo = (await rpc("nx_my_billing")) || {}; } catch { /* Abos noch nicht eingerichtet */ }
    if (abo.running) throw new Error("Du hast noch ein laufendes Abo. Bitte kündige es zuerst, sonst wird weiter abgebucht.");
    await import("../views/wsfiles.js").then((m) => m.removeAllMyFiles());
    await rpc("nx_delete_my_data");
    await rpc("jopml_delete_account"); // entfernt das Anmeldekonto; alles Verknüpfte wird mitgelöscht
    await sb.auth.signOut({ scope: "local" }).catch(() => {});
    localStorage.clear();
    location.hash = "";
    location.reload();
  });
}
