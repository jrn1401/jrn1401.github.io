// Speicherziele von Nexus: eine Schnittstelle für „wo liegt es, ist es an, wie voll ist es“.
// Arten: device (PC, Laptop, Homelab, kleiner Server, auch eine Cloud-VM mit dem Linux-Dienst) und server (Nexus, begrenzte Zwischenablage).
// Eine neue Art (z. B. ein Cloud-Speicher) braucht hier nur einen Eintrag in listTargets und einen Weg zum Hochladen.

export function listTargets(overview, info) {
  const devices = (overview?.devices || []).map((d) => ({ id: d.id, kind: "device", name: d.name, online: !!d.online, used: Number(d.used_bytes || 0), limit: d.max_gb * 1073741824, main: info?.main === d.id }));
  const s = info?.server;
  return [...devices, { id: "server", kind: "server", name: "Nexus-Server", online: true, used: Number(s?.used_bytes || 0), limit: !s || s.limit_mb < 0 ? null : s.limit_mb * 1048576, main: info?.main === "server" }];
}

/** Wohin neue Dateien gehen: Hauptziel, wenn es an ist; sonst ein anderes eigenes Gerät, das an ist; sonst das Hauptziel über den Server. */
export function pickTarget(targets) {
  const main = targets.find((t) => t.main);
  if (main?.kind === "server") return main;
  const devices = targets.filter((t) => t.kind === "device");
  return (main?.online && main) || devices.find((d) => d.online) || main || devices[0] || targets.find((t) => t.kind === "server");
}
