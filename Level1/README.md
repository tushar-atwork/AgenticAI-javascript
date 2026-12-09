# 🟢 Level 1: Talking to an LLM through a REST API

![Level](https://img.shields.io/badge/Level-1-green) ![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-brightgreen) ![Status](https://img.shields.io/badge/Status-Complete-blue) ![Node](https://img.shields.io/badge/Node-ESM-339933) ![LLM](https://img.shields.io/badge/LLM-Gemini%202.5%20Flash-4285F4)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📘 [Full notes](./notes.md) · ➡️ [Level 2](../Level2-AI-agent/README.md)

## 🎯 Goal

Build an Express server with a `POST /chat` route that sends a prompt to Gemini (through LangChain) and returns the answer.

```mermaid
flowchart LR
    C[Client] -- "POST /chat {prompt}" --> E[Express]
    E --> L[ChatGoogle]
    L --> G[(Gemini API)]
    G --> L --> E -- JSON --> C
```

---

## 📋 Prerequisites

- Node.js 18+ and npm
- A Gemini API key
- Basic JavaScript (functions, objects, promises)
- Postman or `curl` for testing

## 📁 Folder structure

```
Level1/
├── index.js          # Express server + /chat route
├── package.json      # dependencies, "type": "module"
├── package-lock.json
├── .env              # PORT, GEMINI_API_KEY  (not committed)
├── .gitignore
├── README.md         # this file
└── notes.md          # full study notes
```

## 🧩 Concepts (links go to [notes.md](./notes.md))

| # | Concept | |
|---|---|---|
| 1 | [ES modules](./notes.md#concept-1-es-modules) | |
| 2 | [Environment variables](./notes.md#concept-2-environment-variables-dotenv) | |
| 3 | [Express server and JSON middleware](./notes.md#concept-3-express-server-and-json-middleware) | |
| 4 | [POST route handlers](./notes.md#concept-4-post-route-handlers) | |
| 5 | [async / await](./notes.md#concept-5-async--await) | |
| 6 | [Calling an LLM with invoke](./notes.md#concept-6-calling-an-llm-with-chatgoogleinvoke) | |
| 7 | [Model parameters](./notes.md#concept-7-model-parameters) | |
| 8 | [Raw SDK vs LangChain](./notes.md#concept-8-raw-sdk-vs-langchain) | |
| 9 | [Tokens and context window](./notes.md#concept-9-new-tokens-and-context-window) | ➕ NEW |
| 10 | [Message roles](./notes.md#concept-10-new-message-roles) | ➕ NEW |
| 11 | [Streaming](./notes.md#concept-11-new-streaming) | ➕ NEW |
| 12 | [Prompt templates and chains](./notes.md#concept-12-new-prompt-templates-and-chains) | ➕ NEW |
| 13 | [Error handling and validation](./notes.md#concept-13-new-error-handling-and-input-validation) | ➕ NEW |

---

## ▶️ How to run

```bash
cd Level1
npm install
```

Create `.env`:

```env
PORT=3001
GEMINI_API_KEY=your_key_here
```

Start the server:

```bash
npm run dev        # nodemon index.js
```

Test it:

```bash
curl -X POST http://localhost:3001/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Explain closures in one line"}'
```

> 📝 Note: `maxOutputTokens: 100` in `index.js` shortens long answers.
> ⚠️ Never commit `.env`.

---

➡️ **Next:** [Level 2: Agents and tools](../Level2-AI-agent/README.md) · 📚 [Master notes](../MASTER_NOTES.md)
