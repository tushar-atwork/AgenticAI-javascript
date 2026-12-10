# 🤖 Agentic AI with JavaScript

![Levels](https://img.shields.io/badge/Levels-5-blue) ![Node](https://img.shields.io/badge/Node.js-ESM-339933) ![LangChain](https://img.shields.io/badge/LangChain-JS-1C3C3C) ![LangGraph](https://img.shields.io/badge/LangGraph-JS-purple) ![LLM](https://img.shields.io/badge/LLM-Gemini-4285F4) ![Status](https://img.shields.io/badge/Status-In%20progress-yellow)

A step-by-step learning project. It starts with one LLM call and ends with an agent that remembers conversations and asks a human before acting.

> 📚 Quick revision: [MASTER_NOTES.md](./MASTER_NOTES.md)

---

## 🗂️ Level index

| Level | Topic | Difficulty | Folder | Notes |
|---|---|---|---|---|
| 🟢 1 | LLM REST API | Beginner | [Level1](./Level1/README.md) | [notes](./Level1/notes.md) |
| 🟡 2 | Agents, tools, LangGraph | Intermediate | [Level2-AI-agent](./Level2-AI-agent/README.md) | [notes](./Level2-AI-agent/notes.md) |
| 🔴 3 | Memory and human-in-the-loop | Advanced | [Level3](<./Level3- Memory_and_Human_In_the_Loop/README.md>) | [notes](<./Level3- Memory_and_Human_In_the_Loop/notes.md>) |
| 🟣 4 | RAG: chat with your documents | Advanced | [Level4-RAG](./Level4-RAG/README.md) | [notes](./Level4-RAG/notes.md) |
| 🟠 5 | MCP: shared tool servers | Advanced | [Level5-MCP](./Level5-MCP/README.md) | [notes](./Level5-MCP/notes.md) |

## 🛣️ Learning roadmap

```mermaid
flowchart LR
    L1["🟢 L1<br/>Express + invoke<br/>prompt → text"] --> L2["🟡 L2<br/>Tools + graph<br/>agent loop"] --> L3["🔴 L3<br/>Checkpointer + interrupt<br/>memory + approval"] --> L4["🟣 L4<br/>Chunk + embed + retrieve<br/>RAG over PDFs"] --> L5["🟠 L5<br/>MCP server + client<br/>shared tools"] --> N["🔮 Next<br/>Multi-agent · Evaluation<br/>Deploy"]
```

| Level | You can build | Core API |
|---|---|---|
| 1 | FAQ bot, summariser, translator | `model.invoke()` |
| 2 | Research or support agent | `tool()`, `StateGraph`, `ToolNode` |
| 3 | Approval-gated assistant with memory | `checkpointer`, `interrupt`, `Command` |
| 4 | Chat-with-your-PDF assistant | `RecursiveCharacterTextSplitter`, embeddings, `similaritySearch` |
| 5 | Assistant using shared MCP tool servers | `McpServer`, `Client`, `listTools`, `callTool` |

## 🧱 Tech stack

| Layer | Tools |
|---|---|
| Runtime | Node.js (ESM) |
| Server | Express |
| LLM | Gemini 2.5 Flash via `@langchain/google` |
| Agents | `langchain`, `@langchain/langgraph` |
| Tools | Tavily search, custom Zod tools |
| Memory | MongoDB (`@langchain/langgraph-checkpoint-mongodb`) |
| RAG | `pdf-parse`, `@langchain/textsplitters`, Gemini embeddings, `MemoryVectorStore` (Qdrant ready) |

## 📁 Project structure

```
AGenticAI/
├── README.md
├── MASTER_NOTES.md
├── Level1/
│   ├── README.md · notes.md · index.js · package.json
├── Level2-AI-agent/
│   ├── README.md · notes.md · index.js · package.json
├── Level3- Memory_and_Human_In_the_Loop/
│   ├── README.md · notes.md · index.js · package.json
├── Level4-RAG/
│   ├── README.md · notes.md · index.js · package.json · knowledge.pdf
└── Level5-MCP/
    ├── README.md · notes.md · server.js · client.js · package.json
```

## ▶️ Quick start

```bash
cd Level1            # or Level2-AI-agent, or the Level3 folder
npm install
# create .env (see the level's README)
npm run dev
```

> ⚠️ Keep API keys in `.env` and out of code and comments. `.env` must stay in `.gitignore`.

## 🔮 What to learn next

- Multi-agent supervisors
- MCP tool servers
- Evaluation and tracing (LangSmith)
- Guardrails, auth and deployment
