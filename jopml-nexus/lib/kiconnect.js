import { CONNECTED_PROMPT } from "./aistand.js";

// Welche KI wie mit Nexus verbunden werden kann, und der fertige Prompt dazu.
// Stand 23.12.2026 nach den Anleitungen der Anbieter; mit echtem Konto bisher nur ChatGPT ausprobiert (tested).
// mode: auto = KI mit Zugriff auf den Rechner richtet sich selbst ein (Prompt enthält den Link)
//       guide = Chat-App mit eigener Verbindung: Prompt führt durch die Einstellungen (ohne Link)
//       copy = keine eigene Verbindung: Stand kopieren, Antwort einfügen
//       local = eigene lokale KI ins KI-Netz (kein Link)
export const AIS = [
  { id: "claude", name: "Claude", mode: "guide", plan: "Auch kostenlos (dort nur eine eigene Verbindung).",
    path: "claude.ai › Customize › Connectors (claude.ai/customize/connectors) › „+ Add“ › „Add custom connector“ › Link einfügen › „Continue“ › bei der Anmeldung „No sign-in“ › „Add“" },
  { id: "chatgpt", name: "ChatGPT", mode: "guide", tested: "Lesen und Eintragen haben in einem ersten Test geklappt (23.12.2026).", plan: "Am Computer im Browser. Je nach Tarif fehlt der Knopf.",
    path: "chatgpt.com/plugins › „+“ › „Add custom MCP server“ › Link bei „Server URL“ › „No authentication“ › bestätigen › „Create as a plugin“ und danach installieren" },
  { id: "gemini", name: "Gemini", mode: "copy", note: "Eigene Verbindungen gibt es in der Gemini-App nur in den USA ab 18. Am Computer geht es mit Gemini CLI, oder mit eigenem Gemini-Schlüssel im Nexus-Chat." },
  { id: "claudecode", name: "Claude Code", mode: "auto", memory: "~/.claude/CLAUDE.md", add: (u) => `Führe aus: claude mcp add --scope user --transport http nexus ${u}`, check: "claude mcp list" },
  { id: "codex", name: "Codex", mode: "auto", memory: "~/.codex/AGENTS.md", add: (u) => `Führe aus: codex mcp add nexus --url ${u}`, check: "codex mcp list" },
  { id: "geminicli", name: "Gemini CLI", mode: "auto", memory: "~/.gemini/GEMINI.md", add: (u) => `Führe aus: gemini mcp add --scope user --transport http nexus ${u}`, check: "gemini mcp list" },
  { id: "cursor", name: "Cursor", mode: "auto", memory: "deine dauerhaften Regeln (User Rules; kannst du das nicht selbst, zeig mir, wo ich sie einfüge)", add: (u) => `Ergänze in ~/.cursor/mcp.json unter "mcpServers" (vorhandene Einträge behalten): "nexus": { "url": "${u}" }`, check: "die MCP-Liste in den Einstellungen" },
  { id: "mistral", name: "Mistral Le Chat", mode: "guide", plan: "Auch kostenlos, wenn dir das Konto selbst gehört.",
    path: "Seitenleiste › „Intelligence“ › „Connectors“ › „+ Add Connector“ › „Custom MCP Connector“ › Link bei „Connection server“ › „No Authentication“ › „Connect“" },
  { id: "perplexity", name: "Perplexity", mode: "guide", plan: "Ob dein Tarif reicht, sagt Perplexity nicht; der Knopf fehlt sonst.",
    path: "perplexity.ai/computer/plugins › „Add custom“ › „Connector“ › „Add MCP connector“ › „Remote“ › Link bei „MCP Server URL“ › Authentication „None“ › Hinweis bestätigen › „Add“" },
  { id: "grok", name: "Grok", mode: "guide", plan: "Laut xAI für alle Grok-Nutzer.",
    path: "grok.com/connectors › „New Connector“ › „Custom“ › Link als MCP-Server-URL" },
  { id: "deepseek", name: "DeepSeek", mode: "copy", note: "Keine eigene Verbindung in der App gefunden. Mit eigenem DeepSeek-Schlüssel geht es auch im Nexus-Chat." },
  { id: "copilot", name: "Copilot", mode: "copy", note: "Eigene Verbindungen gibt es nur in Microsoft 365 für Firmen, nicht in der privaten App." },
  { id: "meta", name: "Meta AI", mode: "copy", note: "Keine eigene Verbindung gefunden." },
  { id: "qwen", name: "Qwen", mode: "copy", note: "Für die Chat-App keine eigene Verbindung gefunden." },
  { id: "kimi", name: "Kimi", mode: "copy", note: "Für die Chat-App keine eigene Verbindung gefunden." },
  { id: "lokal", name: "Meine lokale KI", mode: "local", keywords: "ollama lm studio" },
  { id: "andere", name: "Andere", mode: "guide", plan: "Jede App, die eigene MCP-Server per Adresse kann (Streamable HTTP).",
    path: "in den Einstellungen nach „MCP“ oder „Connectors“ suchen, neuen Server mit dem Link anlegen, ohne Anmeldung" },
];

