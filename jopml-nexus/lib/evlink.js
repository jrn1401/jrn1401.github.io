// Eigenes Projekt (nx_projects, z. B. aus dem Eventfrog-Abruf) ↔ Event im Control Center.
// Die Verknüpfung steht am Event (metadata.nx_project_id), weil der Abruf die Projekt-Metadaten neu schreibt.
import { sb, q } from "./api.js";
export async function linkedEvents() {
  const rows = await q(sb.from("cc_events").select("id,name,metadata").not("metadata->>nx_project_id", "is", null)).catch(() => []);
  return new Map(rows.map((e) => [e.metadata.nx_project_id, e]));
}
