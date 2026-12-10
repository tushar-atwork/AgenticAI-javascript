# 📚 MASTER NOTES: Agentic AI with JavaScript

![Levels](https://img.shields.io/badge/Levels-5-blue) ![Stack](https://img.shields.io/badge/Stack-Node%20·%20Express%20·%20LangChain%20·%20LangGraph-informational) ![Status](https://img.shields.io/badge/Status-Revision%20sheet-success)

> One place to revise every concept from Level 1 to Level 5, plus the complete picture of Agentic AI. Deep dives live in each level's `notes.md`. 🏠 [Root README](./README.md)

---

## 📑 Table of contents

1. [Complete Agentic AI notes](#-complete-agentic-ai-notes)
2. [AI terms quick glossary](#-ai-terms-quick-glossary)
3. [Level-wise revision sheets](#-level-wise-revision-sheets)
   - [🟢 Level 1](#-level-1-llm-rest-api) · [🟡 Level 2](#-level-2-agents-and-tools) · [🔴 Level 3](#-level-3-memory-and-hitl) · [🟣 Level 4](#-level-4-rag) · [🟠 Level 5](#-level-5-mcp)
4. [Cheat sheet](#-cheat-sheet)
5. [Concept map](#-concept-map)
6. [Common mistakes](#-common-mistakes)
7. [Interview / exam questions](#-interview--exam-questions)
8. [Final revision checklist](#-final-revision-checklist)

Full notes: [Level 1](./Level1/notes.md) · [Level 2](./Level2-AI-agent/notes.md) · [Level 3](<./Level3- Memory_and_Human_In_the_Loop/notes.md>) · [Level 4](./Level4-RAG/notes.md) · [Level 5](./Level5-MCP/notes.md)

---

# 🤖 Complete Agentic AI notes

## 1️⃣ What is Agentic AI?

**Definition.** Agentic AI is software where an LLM doesn't just answer. It **plans, uses tools, remembers, checks its work and acts toward a goal**, often over several steps.

| | Chatbot | Agentic AI |
|---|---|---|
| Input | One question | A **goal** ("book a meeting and email the notes") |
| Steps | 1 model call | Many calls in a loop |
| Acts on the world | ❌ | ✅ via tools |
| Memory | Only what you resend | Saved state and long-term facts |
| Human control | None | Approval points (HITL) |

**Example.**
```
Goal: "Find our refund policy and email it to Bob."
1. Think  → I need the policy           2. Act → search_docs("refund policy")   (RAG)
3. Observe → "Refunds within 14 days"   4. Act → send_email(bob, policy)        (tool, asks approval)
5. Observe → "sent"                     6. Answer → "Done, emailed Bob."
```

## 2️⃣ The building blocks (and which level teaches each)

```mermaid
flowchart TB
    G([🎯 Goal]) --> BRAIN["🧠 LLM (brain)<br/>Level 1"]
    BRAIN --> LOOP["🔁 Agent loop / graph<br/>Level 2"]
    LOOP --> TOOLS["🛠️ Tools<br/>Level 2"]
    LOOP --> MEM["💾 Memory + checkpoints<br/>Level 3"]
    LOOP --> HUMAN["🙋 Human approval<br/>Level 3"]
    TOOLS --> KNOW["📚 Knowledge: RAG<br/>Level 4"]
    TOOLS --> MCP["🔌 Standard tool plug: MCP<br/>Level 5"]
    LOOP --> OUT([✅ Result])
```

| Block | What it does | Key API | Level |
|---|---|---|---|
| **LLM** | Understands and writes language | `ChatGoogle.invoke()` | 1 |
| **Prompt / system prompt** | Instructions and rules | roles, templates | 1 |
| **Tools** | Let the model act | `tool()`, `bindTools` | 2 |
| **Orchestration** | Controls the steps | `StateGraph`, `ToolNode` | 2 |
| **Memory** | Remembers conversations | checkpointer, `thread_id` | 3 |
| **Human-in-the-loop** | Approval before risk | `interrupt`, `Command` | 3 |
| **Knowledge (RAG)** | Answers from your documents | chunk → embed → retrieve | 4 |
| **MCP** | Reusable, shared tool servers | `McpServer`, `Client` | 5 |

## 3️⃣ How a full agent request flows

```mermaid
sequenceDiagram
    participant U as User
    participant API as Express API
    participant G as LangGraph agent
    participant L as LLM
    participant T as Tools (local + MCP + RAG)
    participant DB as MongoDB checkpoints
    U->>API: goal + thread_id
    API->>G: invoke(state)
    loop until no tool calls
      G->>L: messages + tool list
      L-->>G: answer or tool_calls
      G->>T: run tools (RAG search, MCP callTool...)
      T-->>G: results
      G->>DB: save checkpoint
    end
    opt risky tool
      G-->>U: ⏸ interrupt (approve?)
      U->>API: resume yes/no
    end
    G-->>U: final answer
```

## 4️⃣ Agent design patterns

| Pattern | Idea | When to use | Example |
|---|---|---|---|
| **Single LLM call** | One prompt, one answer | Simple Q and A, rewriting | Translator |
| **Prompt chain** | Fixed steps: A → B → C | Predictable pipelines | Draft → review → format |
| **Routing** | Classify, then pick a path | Different task types | "billing" vs "tech" bot |
| **ReAct agent** | Think → act → observe loop | Open-ended tasks with tools | Research assistant |
| **RAG** | Retrieve, then generate | Private or fresh knowledge | Chat with PDF |
| **Agentic RAG** | Agent decides when to retrieve | Multiple sources | Docs + web + DB |
| **HITL** | Human approves risky steps | Money, email, deletion | Approval bot |
| **Multi-agent** | Specialist agents + a supervisor | Large, mixed tasks | Researcher + writer + reviewer |
| **Evaluator loop** | One model checks another's output | Quality-critical work | Code generator + reviewer |

> 💡 **Start simple.** Use the least complex pattern that solves the problem: a single call beats a chain, a chain beats an agent. Add loops, tools and memory only when you need them.

## 5️⃣ Which level do I need? (decision guide)

| If you need... | Use | Level |
|---|---|---|
| A text answer | `model.invoke` | 1 |
| The model to take actions | Tools + graph loop | 2 |
| The bot to remember the chat | Checkpointer + `thread_id` | 3 |
| Human sign-off on risky actions | `interrupt` | 3 |
| Answers from your own files | RAG | 4 |
| Tools shared across apps | MCP server | 5 |
| All of the above | Compose them (next section) | 1 to 5 |

## 6️⃣ Putting it all together (the target architecture)

```mermaid
flowchart LR
    U[User / UI] --> API[Express]
    API --> AG["LangGraph agent<br/>+ checkpointer (L3)"]
    AG <--> LLM[Gemini (L1)]
    AG --> LT["Local tools (L2)"]
    AG --> RAGT["search_docs → vector store (L4)"]
    AG --> MC["MCP client (L5)"] --> MS1["MCP server: calculator"]
    MC --> MS2["MCP server: GitHub / files / DB"]
    AG -. risky tool .-> HITL["⏸ interrupt (L3)"] --> U
```

**Build order that works:** (1) LLM call → (2) one tool + graph → (3) add memory → (4) add RAG as a tool → (5) move shared tools into MCP → (6) add approval on risky tools → (7) add tests and logging.

## 7️⃣ Production concerns (beyond the five levels)

| Area | What to do |
|---|---|
| **Safety** | Allow-lists for tools, human approval, treat tool output and documents as untrusted (prompt injection) |
| **Reliability** | try/catch, retries, `recursionLimit`, timeouts |
| **Cost** | Smaller models for easy steps, limit `k`, trim context, cache embeddings |
| **Quality** | Test questions, compare answers after each change, tracing (LangSmith) |
| **Security** | Secrets in `.env`, auth on every endpoint, least-privilege tools |
| **Scale** | Persistent stores (MongoDB, Qdrant), HTTP MCP servers, queues for long jobs |

## 8️⃣ One-paragraph summary

> An **agent** = an **LLM (brain)** + **tools (hands)** + a **graph loop (plan and repeat)** + **memory (notebook)** + **human approval (safety brake)** + **RAG (library)** + **MCP (universal plug)**. Level 1 gives you the brain, Level 2 the hands and loop, Level 3 the notebook and brake, Level 4 the library, and Level 5 the plug.

---

# 📖 AI terms quick glossary

> Full table with examples: [Level 1 glossary](./Level1/notes.md#-ai-glossary-common-terms-and-what-they-mean)

| Term | Meaning | Example |
|---|---|---|
| LLM | Model trained on lots of text | Gemini |
| Prompt / system prompt | Your input / hidden rules | `"You are a pirate"` |
| Token | ~4 characters of text | `"Hello world"` ≈ 2 |
| Context window | Max tokens at once | 1M-token window |
| Temperature | Randomness (0 = stable) | 0 for code |
| Hallucination | Confident false answer | Invented book |
| Embedding | Meaning as numbers | "car" ≈ "automobile" |
| RAG | Retrieve, then answer | Chat with PDF |
| Tool calling | Model asks code to run a function | `addition_tool(3,4)` |
| Agent | LLM that acts in a loop | Support bot |
| Checkpoint / thread | Saved state / one conversation | `thread_id` |
| HITL | Human approves | "Send email? yes" |
| MCP | Standard plug for tools | Calculator server |
| Prompt injection | Text that hijacks the model | "Ignore your rules" |
| Grounding | Answer from given facts | "Only use the context" |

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

## 🟠 Level 5: MCP
📘 [Full notes](./Level5-MCP/notes.md) · 📄 [README](./Level5-MCP/README.md)

> 💡 **Remember it as:** USB-C for AI tools. **Server** = kitchen (has the tools), **client** = waiter (carries messages), **LLM** = customer (decides what to order).

| Concept | One-line definition | Minimal example | Use case |
|---|---|---|---|
| MCP | Open standard to plug tools into AI apps | host ↔ client ↔ server | Reusable tools |
| Host / client / server | App / its connector / tool provider | `client.js` / `Client` / `server.js` | Architecture |
| Transport | How messages travel | stdio (child process), HTTP | Local vs remote |
| Primitives | What a server offers | tools, resources, prompts | Actions, data, templates |
| `McpServer` | Server object | `new McpServer({name,version})` | Calculator |
| `registerTool` | Declare a tool | `registerTool("addition",{description,inputSchema},fn)` | Actions |
| Result format | Always a content array | `{content:[{type:"text",text}]}` | Responses |
| `StdioServerTransport` | Server listens on stdin/stdout | `await server.connect(t)` | Local server |
| `Client` + `StdioClientTransport` | Spawn server and connect | `{command:process.execPath,args:["./server.js"]}` | App side |
| `listTools` | Discover tools at runtime | `const {tools}=await client.listTools()` | Dynamic tools |
| Bridge to LLM | Map `inputSchema` → `parameters` | `bindTools(tools.map(...))` | Tool use |
| `callTool` | Execute a tool | `client.callTool({name,arguments})` | Actions |
| ➕ Inspector | Test visually | `npx @modelcontextprotocol/inspector node server.js` | Debugging |
| ➕ Resources / prompts | Read-only data / templates | `registerResource`, `registerPrompt` | Context |
| ➕ Result loop | Send tool output back to the LLM | `role:"tool"` message | Multi-step |
| ➕ `isError` | Report tool failure | `{isError:true,content:[...]}` | Recovery |
| ➕ Security | Least privilege + approval | HITL before risky tools | Production |

> 💡 **L5 in one line:** `server.registerTool(...)` → `client.listTools()` → `bindTools` → `client.callTool(...)`.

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

### MCP pattern
```js
// server.js: run by the client, never by you
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
const server = new McpServer({ name: "calculator", version: "1.0.0" });
server.registerTool("addition",
  { description: "add two numbers", inputSchema: z.object({ a: z.number(), b: z.number() }) },
  async ({ a, b }) => ({ content: [{ type: "text", text: String(a + b) }] }));
await server.connect(new StdioServerTransport());     // no console.log here!

// client.js
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
const client = new Client({ name: "client", version: "1.0.0" });
await client.connect(new StdioClientTransport({ command: process.execPath, args: ["./server.js"] }));
const { tools } = await client.listTools();
const llm = model.bindTools(tools.map(t => ({ type: "function",
  function: { name: t.name, description: t.description, parameters: t.inputSchema } })));
const r = await client.callTool({ name: "addition", arguments: { a: 4, b: 5 } });  // r.content[0].text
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
    subgraph L5["🟠 Level 5: MCP"]
      T1[McpServer + registerTool] --> T2[stdio transport]
      T2 --> T3[Client.listTools]
      T3 --> T4[bindTools bridge]
      T4 --> T5[callTool]
    end
    D --> N
    S --> D
    R -. as a tool .-> E
    E -. same tool idea, shared .-> T1
    T5 -. tool results .-> G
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
    Level 5
      MCP server
      MCP client
      Transports
      Tools resources prompts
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
| 21 | `console.log` inside a stdio MCP server (corrupts the protocol) | Use `console.error` |
| 22 | Running `server.js` yourself and expecting output | The client spawns it; test with the Inspector |
| 23 | Returning a plain string from an MCP tool | Return `{ content: [{ type:"text", text }] }` |
| 24 | Using `args` instead of `arguments` in `callTool` | `callTool({ name, arguments })` |
| 25 | Handling only `tool_calls[0]` and never sending results back to the LLM | Loop over all calls and push `role:"tool"` messages |
| 26 | Wrong relative path to `server.js` | Start the client from its folder or use an absolute path |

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

**Level 5**
21. What is MCP, and how is it different from a Level 2 `tool()`?
22. Who are the host, client and server in your project?
23. What happens, step by step, between `npm run client` and a tool result?
24. Why can't a stdio server use `console.log`?
25. How do MCP tools reach the LLM?
26. Name the three MCP primitives and who controls each.
27. What are the risks of MCP servers, and how do you reduce them?

**Agentic AI (overall)**
28. How is an agent different from a chatbot and from a fixed prompt chain?
29. Which pieces make a production-ready agent, and which level teaches each?
30. How would you combine RAG, MCP and HITL in one assistant?

<details><summary>💡 Answer key</summary>

1. `invoke` returns the whole reply; `stream` yields chunks. 2. Randomness; 0 for extraction and code. 3. A chunk of text (about 4 characters); cost and limits are in tokens. 4. Each request sends only its own prompt. 5. An agent chooses tools and loops. 6. Your code (`ToolNode`). 7. agent → (tool_calls) → tool_node → agent → (none) → end. 8. Defines how new values merge into old (append vs replace). 9. `recursionLimit` plus safe routing. 10. A saver that stores state per step; `thread_id` selects the conversation. 11. `interrupt` pauses and saves; `Command({resume})` with the same thread loads state and returns the answer from `interrupt`. 12. Resume re-executes the node so `interrupt()` can return the value. 13. Within a thread (checkpointer) vs across threads (store). 14. Authenticate users, bind thread to owner, check the thread is paused, and validate the answer. 15. RAG supplies knowledge at question time (easy to update); fine-tuning changes behaviour or style. 16. Ingest: load, chunk, embed, store. Query: embed question, search top-k, build prompt with context, generate. 17. So ideas aren't cut at boundaries; start around 500 to 1000 characters and tune with test questions. 18. A vector of meaning; different models give incompatible spaces. 19. Grounded system prompt, score thresholds, show sources, refuse when nothing is found. 20. Wrap retrieval in `tool()` so the agent searches only when needed and can combine it with other tools. 21. MCP is a standard for tools living in separate servers that any AI app can use; `tool()` lives inside one app. 22. Host and client: `client.js`; server: `server.js`. 23. The client spawns `server.js`, handshakes, lists tools, binds them to Gemini; per request Gemini returns `tool_calls`, the client runs `callTool`, the server returns `content`. 24. stdout carries the protocol messages; logs must go to stderr. 25. Convert each `{name, description, inputSchema}` into `{type:"function", function:{name, description, parameters}}` and `bindTools`. 26. Tools (model), resources (app), prompts (user). 27. Prompt injection, over-powered tools, untrusted servers, leaked secrets; use least privilege, trusted servers, allow-lists and human approval. 28. An agent loops and acts with tools toward a goal; a chatbot answers once; a chain follows fixed steps. 29. LLM (L1), tools and graph loop (L2), memory and HITL (L3), RAG (L4), MCP (L5), plus safety, reliability, cost and testing. 30. Expose retrieval and other actions as tools (local or via MCP), run them in a LangGraph loop with a checkpointer, and `interrupt` before risky tools.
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

### 🟠 Level 5
- [ ] Why MCP (USB-C analogy) and host / client / server
- [ ] stdio vs HTTP transport
- [ ] Tools, resources, prompts
- [ ] `McpServer`, `registerTool`, Zod `inputSchema`, `content[]` result
- [ ] `StdioClientTransport`, `connect`, `listTools`, `callTool`
- [ ] Bridging MCP tools to `bindTools`
- [ ] Result loop, `isError`, Inspector
- [ ] MCP security

### 🤖 Agentic AI overall
- [ ] Can explain agent vs chatbot vs chain
- [ ] Know the building blocks and their levels
- [ ] Can draw the full architecture from memory
- [ ] Know the patterns and when to use each
- [ ] Know the AI glossary terms (Level 1)

### 🛡️ Security and quality
- [ ] No keys in code or comments; `.env` ignored
- [ ] Input validation and try/catch on routes
- [ ] Auth on resume endpoint
