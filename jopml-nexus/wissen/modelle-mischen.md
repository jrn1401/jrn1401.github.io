# Großes Modell nur als Berater

- Arbeitsmodell wählen, zum Beispiel `/model sonnet`.
- Mit `/advisor` ein stärkeres Modell als Berater dazunehmen. Es springt beim Planen, bei hartnäckigen Fehlern und bei der Schlusskontrolle ein.
- Für Nebenarbeiten (Suchen, Lesen) kann ein kleines Modell laufen: in den Einstellungen unter `env` die Variable `CLAUDE_CODE_SUBAGENT_MODEL` setzen.
- Dauerhaft geht das auch in `settings.json`: `{"model":"sonnet","advisorModel":"opus","env":{"CLAUDE_CODE_SUBAGENT_MODEL":"haiku"}}`.
- **Achtung:** Laut Doku (gelesen am 23.12.2026) ist der Advisor abgekündigt und wird am 5. Januar 2027 abgeschaltet (Enterprise über AWS und Cloud-Plattformen am 20. Januar). Weiter geht es nur mit `CLAUDE_CODE_ENABLE_DEPRECATED_ADVISOR=1`.
- Was bleibt: kleines Arbeitsmodell, Nebenarbeiten auf Haiku, für schwere Stellen kurz mit `/model` auf das große Modell wechseln.

## Quellen
- Advisor: https://code.claude.com/docs/en/advisor

## Zweite KI als Prüfer
Eine KI findet eigene Fehler schlecht. Eine baut, eine andere prüft. Für Claude Code gibt es dafür das offizielle Plugin von OpenAI (Apache-2.0): https://github.com/openai/codex-plugin-cc

    /plugin marketplace add openai/codex-plugin-cc
    /plugin install codex@openai-codex
    /reload-plugins
    /codex:setup

Befehle: `/codex:review`, `/codex:adversarial-review`, `/codex:rescue`. Es braucht ein ChatGPT-Konto oder einen OpenAI-Schlüssel und Node ab 18.18. Der Code geht dabei an OpenAI. Die automatische Prüfschleife („review gate“) ist standardmäßig aus und kann Limits schnell aufbrauchen.