export const findAis = (query) => {
  const q = String(query || "").trim().toLowerCase();
  return q ? AIS.filter((a) => `${a.name} ${a.keywords || ""}`.toLowerCase().includes(q)) : AIS;
};

// Prompt zum Einfügen. Nur bei „auto“ steckt der Link (ein Schlüssel) darin.
export function connectPrompt(ai, url) {
  if (ai.mode === "auto") {
    if (!url) throw new Error("Link fehlt");
    return [
      "Verbinde dich mit meinem Nexus-Konto. Nexus ist ein MCP-Server (Streamable HTTP, ohne Anmeldung).",
      "Die Adresse ist ein geheimer Schlüssel: nicht in Projektdateien, Git oder deine Antworten schreiben.",
      `1. ${ai.add(url)}`,
      `2. Prüfe mit ${ai.check}, dass „nexus“ verbunden ist.`,
      "3. Rufe das Werkzeug get_stand auf und sag mir kurz, was du siehst. Geht das erst nach einem Neustart, sag mir das.",
      `4. Speichere die Regeln unten dauerhaft in ${ai.memory}, ohne die Adresse, und behalte vorhandenen Inhalt.`,
      "",
      CONNECTED_PROMPT,
    ].join("\n");
  }
  if (ai.mode === "guide") return [
    "Ich will dich mit meinem Nexus-Konto verbinden (eigener MCP-Server, Name „Nexus“, ohne Anmeldung).",
    `Führe mich Schritt für Schritt durch die Einstellungen. Der Weg laut Anleitung: ${ai.path}.`,
    "Die Adresse ist geheim: Ich füge sie selbst ins Feld ein und schicke sie dir nicht. Wenn es bei mir nicht geht (Tarif, Land), sag es offen.",
    "Sag mir danach, wo ich die Regeln unten dauerhaft ablege (eigene Anweisungen oder Projektanweisungen), damit sie in jedem Gespräch gelten.",
    "",
    CONNECTED_PROMPT,
  ].join("\n");
  if (ai.mode === "local") return [
    "Richte auf diesem Rechner eine lokale KI ein, damit ich sie in Nexus nutzen kann.",
    "1. Prüfe, ob Ollama läuft (ollama list). Wenn nicht, installiere es von ollama.com und frag mich vorher.",
    "2. Wenn kein Modell da ist, schlag mir eins vor, das zu meinem Arbeitsspeicher passt, und lade es nach meinem Ja.",
    "3. Ollama bleibt nur auf diesem Rechner erreichbar (127.0.0.1), keine Ports öffnen.",
    "Danach bringe ich den PC selbst in Nexus unter „Meinen PC verbinden“ ins KI-Netz.",
  ].join("\n");
  return null;
}
