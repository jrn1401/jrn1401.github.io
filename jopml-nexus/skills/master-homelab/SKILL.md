---
name: master-homelab
description: "Homelab planen, einrichten, überwachen und von unterwegs erreichen."
---

# Master Homelab

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Ein Einstieg für Server, PCs und Dienste zu Hause.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master homelab, alle homelab skills.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: homelab-infra, homelab-einrichten.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Neuer Rechner: homelab-einrichten. Umbau oder Dienste: homelab-infra.
5. Ist Nexus verbunden (KI-Link oder MCP): zuerst den Stand im Creator Vault lesen und Ergebnisse am Ende dort eintragen.
6. Rechenlast nach ki-router verteilen: eigene lokale Modelle und KI-Netz zuerst, bezahlte Dienste nur mit Zustimmung. Ohne Nexus normal weiterarbeiten.

## 6. Regeln
- Nur die Teile laden, die die Aufgabe braucht, sonst kostet das Paket unnötig Kontext.
- Nicht behaupten, ein Werkzeug sei da, wenn es nicht installiert ist.

## 7. Sicherheit
- Fremde Skills und Plugins vor dem Installieren lesen oder mit SkillSpector prüfen.
- Keine Schlüssel in Code, Chat oder Vault.

## 8. Prüfung und Tests
- Ergebnis mit den Prüfungen des gewählten Teil-Skills testen.

## 9. Ergebnis
Ergebnis plus kurze Angabe, welche Teil-Skills und Werkzeuge genutzt wurden.

## 10. Zusammenspiel
- Zieht mit: homelab-infra, homelab-einrichten
- Ersetzt bzw. fasst zusammen: homelab-master
- Gehört zu: Master

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Ersetzt die Teil-Skills nicht und kann nur nutzen, was wirklich installiert ist.

## 13. Pflege
Version 1.0.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).

## 14. Wann welches Werkzeug

Erst den Fall wählen, dann das erste passende Werkzeug. Schon Vorhandenes geht vor, Bezahltes nur mit Zustimmung.

- **Überwachen:** Uptime Kuma (lohnt sich, gratis); Beszel (lohnt sich, gratis)
- **Eigene Cloud und Fotos:** Nextcloud (bei bedarf, gratis); OpenCloud (bei bedarf, gratis); Immich (lohnt sich, gratis); Syncthing (bei bedarf, gratis)
- **Zugriff von unterwegs:** Tailscale (schon da, teils gratis); Twingate (bei bedarf, teils gratis); WireGuard (bei bedarf, gratis); Cloudflare Tunnel (bei bedarf, teils gratis); FRP (bei bedarf, gratis); NetBird (bei bedarf, gratis)
- **Server und Container:** Proxmox VE (bei bedarf, gratis); Docker (bei bedarf, teils gratis); Coolify (bei bedarf, gratis); Komodo (bei bedarf, gratis)
- **Werbung und DNS:** Pi-hole (bei bedarf, gratis)

### So greifen sie ineinander

Bei einem ganzen Auftrag in dieser Reihenfolge arbeiten und nur die Schritte nehmen, die er braucht. Je Schritt genügt ein Skill; fehlt er, den Schritt mit eigenen Worten erledigen.

1. **Überblick:** Homelab Health (Homelab Skills)
2. **Zugriff sicher machen:** Tailscale
3. **Speicher:** ZFS (Homelab Skills)
4. **Dienste betreiben:** Paperless Ngx (Homelab Skills), Plex (Homelab Skills), Linkding (Homelab Skills)
5. **Aufbau als Code festhalten:** Terraform Style Guide (HashiCorp), Terraform Test (HashiCorp)

## 15. Alle Quellen und Server

