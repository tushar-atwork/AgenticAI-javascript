# 🔴 Level 3: Memory and Human-in-the-Loop (HITL)

![Level](https://img.shields.io/badge/Level-3-red) ![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-red) ![Status](https://img.shields.io/badge/Status-Complete-blue) ![DB](https://img.shields.io/badge/Checkpointer-MongoDB-47A248) ![HITL](https://img.shields.io/badge/HITL-interrupt%20%2B%20Command-blueviolet)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📘 [Full notes](./notes.md) · ⬅️ [Level 2](../Level2-AI-agent/README.md)

## 🎯 Goal

Persist graph state in MongoDB, then pause the agent for human approval before a sensitive action and resume it later.

```mermaid
flowchart TD
    S([__start__]) --> A[agent]
    A -- "approvalRequires" --> P[approval ⏸ interrupt]
    A -- "false" --> E([__end__])
    P -- "resume yes/no" --> X[action]
    X --> E
    DB[(MongoDB)] -. checkpoints .- A
    DB -. .- P
    DB -. .- X
```

```mermaid
sequenceDiagram
    participant U as User
    participant API as Express
    participant G as Graph
    U->>API: POST /chat {prompt}
    API->>G: invoke(thread_id)
    G-->>U: paused, threadId
    U->>API: POST /chat/resume {threadId, answer}
    API->>G: Command{resume}
    G-->>U: result
```

---

## 📋 Prerequisites

- Completed [Level 2](../Level2-AI-agent/README.md)
- A MongoDB database (Atlas free tier works) and its connection string
- Gemini and Tavily API keys
- Understanding of graph nodes, edges and state

## 📁 Folder structure

```
Level3- Memory_and_Human_In_the_Loop/
├── index.js          # tools, custom state, HITL graph, /chat and /chat/resume
├── package.json      # adds langgraph-checkpoint-mongodb, mongodb
├── package-lock.json
├── .env              # PORT, GOOGLE_API_KEY, TAVILY_API_KEY, MONGODB_URI (not committed)
├── .gitignore
├── README.md         # this file
└── notes.md          # full study notes
```

## 🧩 Concepts (links go to [notes.md](./notes.md))

| # | Concept | |
|---|---|---|
| 1 | [Checkpointer and short-term memory](./notes.md#concept-1-checkpointer-and-short-term-memory) | |
| 2 | [thread_id](./notes.md#concept-2-thread_id) | |
| 3 | [MongoDBSaver](./notes.md#concept-3-mongodbsaver) | |
| 4 | [Custom state with StateSchema](./notes.md#concept-4-custom-state-with-stateschema) | |
| 5 | [Routing on state flags](./notes.md#concept-5-routing-on-state-flags) | |
| 6 | [interrupt()](./notes.md#concept-6-interrupt-pausing-for-a-human) | |
| 7 | [Command resume](./notes.md#concept-7-command-resume) | |
| 8 | [Two-endpoint HITL API](./notes.md#concept-8-two-endpoint-hitl-api-design) | |
| 9 | [randomUUID for thread ids](./notes.md#concept-9-randomuuid-for-thread-ids) | |
| 10 | [Detecting a paused run](./notes.md#concept-10-new-detecting-a-paused-run-getstate) | ➕ NEW |
| 11 | [Command goto and update](./notes.md#concept-11-new-command-goto-update) | ➕ NEW |
| 12 | [Edit-and-approve pattern](./notes.md#concept-12-new-edit-and-approve-pattern) | ➕ NEW |
| 13 | [Running real tools after approval](./notes.md#concept-13-new-running-real-tools-after-approval) | ➕ NEW |
| 14 | [State history and time travel](./notes.md#concept-14-new-state-history-and-time-travel) | ➕ NEW |
| 15 | [Trim and summarise](./notes.md#concept-15-new-managing-long-conversations-trim-and-summarise) | ➕ NEW |
| 16 | [Long-term memory (Store)](./notes.md#concept-16-new-long-term-memory-store) | ➕ NEW |

---

## ▶️ How to run

```bash
cd "Level3- Memory_and_Human_In_the_Loop"
npm install
```

`.env`:

```env
PORT=3001
GOOGLE_API_KEY=your_key
TAVILY_API_KEY=your_key
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>
```

```bash
npm run dev
```

```bash
# 1) start: returns a threadId
curl -X POST localhost:3001/chat -H "Content-Type: application/json" \
  -d '{"prompt":"Send an email to bob@x.com saying hello"}'

# 2) approve (use the threadId from step 1)
curl -X POST localhost:3001/chat/resume -H "Content-Type: application/json" \
  -d '{"threadId":"<id>","answer":"yes"}'
```

| Endpoint | Body | Returns |
|---|---|---|
| `POST /chat` | `{ prompt }` | `{ threadId, result, ai }` |
| `POST /chat/resume` | `{ threadId, answer }` | `{ threadId, result }` |

> ⚠️ Known gaps: `JSON.parse` on the model output is fragile, the tools aren't executed after approval, and every `/chat` creates a new thread. Level 2 concept 12 (structured output) and Level 3 concepts 13 and 2 in the notes show the fixes.

---

⬅️ [Level 2](../Level2-AI-agent/README.md) · ➡️ **Next:** [Level 4: RAG](../Level4-RAG/README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 🏠 [Root README](../README.md)
