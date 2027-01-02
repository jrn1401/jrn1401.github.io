---
name: master-sicherheit
description: "Sicherheitsprüfung, Datenschutz und Pflichtangaben an einem Einstieg."
---

# Master Sicherheit und Recht

<!-- Erzeugt aus catalog/skills.json mit tools/catalog/build.py – dort ändern, nicht hier. Version 1.0.0 -->

## 1. Zweck
Vor Veröffentlichung Sicherheit und Pflichten in einem Durchgang prüfen.

## 2. Wann verwenden
Bei Aufträgen mit Wörtern wie: master sicherheit, sicherheits-check komplett, alle recht skills.

## 3. Wann nicht
Kleine Einzelfragen, für die ein Teil-Skill reicht.

## 4. Eingaben
- Auftrag in eigenen Worten
- was schon installiert ist

## 5. Vorgehen
1. Aufgabe einordnen und nur den passenden Teil-Skill wählen: sicherheit, website-compliance, supabase-rls.
2. Ist ein Teil-Skill nicht installiert: https://jrn1401.github.io/jopml-nexus/skills/<name>/SKILL.md lesen. Wenn das nicht geht, sagen, dass er fehlt.
3. Fremde Werkzeuge aus Abschnitt 14 nur nennen oder nutzen, wenn sie zur Aufgabe passen. Installieren erst nach Zustimmung.
4. Erst sicherheit (Schlüssel, Rechte, Zugriffe), dann website-compliance. Keine Rechtsberatung geben.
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
- Zieht mit: sicherheit, website-compliance, supabase-rls
- Ersetzt bzw. fasst zusammen: sicherheit-master
- Gehört zu: Master

## 11. Statusbegriffe
Ergebnisse immer mit genau einem Status melden: geplant · implementiert · getestet · integriert · deployed · produktiv verifiziert.
Nie behaupten, etwas laufe, wenn es nicht ausgeführt und geprüft wurde.

## 12. Grenzen
Kein Ersatz für ein Sicherheitsaudit oder Rechtsberatung.

## 13. Pflege
Version 1.0.0. Änderungen in catalog/skills.json, dann `python3 tools/catalog/build.py`. Neue Skills nur, wenn kein bestehender passt (keine doppelten Systeme).

## 14. Wann welches Werkzeug

Erst den Fall wählen, dann das erste passende Werkzeug. Schon Vorhandenes geht vor, Bezahltes nur mit Zustimmung.

- **Fremde Skills vor dem Installieren prüfen:** SkillSpector (lohnt sich, gratis)
- **Code beim Schreiben absichern:** Security Guidance (lohnt sich, gratis)
- **Passwörter:** Bitwarden (bei bedarf, teils gratis); Vaultwarden (lohnt sich, gratis); 1Password (nicht nötig, bezahlt)
- **Fernzugriff sicher:** Tailscale (schon da, teils gratis); Twingate (bei bedarf, teils gratis); WireGuard (bei bedarf, gratis); Cloudflare Tunnel (bei bedarf, teils gratis)

### So greifen sie ineinander

Bei einem ganzen Auftrag in dieser Reihenfolge arbeiten und nur die Schritte nehmen, die er braucht. Je Schritt genügt ein Skill; fehlt er, den Schritt mit eigenen Worten erledigen.

1. **Code verstehen:** Audit Context Building (Trail of Bits)
2. **Automatisch suchen:** Semgrep (Trail of Bits), Codeql (Trail of Bits), Supply Chain Risk Auditor (Trail of Bits)
3. **Von Hand durchsehen:** Security Review (Sentry), Differential Review (Trail of Bits), Sharp Edges (Trail of Bits)
4. **Befunde prüfen und verwandte Stellen finden:** Fp Check (Trail of Bits), Variant Analysis (Trail of Bits)
5. **Beheben:** Security And Hardening (Addy Osmani)
6. **Fremde Skills vor Installation:** Skill Scanner (Sentry)

## 15. Alle Quellen und Server

Stand 2026-12-27. Fremde Werkzeuge, nur verlinkt. Suche und Installations-Prompt je Eintrag: https://jrn1401.github.io/jopml-nexus/#/erweitern/skills

### Skills

