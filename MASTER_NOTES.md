# 📚 MASTER NOTES: Agentic AI with JavaScript

![Levels](https://img.shields.io/badge/Levels-4-blue) ![Stack](https://img.shields.io/badge/Stack-Node%20·%20Express%20·%20LangChain%20·%20LangGraph-informational) ![Status](https://img.shields.io/badge/Status-Revision%20sheet-success)

> One place to revise every concept from Level 1 to Level 3. Deep dives live in each level's `notes.md`. 🏠 [Root README](./README.md)

---

## 📑 Table of contents

1. [Level-wise revision sheets](#-level-wise-revision-sheets)
   - [🟢 Level 1](#-level-1-llm-rest-api) · [🟡 Level 2](#-level-2-agents-and-tools) · [🔴 Level 3](#-level-3-memory-and-hitl) · [🟣 Level 4](#-level-4-rag)
2. [Cheat sheet](#-cheat-sheet)
3. [Concept map](#-concept-map)
4. [Common mistakes](#-common-mistakes)
5. [Interview / exam questions](#-interview--exam-questions)
6. [Final revision checklist](#-final-revision-checklist)

Full notes: [Level 1](./Level1/notes.md) · [Level 2](./Level2-AI-agent/notes.md) · [Level 3](<./Level3- Memory_and_Human_In_the_Loop/notes.md>) · [Level 4](./Level4-RAG/notes.md)

---

# 📘 Level-wise revision sheets

## 🟢 Level 1: LLM REST API
📘 [Full notes](./Level1/notes.md) · 📄 [README](./Level1/README.md)

| Concept | One-line definition | Minimal example | Use case |
|---|---|---|---|
| ES modules | `import`/`export` via `"type":"module"` | `import express from "express"` | Any Node app |
| dotenv | Secrets from `.env` into `process.env` | `process.env.PORT` | API keys |
| Express + `express.json()` | HTTP server; parse JSON bodies | `app.use(express.json())` | Chat backend |
| POST route | Handler for a method and path | `app.post("/chat",(req,res)=>{})` | Chat API |
| async/await | Wait for a Promise without blocking | `await model.invoke(p)` | LLM calls |
| `invoke` | One complete model reply | `result.content` | Q and A |
| Model params | Control the output | `temperature:0` | Factual replies |
| Raw SDK vs LangChain | Direct vs portable interface | `generateContent` vs `invoke` | Provider choice |
| ➕ Tokens | Units the model counts | `usage_metadata` | Cost and limits |
| ➕ Message roles | Who said what | `{role:"system"}` | Personas |
| ➕ Streaming | Chunks as generated | `model.stream()` | Typing effect |
| ➕ Templates and chains | Reusable prompts with `.pipe()` | `prompt.pipe(model)` | Translators |
| ➕ Error handling | Validate and catch | `try/catch`, 400/500 | Production |

> 💡 **L1 in one line:** Express route + `model.invoke(prompt)` = text. The model is stateless.

## 🟡 Level 2: Agents and tools
📘 [Full notes](./Level2-AI-agent/notes.md) · 📄 [README](./Level2-AI-agent/README.md)

| Concept | One-line definition | Minimal example | Use case |
|---|---|---|---|
| Agent | LLM that picks actions and loops | agent ⇄ tools | Support bot |
| `tool()` | Function + name + description + schema | `tool(fn,{name,...})` | Send email |
| Zod | Describe and validate data shape | `z.object({a:z.number()})` | Tool args |
| TavilySearch | Built-in web search tool | `new TavilySearch({maxResults:5})` | Research |
| `bindTools` | Tell the model which tools exist | `model.bindTools(tools)` | Tool use |
| `tool_calls` | The model's request to run a tool | `msg.tool_calls[0].name` | Routing |
| StateGraph | Workflow with shared state | `new StateGraph(MessagesAnnotation)` | Agents |
| Node / edge | Step / transition | `.addNode()` `.addEdge()` | Pipelines |
| Conditional edge | Function picks next node | `.addConditionalEdges()` | Branching |
| ToolNode | Runs requested tools | `new ToolNode(tools)` | Execution |
| ReAct loop | Reason, act, observe, repeat | tool_node → agent | Agents |
| `createAgent` | Prebuilt agent | `createAgent({model,tools})` | Prototype |
| ➕ Structured output | Typed result from the model | `withStructuredOutput(schema)` | Classify |
| ➕ Reducers | How state merges | `Annotation({reducer})` | History |
| ➕ Recursion limit | Max steps | `{recursionLimit:10}` | Cost guard |
| ➕ Parallel tool calls | Several tools per turn | `tool_calls.length` | Comparisons |
| ➕ Streaming steps | Live node updates | `streamMode:"updates"` | UI progress |
| ➕ Tool errors | Return errors as text | `return "Error: ..."` | Reliability |

> 💡 **L2 in one line:** `tool()` + `bindTools` + a graph loop (`agent ⇄ tool_node`) = an agent.

## 🔴 Level 3: Memory and HITL
📘 [Full notes](<./Level3- Memory_and_Human_In_the_Loop/notes.md>) · 📄 [README](<./Level3- Memory_and_Human_In_the_Loop/README.md>)

| Concept | One-line definition | Minimal example | Use case |
|---|---|---|---|
| Checkpointer | Saves state each step | `compile({checkpointer})` | Memory |
| `thread_id` | Names one conversation | `configurable:{thread_id}` | Per-user chat |
| MongoDBSaver | Persistent checkpointer | `new MongoDBSaver({client})` | Production |
| StateSchema | Custom state fields | `new StateSchema({...})` | Workflows |
| State-flag routing | Branch on a state value | `approvalRequires` | Approval gate |
| `interrupt` | Pause and ask a human | `interrupt({message})` | Approvals |
| `Command({resume})` | Continue a paused run | `new Command({resume:"yes"})` | Resume |
| Two-endpoint API | Start, then resume later | `/chat`, `/chat/resume` | Review queue |
| `randomUUID` | Unique ids | `randomUUID()` | Thread ids |
| ➕ `getState` | Inspect or detect a pause | `snap.next` | Pending list |
| ➕ `Command({goto})` | Update and route in a node | `goto:"action"` | Branching |
| ➕ Edit-and-approve | Human edits the action | `{decision,content}` | Draft review |
| ➕ Tools after approval | Run the tool only if approved | `tool.invoke()` in action | Email send |
| ➕ History | List and replay checkpoints | `getStateHistory` | Audit |
| ➕ Trim / summarise | Fit the context window | `trimMessages` | Long chats |
| ➕ Store | Memory across threads | `store.put/get` | Personalisation |

> 💡 **L3 in one line:** checkpointer + `thread_id` = memory. `interrupt` + `Command({resume})` = human approval.

## 🟣 Level 4: RAG
📘 [Full notes](./Level4-RAG/notes.md) · 📄 [README](./Level4-RAG/README.md)

| Concept | One-line definition | Minimal example | Use case |
|---|---|---|---|
| RAG | Retrieve your data, then generate from it | retrieve → augment → generate | Knowledge bots |
| PDF loading | Extract text from a file | `new PDFParse({data}).getText()` | Manuals |
| Chunking | Split text into overlapping pieces | `RecursiveCharacterTextSplitter({chunkSize:1000,chunkOverlap:150})` | Long docs |
| Embeddings | Text → meaning vector | `embeddings.embedQuery(text)` | Semantic search |
| Vector store | Stores vectors, finds nearest | `new MemoryVectorStore(embeddings)` | Prototype |
| Similarity search | Top-k closest chunks | `similaritySearch(q, 5)` | Retrieval |
| Prompt augmentation | Put chunks in the prompt | system = context | Grounded answers |
| ➕ Metadata | Source info on each chunk | `createDocuments(texts, metas)` | Citations |
| ➕ Grounded prompt | "Answer only from context" | refusal text | Compliance |
| ➕ Scores | Drop weak matches | `similaritySearchWithScore` | Refuse off-topic |
| ➕ Qdrant | Persistent vector DB | `QdrantVectorStore` | Production |
| ➕ Retriever | Standard search interface | `asRetriever({k})` | Chains, agents |
| ➕ Agentic RAG | Retrieval as a tool | `search_docs` tool | Multi-source agents |
| ➕ Quality techniques | Rewrite, rerank, filter | query rewriting | Accuracy |
| ➕ Robustness | Validate, catch, separate ingestion | try/catch | Production |

> 💡 **L4 in one line:** chunk → embed → store; at question time search → paste context → generate.

---

# 🧾 Cheat sheet

### Project setup
```bash
npm init -y && npm i express dotenv langchain @langchain/google @langchain/langgraph zod
# package.json → "type": "module"
```

### Server skeleton
```js
import dotenv from "dotenv"; import express from "express";
dotenv.config();
const app = express(); app.use(express.json());
app.post("/chat", async (req, res) => { /* ... */ });
app.listen(process.env.PORT || 3001);
```

### LLM calls
```js
const model = new ChatGoogle({ model: "gemini-2.5-flash", temperature: 0 });
await model.invoke("hi");                         // string
await model.invoke([{role:"system",content:"..."},{role:"user",content:"..."}]);
for await (const c of await model.stream("hi")) {}  // streaming
await model.withStructuredOutput(zodSchema).invoke("...");
```

### Tool pattern
```js
const t = tool(fn, { name, description, schema: z.object({ a: z.number() }) });
const m = model.bindTools([t]);
```

### Agent graph pattern
```js
new StateGraph(MessagesAnnotation)
  .addNode("agent", agent).addNode("tool_node", new ToolNode(tools))
  .addEdge("__start__", "agent")
  .addConditionalEdges("agent", s => s.messages.at(-1).tool_calls?.length ? "tool_node" : "__end__")
  .addEdge("tool_node", "agent")
  .compile({ checkpointer });
```

### Memory + HITL pattern
```js
const cfg = { configurable: { thread_id } };
await graph.invoke(input, cfg);                         // may pause
const answer = interrupt({ message: "Approve?" });      // inside a node
await graph.invoke(new Command({ resume: "yes" }), cfg); // resume
(await graph.getState(cfg)).next;                       // [] = finished
```

### RAG pattern
```js
// ingest (once)
const text = (await new PDFParse({ data: fs.readFileSync("f.pdf") }).getText()).text;
const docs = await new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 150 }).createDocuments([text]);
await vectorStore.addDocuments(docs);
// query (every request)
const hits = await vectorStore.similaritySearch(question, 5);
const context = hits.map(d => d.pageContent).join("\n\n");
await model.invoke([{ role: "system", content: `Answer ONLY from this context:\n${context}` },
                    { role: "human", content: question }]);
```

### Shortcuts

| Task | Shortcut |
|---|---|
| Quick agent | `createAgent({ model, tools })` |
| Typed output | `withStructuredOutput(schema)` |
| Dev server | `nodemon index.js` |
| Unique id | `randomUUID()` from `node:crypto` |
| Stop loops | `{ recursionLimit: 10 }` |

### Message roles

| Role | Purpose |
|---|---|
| `system` | Rules and persona |
| `user` | Person's input |
| `assistant` | Model's reply (may hold `tool_calls`) |
| `tool` | Tool result |

---

# 🧠 Concept map

```mermaid
flowchart TD
    subgraph L1["🟢 Level 1: LLM API"]
      A[ESM + dotenv] --> B[Express route]
      B --> C[async/await]
      C --> D[model.invoke]
      D --> D1[params · roles · streaming · templates]
    end
    subgraph L2["🟡 Level 2: Agents"]
      E[tool + Zod] --> F[bindTools]
      F --> G[StateGraph]
      G --> H[ToolNode + conditional edges]
      H --> I[ReAct loop]
    end
    subgraph L3["🔴 Level 3: Memory + HITL"]
      J[Checkpointer + thread_id] --> K[Custom state]
      K --> L[interrupt]
      L --> M[Command resume]
    end
    subgraph L4["🟣 Level 4: RAG"]
      N[Load PDF] --> O[Chunk]
      O --> P[Embed]
      P --> Q[Vector store]
      Q --> R[Retrieve]
      R --> S[Augmented prompt]
    end
    D --> E
    I --> J
    I --> K
    D --> N
    S --> D
    R -. as a tool .-> E
```

```mermaid
mindmap
  root((Agentic AI JS))
    Level 1
      Express
      invoke
      Prompts
    Level 2
      Tools
      Graph
      ReAct
    Level 3
      Memory
      HITL
      Persistence
    Level 4
      Chunking
      Embeddings
      Vector store
      Retrieval
    Next
      Multi-agent
      MCP
      Deploy
```

---

# ⚠️ Common mistakes

| # | Mistake | Fix |
|---|---|---|
| 1 | `require()` in an ESM project | Use `import` |
| 2 | Missing `express.json()` so `req.body` is undefined | Add the middleware |
| 3 | Forgetting `await` on `invoke` | Add `await` |
| 4 | API keys in code or comments | `.env` + `.gitignore`, rotate leaked keys |
| 5 | Creating the model on every request | Create it once |
| 6 | Vague tool `description` | Say clearly when to use it |
| 7 | Not looping `tool_node` back to `agent` | `.addEdge("tool_node","agent")` |
| 8 | `tool_calls.length` when `tool_calls` is undefined | Use `tool_calls?.length` |
| 9 | No recursion limit | Set `recursionLimit` |
| 10 | `JSON.parse(result.content)` on model text | `withStructuredOutput` |
| 11 | `interrupt` without a checkpointer | Compile with `{ checkpointer }` |
| 12 | Resuming with a different `thread_id` | Reuse the paused thread's id |
| 13 | Side effects before `interrupt()` | Move them after (the node re-runs) |
| 14 | New UUID per `/chat` when you want memory | Reuse the same id |
| 15 | Running the dangerous tool before approval | Run it only in the post-approval node |
| 16 | Different embedding models for documents and questions | Use the same model for both |
| 17 | Re-embedding the PDF on every restart (`MemoryVectorStore`) | Persistent store (Qdrant) or ingest once |
| 18 | System prompt that doesn't restrict the model to the context | "Answer only from the context" + refusal text |
| 19 | Chunks too big or too small | Tune `chunkSize` / `chunkOverlap` with test questions |
| 20 | Indexing scanned PDFs without OCR | OCR first, or use a text-based PDF |

---

# 🎤 Interview / exam questions

**Level 1**
1. Difference between `invoke` and `stream`?
2. What does `temperature` do, and when would you use 0?
3. What is a token, and why does it matter?
4. Why is a raw LLM call stateless?

**Level 2**
5. How is an agent different from a chatbot?
6. Who executes a tool, the model or your code?
7. Explain the ReAct loop with the graph edges.
8. What does a reducer do in graph state?
9. How do you stop an agent from looping forever?

**Level 3**
10. What is a checkpointer, and how does `thread_id` relate to it?
11. Walk through `interrupt` and `Command({resume})`.
12. Why does a node restart from the top on resume?
13. Short-term vs long-term memory?
14. How would you secure the `/chat/resume` endpoint?

**Level 4**
15. What problem does RAG solve, and how does it differ from fine-tuning?
16. Describe the ingestion and query phases.
17. Why do chunks overlap, and how do you pick `chunkSize`?
18. What is an embedding, and why must the model be the same for documents and queries?
19. How do you reduce hallucinations in a RAG answer?
20. How would you make RAG an agent tool, and why?

<details><summary>💡 Answer key</summary>

1. `invoke` returns the whole reply; `stream` yields chunks. 2. Randomness; 0 for extraction and code. 3. A chunk of text (about 4 characters); cost and limits are in tokens. 4. Each request sends only its own prompt. 5. An agent chooses tools and loops. 6. Your code (`ToolNode`). 7. agent → (tool_calls) → tool_node → agent → (none) → end. 8. Defines how new values merge into old (append vs replace). 9. `recursionLimit` plus safe routing. 10. A saver that stores state per step; `thread_id` selects the conversation. 11. `interrupt` pauses and saves; `Command({resume})` with the same thread loads state and returns the answer from `interrupt`. 12. Resume re-executes the node so `interrupt()` can return the value. 13. Within a thread (checkpointer) vs across threads (store). 14. Authenticate users, bind thread to owner, check the thread is paused, and validate the answer. 15. RAG supplies knowledge at question time (easy to update); fine-tuning changes behaviour or style. 16. Ingest: load, chunk, embed, store. Query: embed question, search top-k, build prompt with context, generate. 17. So ideas aren't cut at boundaries; start around 500 to 1000 characters and tune with test questions. 18. A vector of meaning; different models give incompatible spaces. 19. Grounded system prompt, score thresholds, show sources, refuse when nothing is found. 20. Wrap retrieval in `tool()` so the agent searches only when needed and can combine it with other tools.
</details>

---

# ✅ Final revision checklist

### 🟢 Level 1
- [ ] ES modules and `dotenv`
- [ ] Express server, `express.json()`, POST route
- [ ] `async/await`
- [ ] `ChatGoogle.invoke()` and `result.content`
- [ ] `temperature`, `maxOutputTokens`, tokens
- [ ] Raw SDK vs LangChain
- [ ] Roles, streaming, templates, error handling

### 🟡 Level 2
- [ ] Agent vs chatbot
- [ ] `tool()` with name, description, Zod schema
- [ ] `bindTools` and `tool_calls`
- [ ] `StateGraph`, nodes, edges, conditional edges
- [ ] `ToolNode` and the ReAct loop
- [ ] `createAgent`
- [ ] Structured output, reducers, recursion limit, streaming, tool errors

### 🔴 Level 3
- [ ] Checkpointer, `thread_id`, `MongoDBSaver`
- [ ] `StateSchema` and state-flag routing
- [ ] `interrupt` and `Command({resume})`
- [ ] Two-endpoint approval API
- [ ] `getState`, `Command({goto})`, edit-and-approve
- [ ] Tools after approval, history, trimming, long-term store

### 🟣 Level 4
- [ ] Why RAG (and RAG vs fine-tuning)
- [ ] PDF loading and chunking (size and overlap)
- [ ] Embeddings and similarity search
- [ ] Vector store: memory vs Qdrant
- [ ] Augmented, grounded prompt
- [ ] Metadata, scores, sources
- [ ] Retrievers and agentic RAG
- [ ] Retrieval-quality techniques

### 🛡️ Security and quality
- [ ] No keys in code or comments; `.env` ignored
- [ ] Input validation and try/catch on routes
- [ ] Auth on resume endpoint