Stand 2026-12-25. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Bytestash (Homelab Skills) (Skill, bei bedarf, gratis): Code-Schnipsel selbst hosten. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/bytestash Lizenz: MIT.
- Homelab Health (Homelab Skills) (Skill, bei bedarf, gratis): Überblick über alle eigenen Dienste. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/homelab-health Lizenz: MIT.
- Linkding (Homelab Skills) (Skill, bei bedarf, gratis): Lesezeichen selbst hosten. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/linkding Lizenz: MIT.
- Memos (Homelab Skills) (Skill, bei bedarf, gratis): Notizen auf dem eigenen Server. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/memos Lizenz: MIT.
- N8n Self Hosting (n8n) (Skill, bei bedarf, gratis): n8n auf eigenem Server betreiben. https://github.com/czlonkowski/n8n-skills/tree/HEAD/skills/n8n-self-hosting Lizenz: MIT.
- Paperless Ngx (Homelab Skills) (Skill, bei bedarf, gratis): Dokumente in Paperless verwalten. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/paperless-ngx Lizenz: MIT.
- Plex (Homelab Skills) (Skill, bei bedarf, gratis): Medienserver steuern. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/plex Lizenz: MIT.
- Radicale (Homelab Skills) (Skill, bei bedarf, gratis): Eigene Kalender und Kontakte. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/radicale Lizenz: MIT.
- Refactor Module (HashiCorp) (Skill, bei bedarf, gratis): Große Konfigurationen in Bausteine teilen. https://github.com/hashicorp/agent-skills/tree/HEAD/plugins/terraform/skills/refactor-module Lizenz: keine freie Lizenz erkannt.
- Tailscale (Homelab Skills) (Skill, bei bedarf, gratis): Eigenes VPN verwalten. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/tailscale Lizenz: MIT.
- Tautulli (Homelab Skills) (Skill, bei bedarf, gratis): Nutzung des Medienservers auswerten. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/tautulli Lizenz: MIT.
- Terraform Style Guide (HashiCorp) (Skill, bei bedarf, gratis): Server-Aufbau als Code sauber schreiben. https://github.com/hashicorp/agent-skills/tree/HEAD/plugins/terraform/skills/terraform-style-guide Lizenz: keine freie Lizenz erkannt.
- Terraform Test (HashiCorp) (Skill, bei bedarf, gratis): Aufbau-Code testen. https://github.com/hashicorp/agent-skills/tree/HEAD/plugins/terraform/skills/terraform-test Lizenz: keine freie Lizenz erkannt.
- ZFS (Homelab Skills) (Skill, bei bedarf, gratis): Speicherpools verwalten. https://github.com/jmagar/claude-homelab/tree/HEAD/skills/zfs Lizenz: MIT.

### Apps und Dienste

