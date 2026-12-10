# 📘 Level 3: Memory and Human-in-the-Loop (HITL)

[![Level](https://img.shields.io/badge/Level-3-red)](./README.md) ![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-red) ![Status](https://img.shields.io/badge/Status-Complete-blue)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📄 [Level README](./README.md) · ⬅️ [Level 2 notes](../Level2-AI-agent/notes.md)

> 📖 Unsure about a term (checkpoint, thread, HITL, guardrails)? See the [AI glossary in Level 1](../Level1/notes.md#-ai-glossary-common-terms-and-what-they-mean).

**Overview.** Level 2 agents forget everything and act without asking. Level 3 fixes both. A **checkpointer** (MongoDB) saves the graph's state under a `thread_id`, giving **memory** and the ability to pause and resume. With `interrupt()` the graph pauses for a human to approve or reject a sensitive action, then continues when you send `Command({ resume })`.

---

## ✅ Learning objectives

- [ ] Explain short-term memory, checkpoints and threads
- [ ] Persist state with `MongoDBSaver`
- [ ] Define custom state with `StateSchema` and Zod
- [ ] Route on state flags (`approvalRequires`)
- [ ] Pause with `interrupt()` and resume with `Command({ resume })`
- [ ] Design a two-endpoint approval API
- [ ] ➕ Detect paused runs, use `Command({ goto })`, inspect history, trim messages, use long-term memory

## 🗺️ Concept map

```mermaid
flowchart TD
    A[Checkpointer] --> B[thread_id]
    A --> C[MongoDBSaver]
    D[Custom StateSchema] --> E[Routing flags]
    E --> F[interrupt]
    F --> G[Command resume]
    A --> F
    G --> H[Two-endpoint API]
    A -.NEW.-> I[getState · history · trimming · long-term store]
    G -.NEW.-> J[Command goto/update · edit approval]
```

---

# 📖 Concepts covered

### Concept 1: Checkpointer and short-term memory

**📖 Definition.** A checkpointer saves a snapshot (**checkpoint**) of the graph state after every step. This gives **short-term memory** inside one conversation.

**🧠 How it works.**
```
step 1 ─► save checkpoint ─► step 2 ─► save checkpoint ─► ...
                  (state can be reloaded later)
```

**💻 Example.**
```js
const graph = builder.compile({ checkpointer });   // memory ON
```
Expected output: none; every run is now saved.

**🎯 Real-world uses**
- Chatbots that remember the conversation
- Resuming after a server restart
- Pausing for approval

**⚠️ Common mistakes / tips**
> ⚠️ `MemorySaver` loses data on restart. Use a database saver in production.

---

### Concept 2: `thread_id`

**📖 Definition.** An id that names one conversation. The same id continues it; a new id starts fresh.

**🧠 How it works.**
```
thread "user01" ─► checkpoints A, B, C
thread "user02" ─► checkpoints X, Y
```

**💻 Example.**
```js
await graph.invoke({ prompt: "Hi" }, { configurable: { thread_id: "user01" } });
await graph.invoke({ prompt: "Again" }, { configurable: { thread_id: "user01" } }); // same thread
```
Expected output: the second call sees the state saved by the first.

**🎯 Real-world uses**
- One thread per user or chat window
- Separate support tickets
- Multiple parallel conversations

**⚠️ Common mistakes / tips**
> ⚠️ Your `/chat` makes a new `randomUUID()` each call, so nothing carries over. Reuse an id for chat memory.

---

### Concept 3: `MongoDBSaver`

**📖 Definition.** A checkpointer that stores checkpoints in MongoDB so state survives restarts.

**🧠 How it works.**
```
graph ──► MongoDBSaver ──► MongoClient ──► MongoDB (collections for checkpoints)
```

**💻 Example.** (your code)
```js
import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const checkpointer = new MongoDBSaver({ client });
```
Expected output: checkpoints appear in your MongoDB database after a run.

**🎯 Real-world uses**
- Production chat memory
- Long-running approvals
- Audit trail of agent steps

**⚠️ Common mistakes / tips**
> ⚠️ A missing `MONGODB_URI` makes `new MongoClient(undefined)` throw at startup.
> 💡 `dns.setServers([...])` in your code works around DNS problems with Atlas SRV URLs.

---

### Concept 4: Custom state with `StateSchema`

**📖 Definition.** Your own state fields, defined with Zod, instead of the message-only state from Level 2.

**🧠 How it works.** Each node returns only the fields it changes.

**💻 Example.** (your code)
```js
import { StateSchema } from "@langchain/langgraph";
import { z } from "zod";

const customState = new StateSchema({
  prompt: z.string(),
  approvalRequires: z.boolean(),
  aiResponse: z.string(),
  approved: z.boolean(),
  result: z.string(),
});
```
Expected output: none; the graph now carries these five fields.

**🎯 Real-world uses**
- Workflows with business fields (order id, status)
- Approval flows
- Multi-step forms

**⚠️ Common mistakes / tips**
> 💡 Keep state small and serialisable (strings, numbers, booleans, plain objects).

---

### Concept 5: Routing on state flags

**📖 Definition.** The agent sets a flag (`approvalRequires`) and a router sends the run to the approval step or to the end.

**🧠 How it works.**
```mermaid
flowchart LR
    A[agent] -->|approvalRequires=true| P[approval]
    A -->|false| E([__end__])
```

**💻 Example.** (your code)
```js
const shouldContinue = async (state) => (state.approvalRequires ? "approval" : "__end__");
```
Expected output: "Hello" → `__end__`; "Send an email" → `approval`.

**🎯 Real-world uses**
- Risk-based approvals
- Escalation to humans
- Content moderation

**⚠️ Common mistakes / tips**
> ⚠️ Don't rely only on the LLM's own flag for security. Add code-side rules too (for example tool allow-lists).

---

### Concept 6: `interrupt()`: pausing for a human

**📖 Definition.** `interrupt(payload)` stops the graph, saves state, and returns `payload` to the caller. When resumed, `interrupt()` returns the human's answer.

**🧠 How it works.**
```
approvalNode runs ─► interrupt(payload) ─► ⏸ saved in MongoDB
                                           (caller receives payload)
```

**💻 Example.** (your code)
```js
import { interrupt } from "@langchain/langgraph";

const approvalNode = async (state) => {
  const answer = interrupt({
    message: "Do you approve this action?",
    prompt: state.prompt,
    aiResponse: state.aiResponse,
  });
  return { approved: String(answer).trim().toLowerCase() === "yes" };
};
```
Expected output: the first run pauses; after resume, `approved` is `true` for `"yes"`.

**🎯 Real-world uses**
- Approving payments or deletions
- Reviewing drafts before sending
- Asking the user for missing info

**⚠️ Common mistakes / tips**
> ⚠️ A checkpointer is **required**.
> ⚠️ On resume the node **restarts from its top**, so keep code before `interrupt()` free of side effects.

---

### Concept 7: `Command({ resume })`

**📖 Definition.** The object you pass to `invoke` to continue a paused run and supply the human's answer.

**🧠 How it works.**
```
invoke(new Command({resume:"yes"}), {thread_id}) ─► load checkpoint ─► interrupt() returns "yes" ─► continue
```

**💻 Example.** (your code)
```js
import { Command } from "@langchain/langgraph";

const result = await graph.invoke(
  new Command({ resume: String(answer) }),
  { configurable: { thread_id: threadId } }   // must match the paused thread
);
```
Expected output: `{ result: "action approved " }` for `"yes"`, `"action reject by human"` otherwise.

**🎯 Real-world uses**
- Approve/reject buttons in a UI
- Slack approval messages
- Manager sign-off

**⚠️ Common mistakes / tips**
> ⚠️ A wrong or missing `thread_id` cannot find the paused run.

---

### Concept 8: Two-endpoint HITL API design

**📖 Definition.** One endpoint starts the run, a second resumes it, because the pause lasts longer than one HTTP request.

**🧠 How it works.**
```mermaid
sequenceDiagram
    participant U as User
    participant API as Express
    participant G as Graph
    U->>API: POST /chat {prompt}
    API->>G: invoke(thread_id = UUID)
    G-->>API: paused at approval
    API-->>U: {threadId, ai}
    U->>API: POST /chat/resume {threadId, answer}
    API->>G: invoke(Command{resume})
    G-->>API: result
    API-->>U: {result}
```

**💻 Example.** (your code, shortened)
```js
app.post("/chat", async (req, res) => {
  const threadId = randomUUID();
  const result = await graph.invoke({ prompt: req.body.prompt }, { configurable: { thread_id: threadId } });
  res.json({ threadId, result: result.result, ai: result.aiResponse });
});

app.post("/chat/resume", async (req, res) => {
  const { threadId, answer } = req.body;
  const result = await graph.invoke(new Command({ resume: String(answer) }), { configurable: { thread_id: threadId } });
  res.json({ threadId, result: result.result });
});
```
Expected output: `/chat` → `{threadId:"…", ai:"…"}`; `/chat/resume` → `{threadId:"…", result:"action approved "}`

**🎯 Real-world uses**
- Human review queues
- Approval dashboards
- Long-running workflows

**⚠️ Common mistakes / tips**
> ⚠️ Anyone holding a `threadId` can approve. Add authentication and tie each thread to its owner.

---

### Concept 9: `randomUUID()` for thread ids

**📖 Definition.** Node's built-in generator for unique ids, used so threads never collide.

**🧠 How it works.** Produces a random 128-bit id as a string.

**💻 Example.**
```js
import { randomUUID } from "node:crypto";
console.log(randomUUID());
```
Expected output: something like `3b241101-e2bb-4255-8caf-4136c566a962`

**🎯 Real-world uses**
- Thread ids
- Request ids for logging
- Database keys

**⚠️ Common mistakes / tips**
> 💡 Generate the id once per conversation and return it to the client.

---

# ➕ Additional concepts (NEW)

### Concept 10 (NEW): Detecting a paused run (`getState`)

**📖 Definition.** Inspecting a thread to see whether it is waiting for a human and what its state is.

**🧠 How it works.** `snapshot.next` lists the nodes about to run; non-empty means paused.

**💻 Example.**
```js
const snap = await graph.getState({ configurable: { thread_id: threadId } });
console.log(snap.next);    // [ 'approval' ] means waiting
console.log(snap.values);  // current state fields
```
Expected output: `[ 'approval' ]` then the state object.

**🎯 Real-world uses**
- Showing a "pending approvals" list
- Preventing double resume
- Debugging stuck runs

**⚠️ Common mistakes / tips**
> ⚠️ Calling resume on a thread that isn't paused can start unexpected work. Check first.

---

### Concept 11 (NEW): `Command({ goto, update })`

**📖 Definition.** A node can return a `Command` to update state **and** choose the next node in one step.

**🧠 How it works.**
```
return new Command({ update:{approved:true}, goto:"action" })
```

**💻 Example.**
```js
const approvalNode = async (state) => {
  const answer = interrupt({ message: "Approve?" });
  const ok = String(answer).toLowerCase() === "yes";
  return new Command({ update: { approved: ok }, goto: ok ? "action" : "__end__" });
};
```
Expected output: `"yes"` goes to `action`; anything else ends the run.

**🎯 Real-world uses**
- Dynamic routing inside a node
- Cleaner approval and rejection paths
- Handing off between agents

**⚠️ Common mistakes / tips**
> 💡 Use `goto` when routing is decided inside the node. Use conditional edges when it depends only on state.

---

### Concept 12 (NEW): Edit-and-approve pattern

**📖 Definition.** The human can **change** the proposed action before approving, not just say yes or no.

**🧠 How it works.** The resume value is an object, for example `{ decision, content }`.

**💻 Example.**
```js
const reply = interrupt({ draft: state.aiResponse });          // human sees the draft
const final = reply.decision === "edit" ? reply.content : state.aiResponse;
return { aiResponse: final, approved: reply.decision !== "reject" };
```
Resume with: `new Command({ resume: { decision: "edit", content: "Hi Bob, running late." } })`
Expected output: the edited text is used for the action.

**🎯 Real-world uses**
- Reviewing emails before sending
- Adjusting refund amounts
- Fixing generated code before running it

**⚠️ Common mistakes / tips**
> ⚠️ Validate the resume payload (decision must be one of the known values).

---

### Concept 13 (NEW): Running real tools after approval

**📖 Definition.** In your project the tools are bound but never run, and `actionNode` only returns text. The complete pattern runs the tool **after** approval.

**🧠 How it works.**
```
agent (proposes tool call) ─► approval ⏸ ─► tool_node (runs tool) ─► agent (final answer)
```

**💻 Example.**
```js
const actionNode = async (state) => {
  if (!state.approved) return { result: "action rejected by human" };
  const out = await tool3.invoke({ email: state.email, content: state.aiResponse });
  return { result: out };
};
```
Expected output: `email sent successfully to bob@x.com with content …` only after approval.

**🎯 Real-world uses**
- Safe email or Slack sending
- Approved database writes
- Gated deployments

**⚠️ Common mistakes / tips**
> ⚠️ Never run the dangerous tool before the interrupt.

---

### Concept 14 (NEW): State history and time travel

**📖 Definition.** Every checkpoint is kept, so you can list past states and replay from one.

**🧠 How it works.**
```
checkpoint 1 ─► 2 ─► 3 ─► 4   (getStateHistory lists them, newest first)
              ▲ replay or fork from here
```

**💻 Example.**
```js
const cfg = { configurable: { thread_id: threadId } };
for await (const s of graph.getStateHistory(cfg)) {
  console.log(s.next, Object.keys(s.values));
}
```
Expected output: one line per checkpoint.

**🎯 Real-world uses**
- Debugging an agent's decisions
- "Undo" and retry
- Audit logs

**⚠️ Common mistakes / tips**
> 💡 The history grows with every step. Plan cleanup for old threads.

---

### Concept 15 (NEW): Managing long conversations (trim and summarise)

**📖 Definition.** With memory on, messages accumulate and eventually exceed the model's context window. Trim or summarise old ones.

**🧠 How it works.**
```
[m1 m2 m3 ... m200] ─► trimMessages(max tokens) ─► [latest messages only]
```

**💻 Example.**
```js
import { trimMessages } from "@langchain/core/messages";
const trimmed = await trimMessages(state.messages, {
  maxTokens: 1000, strategy: "last", tokenCounter: model, includeSystem: true,
});
const result = await model.invoke(trimmed);
```
Expected output: only the most recent messages (within 1000 tokens) reach the model.

**🎯 Real-world uses**
- Long support chats
- Controlling cost
- Avoiding "context too long" errors

**⚠️ Common mistakes / tips**
> ⚠️ Trimming can drop important facts. Summarise them or store them in long-term memory.

---

### Concept 16 (NEW): Long-term memory (Store)

**📖 Definition.** Facts that persist **across threads** (for example a user's preferences), kept in a key-value or vector store, separate from checkpoints.

**🧠 How it works.**

| | Short-term | Long-term |
|---|---|---|
| Scope | One thread | All threads |
| Tool | Checkpointer | Store |
| Example | "What I just asked" | "Prefers Python" |

**💻 Example.** (in-memory store)
```js
import { InMemoryStore } from "@langchain/langgraph";
const store = new InMemoryStore();

await store.put(["users", "u1"], "prefs", { language: "Python" });
const item = await store.get(["users", "u1"], "prefs");
console.log(item.value);
```
Expected output: `{ language: 'Python' }`

**🎯 Real-world uses**
- Personalisation
- Remembering past issues
- Knowledge a bot builds over time

**⚠️ Common mistakes / tips**
> ⚠️ `InMemoryStore` is lost on restart. Use a persistent store in production.

---

## 📊 Quick summary table

| Concept | Purpose | Example | Use case |
|---|---|---|---|
| Checkpointer | Save state each step | `compile({checkpointer})` | Memory |
| `thread_id` | Name a conversation | `configurable:{thread_id}` | Per-user chat |
| `MongoDBSaver` | Persist checkpoints | `new MongoDBSaver({client})` | Production |
| `StateSchema` | Custom state | `new StateSchema({...})` | Workflows |
| State-flag routing | Branch on state | `approvalRequires` | Approval gate |
| `interrupt` | Pause for human | `interrupt({...})` | Approvals |
| `Command({resume})` | Continue | `new Command({resume})` | Resume run |
| Two-endpoint API | Start and resume | `/chat`, `/chat/resume` | Review queue |
| `randomUUID` | Unique ids | `randomUUID()` | Thread ids |
| ➕ `getState` | Inspect pause | `snap.next` | Pending list |
| ➕ `Command({goto})` | Route inside node | `goto:"action"` | Branching |
| ➕ Edit pattern | Human edits action | `{decision, content}` | Draft review |
| ➕ Tools after approval | Safe execution | `tool3.invoke()` in action | Email send |
| ➕ History | Replay and debug | `getStateHistory` | Audit |
| ➕ Trim / summarise | Limit context | `trimMessages` | Long chats |
| ➕ Store | Cross-thread facts | `store.put/get` | Personalisation |

---

## 📝 Practice questions

**🟢 Easy**
1. What is a checkpoint?
2. What does `thread_id` identify?
3. Why is a checkpointer required for `interrupt`?
4. What does `Command({ resume })` carry?
5. What is the difference between `MemorySaver` and `MongoDBSaver`?

**🟡 Medium**
6. Why does your `/chat` not remember earlier messages, and how would you fix it?
7. What happens to code before `interrupt()` when the node resumes?
8. Write the routing function for "approve → action, reject → end".

**🔴 Challenging**
9. Extend the flow so an approved email is **actually sent** with `tool3`, with `email` and `content` stored in state. Which nodes change?
10. Design a `GET /pending` endpoint that lists paused threads and a safe `/chat/resume` that rejects threads that are not paused. Which API calls do you use?

<details><summary>💡 Hints</summary>

1. A saved snapshot of state. 3. The paused state must be stored somewhere. 6. It creates a new `randomUUID()` per call; reuse an id. 7. It runs again. 9. Add `email` to the state, set it in `agent`, run `tool3` in `actionNode` only if `approved`. 10. `graph.getState(...).next` is non-empty when paused.
</details>

⬅️ [Level 2](../Level2-AI-agent/notes.md) · 📚 [Master notes](../MASTER_NOTES.md)
