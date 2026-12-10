# 🟠 Level 5: MCP (Model Context Protocol)

![Level](https://img.shields.io/badge/Level-5-orange) ![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-red) ![Status](https://img.shields.io/badge/Status-Complete-blue) ![Transport](https://img.shields.io/badge/Transport-stdio-lightgrey) ![SDK](https://img.shields.io/badge/SDK-%40modelcontextprotocol-black)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📘 [Full notes](./notes.md) · ⬅️ [Level 4](../Level4-RAG/README.md)

## 🎯 Goal

Move your tools **out of the agent** and into a separate **MCP server**. A client connects to it, discovers its tools, and lets Gemini use them.

```mermaid
flowchart LR
    U[User] -- "POST /chat" --> H
    subgraph H["client.js (host)"]
      M[Gemini] <--> C[MCP Client]
    end
    C <-- "stdio (child process)" --> S["server.js<br/>calculator · addition"]
```

> 💡 Think **USB-C for AI tools**: write the tool once, plug it into any AI app.

---

## 📋 Prerequisites

- Completed [Level 4](../Level4-RAG/README.md) (and ideally Level 2 tools)
- A Gemini API key
- Understanding of Zod schemas and `bindTools`

## 📁 Folder structure

```
Level5-MCP/
├── server.js       # MCP server: "calculator" with an `addition` tool
├── client.js       # Express app + MCP client + Gemini
├── package.json    # scripts: client, server
├── package-lock.json
├── .env            # PORT, GOOGLE_API_KEY (not committed)
├── .gitignore
├── README.md       # this file
└── notes.md        # full study notes
```

## 🧩 Concepts (links go to [notes.md](./notes.md))

| # | Concept | |
|---|---|---|
| 1 | [What MCP is and why](./notes.md#concept-1-what-mcp-is-and-why-it-exists) | |
| 2 | [Creating the server](./notes.md#concept-2-creating-the-server-mcpserver) | |
| 3 | [Registering a tool](./notes.md#concept-3-registering-a-tool-registertool) | |
| 4 | [Zod input schemas](./notes.md#concept-4-zod-input-schemas) | |
| 5 | [Tool results (content array)](./notes.md#concept-5-tool-results-content-array) | |
| 6 | [Server transport (stdio)](./notes.md#concept-6-connecting-the-server-stdioservertransport) | |
| 7 | [Creating the client](./notes.md#concept-7-creating-the-client-client) | |
| 8 | [Spawning the server](./notes.md#concept-8-starting-the-server-from-the-client-stdioclienttransport) | |
| 9 | [Discovering tools](./notes.md#concept-9-discovering-tools-listtools) | |
| 10 | [Bridging to the LLM](./notes.md#concept-10-bridging-mcp-tools-to-the-llm-bindtools) | |
| 11 | [Calling a tool](./notes.md#concept-11-calling-a-tool-calltool) | |
| 12 | [The full flow](./notes.md#concept-12-the-full-flow-in-your-project) | |
| 13 | [MCP Inspector](./notes.md#concept-13-new-testing-a-server-with-the-mcp-inspector) | ➕ NEW |
| 14 | [More tools on one server](./notes.md#concept-14-new-more-tools-on-one-server) | ➕ NEW |
| 15 | [Resources](./notes.md#concept-15-new-resources-read-only-data) | ➕ NEW |
| 16 | [Prompts](./notes.md#concept-16-new-prompts-reusable-templates) | ➕ NEW |
| 17 | [Sending results back to the LLM](./notes.md#concept-17-new-closing-the-loop-send-the-tool-result-back-to-the-llm) | ➕ NEW |
| 18 | [Error handling (isError)](./notes.md#concept-18-new-error-handling-iserror) | ➕ NEW |
| 19 | [Ready-made MCP servers](./notes.md#concept-19-new-connecting-to-ready-made-mcp-servers) | ➕ NEW |
| 20 | [Remote servers (HTTP)](./notes.md#concept-20-new-remote-servers-http-transport) | ➕ NEW |
| 21 | [Security and trust](./notes.md#concept-21-new-security-and-trust) | ➕ NEW |

---

## ▶️ How to run

```bash
cd Level5-MCP
npm install
```

`.env`:

```env
PORT=3001
GOOGLE_API_KEY=your_key
```

Run **only the client**. It starts the server itself as a child process:

```bash
npm run client
```

```bash
curl -X POST http://localhost:3001/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is 12 plus 30?"}'
```

Expected: `"sum using this mcp tool is 12 & 30 is 42"`

Test the server alone with the visual Inspector:

```bash
npx @modelcontextprotocol/inspector node server.js
```

> 📝 Note: `npm run server` runs the server by itself and just waits for a client, so it prints nothing.
> ⚠️ Warning: never use `console.log` in `server.js`. With stdio it breaks the protocol, so use `console.error`.
> ⚠️ Known gaps in `client.js`: only the first tool call is handled, the result isn't sent back to the model, and there is no `try/catch` (notes Concepts 11, 17 and 18).

---

⬅️ [Level 4](../Level4-RAG/README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 🏠 [Root README](../README.md)
