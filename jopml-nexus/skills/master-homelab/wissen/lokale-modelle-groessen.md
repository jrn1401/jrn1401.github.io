# Welches lokale Modell passt in welchen Speicher

- Komprimierte Modelle (3 oder 4 Bit) brauchen viel weniger Speicher und verlieren etwas Genauigkeit.
- Mixture-of-Experts-Modelle rechnen je Wort nur mit einem Teil ihrer Größe.

| Arbeitsspeicher | Vorschlag aus den Videos |
|---|---|
| 8 GB | Ministral 3 (3B) |
| 16 GB | Qwen 3.5 mit 9B |
| 24 GB | Qwen 4 35B in 4 Bit |
| 64 GB | Qwen 4 35B in höherer Qualität |

Ausprobieren mit Ollama oder LM Studio. Vor dem Download Größe prüfen.

## Weitere Angaben aus den Videos
| Arbeitsspeicher | Modell |
|---|---|
| 8 GB | Ministral 3 (3B), kann Deutsch, etwa 9 Token je Sekunde auf 4 Kernen |
| 16 GB | Qwen 3.5 9B |
| 24 GB | Qwen 4 mit 4 Bit |
| 64 GB | Qwen4-35B-A3B in höherer Qualität, etwa 50 Token je Sekunde auf einem Mini-PC |
| RTX 5060 Ti 16 GB + 64 GB | Qwen4-35B-A3B, angeblich 140 Token je Sekunde |

Programme: Ollama, LM Studio, llama.cpp. Mit dem Werkzeug „Look at My Quant“ passt ein verkleinertes Qwen 4 auch auf einen Mac mini mit 16 GB.
