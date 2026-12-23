# Werkzeuge gegen den KI-Look (Anti-Slop)

| Werkzeug | Wofür | Lizenz | Für eine Seite ohne Build |
|---|---|---|---|
| Unslop https://github.com/heydamir/unslop | findet KI-Muster und repariert in Durchgängen | CC BY 4.0, Urheber nennen | ja, auch reines HTML und CSS |
| UI UX Pro Max https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | Audit und 30 Stile | MIT | ja, als Nachschlagewerk |
| stack-diagram https://github.com/caru-ini/stack-diagram | ein Satz wird Architekturbild mit Logos | MIT | ja |
| Astryx https://github.com/meta/astryx | Designsystem von Meta, Themes als CSS-Variablen | MIT, Beta | nein, braucht React 19 |
| pixelfx https://github.com/patch-gg/pixelfx | 244 Pixel-Effekte für Spiele | MIT | nur für Spiele |
| SuperDesign https://superdesign.dev/library | Stil-Prompts | Code AGPLv3 mit Ausnahmen | nur als Idee |
| Neuform | Stile als DESIGN.md | nicht geprüft | nur als Idee |
| Efferd https://efferd.com | fertige React-Blöcke | nicht geprüft | nur als Vorbild |
| Impeccable https://github.com/pbakaus/impeccable | Design-Kritik und Befehle zum Nachschärfen | Apache-2.0 | ja |
| Taste https://github.com/Leonxlnx/taste-skill | Geschmacksregeln gegen generische Seiten | MIT | ja |
| Hairline https://github.com/lucasmarkes/hairline | Linien-Animationen, die der Maus folgen, als eine HTML-Datei (`npx skills add lucasmarkes/hairline`) | MIT | ja |
| 21st.dev Magic MCP https://github.com/21st-dev/magic-mcp | über 12.000 UI-Bausteine suchen, API-Schlüssel nötig | ISC | nein, React |
| LukeW MCP https://lukew.com/MCP | Gestaltungsrat als eigener Connector | nicht geprüft | optional |

## Unslop installieren (Claude Code)
`claude plugin install unslop --marketplace heydamir/unslop`, danach zum Beispiel `/unslop this dashboard`. Es zeigt erst Befund und Richtung, bevor es etwas ändert.

## Ablauf, der in den Videos funktioniert
1. Nur analysieren, noch nichts ändern.
2. Richtung aus der eigenen Marke: Akzent, dunkle Fläche, Schrift, Eckenradius.
3. In Durchgängen umbauen: Abstand, Farbe, Icons, Texte, Schrift, Layout, Details, Bewegung.
4. Funktionen testen: Navigation, Knöpfe, Aufklappen, Handy-Menü.