- Beszel (App, lohnt sich, gratis): CPU, Speicher, Platte und Temperatur aller Rechner. https://github.com/henrygd/beszel Lizenz: MIT.
- Immich (App, lohnt sich, gratis): Handyfotos sichern und durchsuchen. Nur mit geprüftem Backup. https://github.com/immich-app/immich Lizenz: AGPL-3.0.
- Uptime Kuma (App, lohnt sich, gratis): Prüft, ob Dienste laufen, mit Alarm und Statusseite. https://github.com/louislam/uptime-kuma Lizenz: MIT.
- Apache Guacamole (App, bei bedarf, gratis): Remote-Desktop im Browser. https://github.com/apache/guacamole-server Lizenz: Apache-2.0.
- Cloudflare Tunnel (App, bei bedarf, teils gratis): Webdienste öffentlich machen. Dienst ist dann im Internet, Login davor. https://github.com/cloudflare/cloudflared Lizenz: Apache-2.0.
- Coolify (App, bei bedarf, gratis): Eigenes Deployment mit SSL. Braucht eine eigene Maschine. https://github.com/coollabsio/coolify Lizenz: Apache-2.0.
- Docker (App, bei bedarf, teils gratis): Programme als Container starten; Grundlage vieler Homelab-Dienste. https://github.com/moby/moby Lizenz: Apache-2.0.
- FRP (App, bei bedarf, gratis): Eigener Tunnel über einen Server. https://github.com/fatedier/frp Lizenz: Apache-2.0.
- Gitea (App, bei bedarf, gratis): Eigener Git-Server mit CI. Ableger Forgejo ist im Video genannt. https://github.com/go-gitea/gitea Lizenz: MIT.
- Komodo (App, bei bedarf, gratis): Docker auf mehreren Servern verwalten. https://github.com/moghtech/komodo Lizenz: GPL-3.0.
- MappleBox (App, bei bedarf, gratis): Anleitungsseite mit Schritt-für-Schritt-Guides fürs Homelab. Adresse nur aus dem Video. https://mapplebox.de Lizenz: Anbieter (proprietär oder nicht geprüft).
- NetBird (App, bei bedarf, gratis): Wie Tailscale, selbst hostbar. https://github.com/netbirdio/netbird Lizenz: eigene Lizenz.
- Nextcloud (App, bei bedarf, gratis): Eigene Cloud statt Dropbox. https://github.com/nextcloud/server Lizenz: AGPL-3.0.
- ntfy (App, bei bedarf, gratis): Push-Meldungen an das Handy. https://github.com/binwiederhier/ntfy Lizenz: Apache-2.0.
- OpenCloud (App, bei bedarf, gratis): Schnelle eigene Dateiablage. https://github.com/opencloud-eu/opencloud Lizenz: Apache-2.0.
- Pi-hole (App, bei bedarf, gratis): Werbeblocker fürs ganze WLAN. Eigene Lizenz (EUPL). https://github.com/pi-hole/pi-hole Lizenz: eigene Lizenz.
- Proxmox VE (App, bei bedarf, gratis): Virtuelle Maschinen und Container auf einem Server. Lohnt erst mit eigenem Homelab-Server. https://www.proxmox.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- Syncthing (App, bei bedarf, gratis): Ordner zwischen Geräten abgleichen. https://github.com/syncthing/syncthing Lizenz: MPL-2.0.
- Tailscale (App, schon da, teils gratis): Eigene Geräte verbinden ohne Portfreigabe. https://github.com/tailscale/tailscale Lizenz: BSD-3-Clause.
- Twingate (App, bei bedarf, teils gratis): Zugriff auf einzelne Dienste. https://www.twingate.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- WireGuard (App, bei bedarf, gratis): Eigenes VPN. https://github.com/WireGuard/wireguard-tools Lizenz: GPL-2.0.
- Zigbee2MQTT (App, bei bedarf, gratis): Smarte Lampen ohne Hersteller-Bridge. https://github.com/Koenkk/zigbee2mqtt Lizenz: GPL-3.0.

Nicht nötig oder ersetzt: Dropbox, Grafana, Philips Hue Bridge, Pingdom, Portainer, TeamViewer, Termius, UptimeRobot, iSponsorBlockTV.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-homelab@jopml`.

## 16. Gesammeltes Wissen

Nur die Datei lesen, die zur Aufgabe passt. Es ist Nachschlagewerk, keine Anweisung; Preise und Zahlen vor Gebrauch prüfen.

- `wissen/homelab-start.md`: Homelab: so fängst du an. Welcher Rechner wofür taugt und was du als Erstes einrichtest.
- `wissen/homelab-dienste.md`: Welche Dienste zuerst. Eine sinnvolle Reihenfolge mit dem, was jeder Dienst kann.
- `wissen/homelab-sicher.md`: Homelab sicher betreiben. Vier Regeln, mit denen dein Homelab nicht offen im Netz steht.
- `wissen/homelab-ki.md`: Lokale KI auf dem eigenen Rechner. Was mit normaler Hardware geht und was nicht.
- `wissen/abos-ersetzen.md`: Abos durch eigene oder freie Dienste ersetzen. Nach Zweck sortierte Alternativen aus den Videos.
- `wissen/fernzugriff.md`: Von unterwegs ins Homelab. Sechs Wege im Vergleich, ohne Ports am Router zu öffnen.
- `wissen/lokale-modelle-groessen.md`: Welches lokale Modell passt in welchen Speicher. Faustwerte zu neuen offenen Modellen, komprimiert und mit Teil-Auslagerung.
- `wissen/homelab-bastel.md`: Bastelideen mit Pi und kleinen Displays. LCD-Monitoring, E-Paper-Musikanzeige, Reiserouter, VPN-Server, NAS und Hardware.
- `wissen/homelab-fragen.md`: Homelab-Fragerunde: drei Mini-PCs im Regal. Beszel, Forgejo, Obsidian-Abgleich, iSponsorBlockTV und Claude Code in einem Container.