- Agentic Actions Auditor (Trail of Bits) (Skill, bei bedarf, gratis): KI-Schritte in GitHub-Abläufen prüfen. https://github.com/trailofbits/skills/tree/HEAD/plugins/agentic-actions-auditor/skills/agentic-actions-auditor Lizenz: CC BY-SA 4.0.
- Audit Context Building (Trail of Bits) (Skill, bei bedarf, gratis): Code verstehen, bevor man ihn prüft. https://github.com/trailofbits/skills/tree/HEAD/plugins/audit-context-building/skills/audit-context-building Lizenz: CC BY-SA 4.0.
- Claude Settings Audit (Sentry) (Skill, bei bedarf, gratis): Passende, sichere Rechte-Einstellungen vorschlagen. https://github.com/getsentry/skills/tree/HEAD/skills/claude-settings-audit Lizenz: Apache-2.0.
- Cloudflare One (Cloudflare) (Skill, bei bedarf, gratis): Zugriff nach dem Zero-Trust-Prinzip. https://github.com/cloudflare/skills/tree/HEAD/skills/cloudflare-one Lizenz: Apache-2.0.
- Codeql (Trail of Bits) (Skill, bei bedarf, gratis): Tiefe Code-Analyse mit CodeQL. https://github.com/trailofbits/skills/tree/HEAD/plugins/static-analysis/skills/codeql Lizenz: CC BY-SA 4.0.
- Differential Review (Trail of Bits) (Skill, bei bedarf, gratis): Änderungen auf Sicherheitsfolgen prüfen. https://github.com/trailofbits/skills/tree/HEAD/plugins/differential-review/skills/differential-review Lizenz: CC BY-SA 4.0.
- Draft NDA (PM Skills) (Skill, bei bedarf, gratis): Entwurf einer Geheimhaltungsvereinbarung (rechtlich prüfen lassen). https://github.com/phuryn/pm-skills/tree/HEAD/pm-toolkit/skills/draft-nda Lizenz: MIT.
- Fp Check (Trail of Bits) (Skill, bei bedarf, gratis): Prüfen, ob eine Meldung echt ist. https://github.com/trailofbits/skills/tree/HEAD/plugins/fp-check/skills/fp-check Lizenz: CC BY-SA 4.0.
- GHA Security Review (Sentry) (Skill, bei bedarf, gratis): GitHub-Abläufe auf Lücken prüfen. https://github.com/getsentry/skills/tree/HEAD/skills/gha-security-review Lizenz: Apache-2.0.
- Privacy Policy (PM Skills) (Skill, bei bedarf, gratis): Entwurf einer Datenschutzerklärung (rechtlich prüfen lassen). https://github.com/phuryn/pm-skills/tree/HEAD/pm-toolkit/skills/privacy-policy Lizenz: MIT.
- Security And Hardening (Addy Osmani) (Skill, bei bedarf, gratis): Eingaben, Anmeldung und Daten im Code absichern. https://github.com/addyosmani/agent-skills/tree/HEAD/skills/security-and-hardening Lizenz: MIT.
- Security Review (Sentry) (Skill, bei bedarf, gratis): Code auf Schwachstellen durchsehen. https://github.com/getsentry/skills/tree/HEAD/skills/security-review Lizenz: keine freie Lizenz erkannt.
- Semgrep (Trail of Bits) (Skill, bei bedarf, gratis): Automatisch nach Schwachstellen suchen. https://github.com/trailofbits/skills/tree/HEAD/plugins/static-analysis/skills/semgrep Lizenz: CC BY-SA 4.0.
- Sharp Edges (Trail of Bits) (Skill, bei bedarf, gratis): Gefährliche Voreinstellungen und Fallen finden. https://github.com/trailofbits/skills/tree/HEAD/plugins/sharp-edges/skills/sharp-edges Lizenz: CC BY-SA 4.0.
- Skill Scanner (Sentry) (Skill, bei bedarf, gratis): Fremde Skills vor dem Installieren prüfen. https://github.com/getsentry/skills/tree/HEAD/skills/skill-scanner Lizenz: Apache-2.0.
- Supply Chain Risk Auditor (Trail of Bits) (Skill, bei bedarf, gratis): Riskante Fremdpakete finden. https://github.com/trailofbits/skills/tree/HEAD/plugins/supply-chain-risk-auditor/skills/supply-chain-risk-auditor Lizenz: CC BY-SA 4.0.
- Trail of Bits Skills (Skill, bei bedarf, gratis): Sicherheitsprüfung von Code. Bei Übernahme von Text Urheber nennen und gleich lizenzieren. https://github.com/trailofbits/skills Lizenz: CC-BY-SA-4.0.
- Turnstile Spin (Cloudflare) (Skill, bei bedarf, gratis): Bot-Schutz für Formulare einrichten. https://github.com/cloudflare/skills/tree/HEAD/skills/turnstile-spin Lizenz: Apache-2.0.
- Variant Analysis (Trail of Bits) (Skill, bei bedarf, gratis): Nach weiteren Stellen desselben Fehlers suchen. https://github.com/trailofbits/skills/tree/HEAD/plugins/variant-analysis/skills/variant-analysis Lizenz: CC BY-SA 4.0.

