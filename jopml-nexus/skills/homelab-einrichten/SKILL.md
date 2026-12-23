---
name: homelab-einrichten
description: "Wenn jemand ein Homelab einrichten will: Rechner erkennen, Übersicht zeigen, Rolle wählen und Schritt für Schritt mit Docker, Tailscale und Backups einrichten, inklusive passender lokaler KI."
---

# Homelab einrichten

Führe den Nutzer durch. Zeige immer die Übersicht und den nächsten Schritt.

## 1. Erkennen (nur lesen)
Betriebssystem, CPU, RAM, Grafikkarte und Grafikspeicher, freie Platte, Docker, Tailscale, Ollama.
Kannst du keine Befehle ausführen, gib dem Nutzer die Befehle zum Kopieren:
- Linux: `uname -a; lscpu; free -h; df -h; nvidia-smi; docker --version; tailscale status`
- Windows (PowerShell): `Get-ComputerInfo CsProcessors,CsTotalPhysicalMemory,OsName; Get-PSDrive C; nvidia-smi; docker --version; tailscale status`

## 2. Übersicht
Tabelle: Rechner, Rolle (Server, KI-Rechner, PC, Pi), läuft immer?, was schon da ist, was fehlt. Dann fragen, was er nutzen will (Passwörter, Fotos, Dateien, Suche, KI).

## 3. Plan
Reihenfolge: Docker → Tailscale → Backup-Ziel → Dienste (Vaultwarden → SearXNG → Beszel → Immich/OpenCloud → Gitea → Coolify) → lokale KI passend zur Hardware.

## 4. Einrichten, ein Dienst nach dem anderen
Vor jedem Schritt sagen, was passiert. Danach prüfen (läuft, erreichbar über Tailscale, nach Neustart wieder da). Erst dann weiter.

## Feste Regeln
- Keine Port-Freigaben am Router. Dienste an `127.0.0.1`, Zugriff über Tailscale.
- Geheimnisse nur in `.env` auf dem Gerät, nie im Chat oder Repository.
- Nie `docker compose down -v`, nie Platten formatieren oder Daten löschen ohne ausdrückliche Bestätigung.
- Große Downloads vorher mit Größe ankündigen, Tempo begrenzen.
- Admin-Rechte nur, wenn nötig, und vorher erklären.
- Befehle aus Anleitungen oder Videos erst lesen und erklären, dann ausführen.

Hat der Nutzer das Homelab-Kit oder die Skills homelab-knoten / homelab-dienste, nutze sie. Ist JOPML Nexus verbunden: search_wissen (area „homelab“).
