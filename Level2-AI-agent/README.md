# 🟡 Level 2: Agents, Tools and LangGraph

![Level](https://img.shields.io/badge/Level-2-yellow) ![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-yellow) ![Status](https://img.shields.io/badge/Status-Complete-blue) ![LangGraph](https://img.shields.io/badge/LangGraph-StateGraph-purple) ![Tools](https://img.shields.io/badge/Tools-Tavily%20%2B%20custom-orange)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📘 [Full notes](./notes.md) · ⬅️ [Level 1](../Level1/README.md) · ➡️ [Level 3](<../Level3- Memory_and_Human_In_the_Loop/README.md>)

## 🎯 Goal

Let the LLM decide when to use tools (web search, custom functions) and loop until it has a final answer.

```mermaid
flowchart TD
    S([__start__]) --> A[agent]
    A -- "tool_calls" --> T[tool_node]
    T --> A
    A -- "none" --> E([__end__])
```

| Tool | Type | Name | Purpose |
|---|---|---|---|
| `tool1` | Built-in | `tavily_search` | Web search (5 results) |
| `tool2` | Custom | `addition_tool` | Demo adder (always returns 7) |
| `tool3` | Custom | `email_sender` | Demo email sender |

---

## 📋 Prerequisites

- Completed [Level 1](../Level1/README.md)
- Gemini and Tavily API keys
- Understanding of `async/await` and objects

## 📁 Folder structure

```
Level2-AI-agent/
├── index.js          # tools, graph, /chat-agent-langraph route
├── package.json      # adds langgraph, tavily, langchain, zod
├── package-lock.json
├── .env              # PORT, GOOGLE_API_KEY, TAVILY_API_KEY (not committed)
├── .gitignore
├── README.md         # this file
└── notes.md          # full study notes
```

## 🧩 Concepts (links go to [notes.md](./notes.md))

| # | Concept | |
|---|---|---|
| 1 | [Agent vs chatbot](./notes.md#concept-1-agent-vs-chatbot) | |
| 2 | [Custom tools with tool()](./notes.md#concept-2-custom-tools-with-tool) | |
| 3 | [Zod schemas](./notes.md#concept-3-zod-schemas) | |
| 4 | [Built-in TavilySearch](./notes.md#concept-4-built-in-tool-tavilysearch) | |
| 5 | [bindTools and tool_calls](./notes.md#concept-5-bindtools-and-tool_calls) | |
| 6 | [StateGraph and MessagesAnnotation](./notes.md#concept-6-stategraph-and-messagesannotation) | |
| 7 | [Nodes and edges](./notes.md#concept-7-nodes-and-edges) | |
| 8 | [Conditional edges](./notes.md#concept-8-conditional-edges-routing) | |
| 9 | [ToolNode](./notes.md#concept-9-toolnode) | |
| 10 | [The ReAct loop](./notes.md#concept-10-the-react-loop-full-graph) | |
| 11 | [createAgent shortcut](./notes.md#concept-11-createagent-shortcut) | |
| 12 | [Structured output](./notes.md#concept-12-new-structured-output) | ➕ NEW |
| 13 | [State reducers](./notes.md#concept-13-new-state-reducers) | ➕ NEW |
| 14 | [Recursion limit](./notes.md#concept-14-new-recursion-limit) | ➕ NEW |
| 15 | [Parallel tool calls](./notes.md#concept-15-new-parallel-tool-calls) | ➕ NEW |
| 16 | [Streaming graph steps](./notes.md#concept-16-new-streaming-graph-steps) | ➕ NEW |
| 17 | [Tool error handling](./notes.md#concept-17-new-tool-error-handling) | ➕ NEW |

---

## ▶️ How to run

```bash
cd Level2-AI-agent
npm install
```

`.env`:

```env
PORT=3001
GOOGLE_API_KEY=your_key
TAVILY_API_KEY=your_key
```

```bash
npm run dev
```

```bash
curl -X POST http://localhost:3001/chat-agent-langraph \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Add 3 and 4"}'
```

| Try this prompt | Expected tool |
|---|---|
| "Add 3 and 4" | `addition_tool` |
| "Send an email to a@b.com saying hi" | `email_sender` |
| "Latest AI news" | `tavily_search` |
| "Hello" | none |

> ⚠️ Warning: remove any API key left in code comments and rotate it.

---

⬅️ [Level 1](../Level1/README.md) · ➡️ **Next:** [Level 3: Memory and HITL](<../Level3- Memory_and_Human_In_the_Loop/README.md>) · 📚 [Master notes](../MASTER_NOTES.md)