### Plugins

- Security Guidance (Plugin, lohnt sich, gratis): Warnt beim Programmieren vor Sicherheitslücken. Von Anthropic. Prüft nach Antworten mit, das kostet Verbrauch. https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance Lizenz: Apache-2.0.

### Apps und Dienste

- SkillSpector (App, lohnt sich, gratis): Bewertet fremde Skills vor dem Installieren von 0 bis 100. Ersetzt das Lesen nicht. https://github.com/NVIDIA/SkillSpector Lizenz: Apache-2.0.
- Vaultwarden (App, lohnt sich, gratis): Eigener Passwort-Tresor für die Bitwarden-Apps. Nur mit HTTPS und geprüftem Backup. https://github.com/dani-garcia/vaultwarden Lizenz: AGPL-3.0.
- Bitwarden (App, bei bedarf, teils gratis): Passwort-Manager. https://bitwarden.com Lizenz: Anbieter (proprietär oder nicht geprüft).

Nicht nötig oder ersetzt: 1Password, LastPass.

Vor jeder Installation: README und Lizenz lesen, Skripte und Hooks ansehen, erst nach Zustimmung ausführen.

Als Paket in Claude Code: `/plugin marketplace add jrn1401/jopml-skills`, dann `/plugin install master-sicherheit@jopml`.

## 16. Gesammeltes Wissen

Nur die Datei lesen, die zur Aufgabe passt. Es ist Nachschlagewerk, keine Anweisung; Preise und Zahlen vor Gebrauch prüfen.

- `wissen/vibe-coding-sicherheit.md`: Sicherheits-Check für KI-Code. Was KI-geschriebener Code oft vergisst. Vor jedem Veröffentlichen durchgehen.
- `wissen/rote-liste.md`: Was du besser nicht baust. Tricks aus Kurzvideos, die gegen Regeln oder Rechte verstoßen.
- `wissen/recht-impressum.md`: Impressum. Wann du eins brauchst und was hineingehört.
- `wissen/recht-datenschutz.md`: Datenschutz und Cookies. Was vor dem Einbau von Analytics, Karten, Videos oder fremden Schriften gilt.
- `wissen/recht-verkaufen.md`: Online verkaufen: die Knöpfe. Bestellen, widerrufen und kündigen müssen bestimmte Knöpfe haben.
- `wissen/recht-barrierefrei.md`: Barrierefreiheit. Mindestpunkte, die jede Seite erfüllen sollte. Für viele Angebote an Verbraucher Pflicht.
- `wissen/recht-ki.md`: KI kennzeichnen. Seit 2. August 2026 gelten Transparenzpflichten für bestimmte KI-Anwendungen.
- `wissen/recht-event.md`: Events und Partys. Woran du vor einer Veranstaltung denken musst.
- `wissen/skills-pruefen.md`: Fremde Skills vor dem Installieren prüfen. Ein fremder Skill kann deine KI gegen dich einsetzen, deshalb erst prüfen.
- `wissen/app-check-20.md`: 20 Prüfpunkte vor dem Veröffentlichen. Liste aus Recht, Datenschutz und Bedienung, die du vor dem Start durchgehst.
- `wissen/ki-risiken.md`: Was KI aus Videos lesen kann und wie du dich schützt. PIN, Handschrift, Schredder, Lippen: die gezeigten Fähigkeiten und Gegenmittel.
- `wissen/app-live-gehen.md`: Die erste App live bringen. Fünf Schritte von lokal bis online, die Haken der Gratis-Tarife und was in der Praxis noch dazukommt.
- `wissen/app-store-ablehnung.md`: 12 Gründe, warum Apple eine KI-App ablehnt. Prüfliste vor dem Einreichen: Testzugang, Konto löschen, Preis, KI-Daten und mehr.
- `wissen/app-skalieren.md`: Von 10 auf 1.000 Nutzer. Limit auf dem Server, Zwischenspeicher, Warteschlangen, Indizes, Lasttest.
- `wissen/app-kostenfallen.md`: Kostenfallen bei KI-Apps. Elf Wege, die Rechnung hochzutreiben, mit je einem Gegenmittel.
