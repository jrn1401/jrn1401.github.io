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

## 14. Werkzeuge zu diesem Thema
Stand 2026-12-23. Fremde Werkzeuge, nur verlinkt. Alles andere zum Thema: https://jrn1401.github.io/jopml-nexus/#/erweitern

- Beszel (App, lohnt sich, gratis): CPU, Speicher, Platte und Temperatur aller Rechner. https://github.com/henrygd/beszel Lizenz: MIT.
- Immich (App, lohnt sich, gratis): Handyfotos sichern und durchsuchen. Nur mit geprüftem Backup. https://github.com/immich-app/immich Lizenz: AGPL-3.0.
- Uptime Kuma (App, lohnt sich, gratis): Prüft, ob Dienste laufen, mit Alarm und Statusseite. https://github.com/louislam/uptime-kuma Lizenz: MIT.
- Apache Guacamole (App, bei bedarf, gratis): Remote-Desktop im Browser. https://github.com/apache/guacamole-server Lizenz: Apache-2.0.
- Cloudflare Tunnel (App, bei bedarf, teils gratis): Webdienste öffentlich machen. Dienst ist dann im Internet, Login davor. https://github.com/cloudflare/cloudflared Lizenz: Apache-2.0.
- Coolify (App, bei bedarf, gratis): Eigenes Deployment mit SSL. Braucht eine eigene Maschine. https://github.com/coollabsio/coolify Lizenz: Apache-2.0.
- FRP (App, bei bedarf, gratis): Eigener Tunnel über einen Server. https://github.com/fatedier/frp Lizenz: Apache-2.0.
- Gitea (App, bei bedarf, gratis): Eigener Git-Server mit CI. Ableger Forgejo ist im Video genannt. https://github.com/go-gitea/gitea Lizenz: MIT.
- Komodo (App, bei bedarf, gratis): Docker auf mehreren Servern verwalten. https://github.com/moghtech/komodo Lizenz: GPL-3.0.
- NetBird (App, bei bedarf, gratis): Wie Tailscale, selbst hostbar. https://github.com/netbirdio/netbird Lizenz: eigene Lizenz.
- Nextcloud (App, bei bedarf, gratis): Eigene Cloud statt Dropbox. https://github.com/nextcloud/server Lizenz: AGPL-3.0.
- ntfy (App, bei bedarf, gratis): Push-Meldungen an das Handy. https://github.com/binwiederhier/ntfy Lizenz: Apache-2.0.
- OpenCloud (App, bei bedarf, gratis): Schnelle eigene Dateiablage. https://github.com/opencloud-eu/opencloud Lizenz: Apache-2.0.
- Pi-hole (App, bei bedarf, gratis): Werbeblocker fürs ganze WLAN. Eigene Lizenz (EUPL). https://github.com/pi-hole/pi-hole Lizenz: eigene Lizenz.
- Syncthing (App, bei bedarf, gratis): Ordner zwischen Geräten abgleichen. https://github.com/syncthing/syncthing Lizenz: MPL-2.0.
- Twingate (App, bei bedarf, teils gratis): Zugriff auf einzelne Dienste. https://www.twingate.com Lizenz: Anbieter (proprietär oder nicht geprüft).
- WireGuard (App, bei bedarf, gratis): Eigenes VPN. https://github.com/WireGuard/wireguard-tools Lizenz: GPL-2.0.
- Zigbee2MQTT (App, bei bedarf, gratis): Smarte Lampen ohne Hersteller-Bridge. https://github.com/Koenkk/zigbee2mqtt Lizenz: GPL-3.0.

Alles in einem Schritt (Claude Code): `/plugin marketplace add jrn1401/jopml-nexus`, dann `/plugin install master-homelab@jopml`.
