# 📘 Level 2: Agents, Tools and LangGraph

[![Level](https://img.shields.io/badge/Level-2-yellow)](./README.md) ![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-yellow) ![Status](https://img.shields.io/badge/Status-Complete-blue)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📄 [Level README](./README.md) · ⬅️ [Level 1 notes](../Level1/notes.md) · ➡️ [Level 3 notes](<../Level3- Memory_and_Human_In_the_Loop/notes.md>)

> 📖 Unsure about a term (agent, tool calling, ReAct, state)? See the [AI glossary in Level 1](../Level1/notes.md#-ai-glossary-common-terms-and-what-they-mean).

**Overview.** Level 1 could only talk. In Level 2 the model can **act**. You give it tools (web search, custom functions), and a LangGraph graph loops: the model decides, your code runs the tool, the result goes back to the model, until it can give a final answer. This is an **agent**.

---

## ✅ Learning objectives

- [ ] Explain agent vs chatbot
- [ ] Create custom tools with `tool()` and Zod schemas
- [ ] Use a built-in tool (`TavilySearch`)
- [ ] Bind tools to a model and read `tool_calls`
- [ ] Build a `StateGraph` with nodes, edges and conditional edges
- [ ] Run tools with `ToolNode`
- [ ] Use `createAgent` as a shortcut
- [ ] ➕ Use reducers, recursion limits, structured output, parallel calls, streaming

## 🗺️ Concept map

```mermaid
flowchart TD
    A[Agent idea] --> B[tool + Zod]
    A --> C[TavilySearch]
    B --> D[bindTools]
    C --> D
    D --> E[StateGraph]
    E --> F[Nodes / Edges]
    F --> G[Conditional edges]
    G --> H[ToolNode]
    H --> I[ReAct loop]
    I --> J[createAgent shortcut]
    I -.NEW.-> K[Reducers · Limits · Structured output · Streaming]
```

---

# 📖 Concepts covered

### Concept 1: Agent vs chatbot

**📖 Definition.** An agent is an LLM that can choose actions (tools) and repeat until the task is done. A chatbot only answers from its own knowledge.

**🧠 How it works.**
```
Chatbot : prompt ─► LLM ─► text
Agent   : prompt ─► LLM ─► tool? ─► result ─► LLM ─► ... ─► text
```

**💻 Example.**
```
User : "What is 3 + 4, then email me the result?"
Agent: calls addition_tool → calls email_sender → replies "Done"
```
Expected output: a final message confirming both steps.

**🎯 Real-world uses**
- Customer-support agents that look up orders
- Research assistants that search the web
- DevOps helpers that read logs

**⚠️ Common mistakes / tips**
> 💡 Not every problem needs an agent. If one LLM call is enough, use Level 1.

---

### Concept 2: Custom tools with `tool()`

**📖 Definition.** A tool is a normal function wrapped with a **name**, **description** and **argument schema** so the LLM can request it.

**🧠 How it works.**
```
tool(fn, { name, description, schema })
         │       │            └─ argument contract (Zod)
         │       └─ tells the LLM WHEN to use it
         └─ what the LLM writes in tool_calls
```

**💻 Example.** (from your code)
```js
import { tool } from "langchain";
import { z } from "zod";

const tool3 = tool(
  ({ email, content }) => `email sent successfully to ${email} with content ${content}`,
  {
    name: "email_sender",
    description: "use this tool for sending the email to the user",
    schema: z.object({
      email: z.string().describe("sender email"),
      content: z.string().describe("body of the email main content"),
    }),
  }
);
console.log(await tool3.invoke({ email: "a@b.com", content: "Hi" }));
```
Expected output: `email sent successfully to a@b.com with content Hi`

**🎯 Real-world uses**
- Sending email or Slack messages
- Querying a database
- Calling internal APIs

**⚠️ Common mistakes / tips**
> ⚠️ A vague `description` makes the LLM pick the wrong tool or never use it.
> 💡 One tool, one job. Return short strings or JSON.

---

### Concept 3: Zod schemas

**📖 Definition.** Zod describes the shape of data and validates it. For tools it defines and checks the arguments.

**🧠 How it works.**

| Zod | Meaning |
|---|---|
| `z.string()`, `z.number()`, `z.boolean()` | Primitives |
| `z.enum(["a","b"])` | One of fixed values |
| `z.array(z.string())` | List |
| `z.object({...})` | Object |
| `.optional()` | Not required |
| `.describe("...")` | Hint for the LLM |

**💻 Example.**
```js
const Add = z.object({ a: z.number(), b: z.number() });
console.log(Add.safeParse({ a: 1, b: 2 }).success);   // true
console.log(Add.safeParse({ a: "x", b: 2 }).success); // false
```
Expected output: `true` then `false`

**🎯 Real-world uses**
- Validating tool input
- Validating request bodies
- Typed LLM output (see Concept 12)

**⚠️ Common mistakes / tips**
> 💡 Add `.describe()` to each field: the LLM reads it.

---

### Concept 4: Built-in tool, `TavilySearch`

**📖 Definition.** A ready-made web-search tool. You configure it; no function to write.

**🧠 How it works.** Needs `TAVILY_API_KEY` in `.env`. Returns search results the LLM can read.

**💻 Example.**
```js
import { TavilySearch } from "@langchain/tavily";
const search = new TavilySearch({ maxResults: 5, topic: "general" });
const r = await search.invoke({ query: "Latest Node.js LTS version" });
console.log(r.results?.length);
```
Expected output: a number up to `5`

**🎯 Real-world uses**
- Up-to-date answers
- Research and fact checking
- News summaries

**⚠️ Common mistakes / tips**
> ⚠️ Keep the API key in `.env`, never in a code comment.

---

### Concept 5: `bindTools` and `tool_calls`

**📖 Definition.** `bindTools(tools)` tells the model which tools exist. The model then replies with `tool_calls` (a request) instead of text when it needs one.

**🧠 How it works.** The model **never runs** the tool. It only asks; your code runs it.

**💻 Example.**
```js
const model = new ChatGoogle("gemini-2.5-flash").bindTools([tool2]);
const r = await model.invoke("Add 3 and 4");
console.log(r.tool_calls);
```
Expected output: `[ { name: 'addition_tool', args: { a: 3, b: 4 }, id: '...' } ]`

**🎯 Real-world uses**
- Letting the LLM trigger actions
- Choosing between several tools
- Extracting structured arguments from text

**⚠️ Common mistakes / tips**
> ⚠️ `tool_calls` is an empty array (not missing) for plain answers.

---

### Concept 6: `StateGraph` and `MessagesAnnotation`

**📖 Definition.** A graph holds shared **state** that nodes read and update. `MessagesAnnotation` is a built-in state `{ messages: [] }` that appends new messages.

**🧠 How it works.**
```
state = { messages: [m1] } ──node returns {messages:[m2]}──► { messages: [m1, m2] }
```

**💻 Example.**
```js
import { StateGraph, MessagesAnnotation } from "@langchain/langgraph";
const builder = new StateGraph(MessagesAnnotation);
```
Expected output: no output; `builder` is ready for nodes and edges.

**🎯 Real-world uses**
- Chat-style agents
- Workflows that keep a conversation history
- Multi-step pipelines

**⚠️ Common mistakes / tips**
> 💡 A node returns only the **change**, not the whole state.

---

### Concept 7: Nodes and edges

**📖 Definition.** A **node** is a function `(state) => update`. An **edge** is a fixed transition between nodes. `"__start__"` and `"__end__"` mark entry and exit.

**🧠 How it works.**
```
__start__ ──► agent ──► ...
```

**💻 Example.** (your agent node)
```js
const agent = async (state) => {
  const result = await model.invoke(state.messages);
  return { messages: [result] };          // appended to state
};
builder.addNode("agent", agent).addEdge("__start__", "agent");
```
Expected output: none; the graph now starts at `agent`.

**🎯 Real-world uses**
- Splitting a task into steps
- Reusing steps across workflows
- Easy debugging per node

**⚠️ Common mistakes / tips**
> ⚠️ Node names must be unique, and every node must be reachable from `__start__`.

---

### Concept 8: Conditional edges (routing)

**📖 Definition.** A function that looks at the state and returns the **name of the next node**.

**🧠 How it works.**
```
agent ──► shouldContinue(state) ──┬─► "tool_node"
                                  └─► "__end__"
```

**💻 Example.** (your router, with a safer check)
```js
const shouldContinue = (state) => {
  const last = state.messages.at(-1);
  return last.tool_calls?.length > 0 ? "tool_node" : "__end__";
};
builder.addConditionalEdges("agent", shouldContinue);
```
Expected output: routes to `tool_node` when the model asked for a tool, else ends.

**🎯 Real-world uses**
- Retry or escalate logic
- Approval gates (Level 3)
- Branching by intent

**⚠️ Common mistakes / tips**
> ⚠️ Return a name that exists, or the run fails.

---

### Concept 9: `ToolNode`

**📖 Definition.** A prebuilt node that reads the model's `tool_calls`, runs the matching tools, and appends the results as `ToolMessage`s.

**🧠 How it works.**
```
AIMessage{tool_calls} ─► ToolNode ─► runs tool ─► ToolMessage ─► back to agent
```

**💻 Example.**
```js
import { ToolNode } from "@langchain/langgraph";
const toolNode = new ToolNode([tool1, tool2, tool3]);
builder.addNode("tool_node", toolNode).addEdge("tool_node", "agent");
```
Expected output: none; tool results now flow back to the agent.

**🎯 Real-world uses**
- Running many tools without custom code
- Parallel tool execution
- Standard error handling for tools

**⚠️ Common mistakes / tips**
> ⚠️ Give `ToolNode` the same tools you bound to the model.

---

### Concept 10: The ReAct loop (full graph)

**📖 Definition.** **Re**ason → **Act** → observe → repeat. The agent keeps cycling until no tool is requested.

**🧠 How it works.**
```mermaid
flowchart TD
    S([__start__]) --> A[agent]
    A -- tool_calls --> T[tool_node]
    T --> A
    A -- none --> E([__end__])
```

**💻 Example.** (your graph)
```js
const graph = new StateGraph(MessagesAnnotation)
  .addNode("agent", agent)
  .addNode("tool_node", toolNode)
  .addEdge("__start__", "agent")
  .addConditionalEdges("agent", shouldContinue)
  .addEdge("tool_node", "agent")
  .compile();

app.post("/chat-agent-langraph", async (req, res) => {
  const result = await graph.invoke({ messages: [{ role: "user", content: req.body.prompt }] });
  res.json(result.messages.at(-1).content);
});
```
Request `{"prompt":"Add 3 and 4"}` → Expected output: text containing `7` (your demo tool always returns 7).

**🎯 Real-world uses**
- Research agents
- Customer-service automation
- Code or data assistants

**⚠️ Common mistakes / tips**
> ⚠️ Forgetting `.addEdge("tool_node","agent")` ends the run before the model sees the result.

---

### Concept 11: `createAgent` shortcut

**📖 Definition.** One call that builds the same agent loop for you.

**🧠 How it works.** It creates the agent node, tool node and routing internally.

**💻 Example.**
```js
import { createAgent } from "langchain";
const agent = createAgent({ model, tools: [tool1, tool2, tool3] });
const r = await agent.invoke({ messages: [{ role: "user", content: "Add 2 and 5" }] });
console.log(r.messages.at(-1).content);
```
Expected output: a final answer mentioning the tool result.

**🎯 Real-world uses**
- Prototypes
- Simple tool-using bots
- Teaching and demos

**⚠️ Common mistakes / tips**
> 💡 Use the manual graph when you need custom steps such as approval (Level 3).

---

# ➕ Additional concepts (NEW)

### Concept 12 (NEW): Structured output

**📖 Definition.** Forcing the model to return data that matches a Zod schema, instead of free text.

**🧠 How it works.**
```
prompt ─► model.withStructuredOutput(schema) ─► typed object
```

**💻 Example.**
```js
const Intent = z.object({ intent: z.enum(["buy", "support"]), urgent: z.boolean() });
const out = await model.withStructuredOutput(Intent).invoke("My order is late, help now!");
console.log(out);
```
Expected output: `{ intent: 'support', urgent: true }`

**🎯 Real-world uses**
- Classification and routing
- Data extraction from text
- Safe replacement for `JSON.parse(result.content)`

**⚠️ Common mistakes / tips**
> ⚠️ Use a model without bound tools for this call, or a separate model instance.

---

### Concept 13 (NEW): State reducers

**📖 Definition.** A reducer defines how a state field merges old and new values (append vs overwrite).

**🧠 How it works.**
```
no reducer : new value REPLACES old
reducer    : merge(old, new)   e.g. concat
```

**💻 Example.**
```js
import { Annotation } from "@langchain/langgraph";
const State = Annotation.Root({
  messages: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }),
  steps:    Annotation({ reducer: (a, b) => a + b, default: () => 0 }),
});
```
Expected output: `messages` accumulates each node's messages; `steps` sums the numbers returned.

**🎯 Real-world uses**
- Chat history
- Counters and scores
- Collecting results from parallel nodes

**⚠️ Common mistakes / tips**
> ⚠️ Without a reducer, returning `{messages:[x]}` replaces the whole list.

---

### Concept 14 (NEW): Recursion limit

**📖 Definition.** A cap on how many graph steps one run may take. It stops infinite tool loops.

**🧠 How it works.** Each node execution counts as a step. Exceeding the limit throws an error.

**💻 Example.**
```js
try {
  await graph.invoke({ messages: [...] }, { recursionLimit: 10 });
} catch (e) {
  console.log("Stopped:", e.name);
}
```
Expected output: `Stopped: GraphRecursionError` only if the loop exceeds 10 steps.

**🎯 Real-world uses**
- Cost control
- Preventing runaway agents
- Safe production defaults

**⚠️ Common mistakes / tips**
> 💡 Keep the limit as low as your task allows.

---

### Concept 15 (NEW): Parallel tool calls

**📖 Definition.** The model may request several tools in one reply, and `ToolNode` runs them together.

**🧠 How it works.**
```
AIMessage.tool_calls = [search("A"), search("B")] ─► ToolNode runs both ─► 2 ToolMessages
```

**💻 Example.**
```js
const r = await model.invoke("Search news about Node.js and about Deno");
console.log(r.tool_calls.length);
```
Expected output: `2` (model dependent)

**🎯 Real-world uses**
- Comparing items
- Faster multi-lookups
- Gathering data from several sources

**⚠️ Common mistakes / tips**
> ⚠️ Parallel tools must not depend on each other's results.

---

### Concept 16 (NEW): Streaming graph steps

**📖 Definition.** Watching each node's output as the graph runs, instead of only the final answer.

**🧠 How it works.** `graph.stream(input, { streamMode: "updates" })` yields one update per node.

**💻 Example.**
```js
const stream = await graph.stream(
  { messages: [{ role: "user", content: "Add 3 and 4" }] },
  { streamMode: "updates" }
);
for await (const step of stream) console.log(Object.keys(step));
```
Expected output: `[ 'agent' ]`, `[ 'tool_node' ]`, `[ 'agent' ]`

**🎯 Real-world uses**
- Progress indicators ("Searching...")
- Debugging
- Live UI updates

**⚠️ Common mistakes / tips**
> 💡 Streaming steps is different from streaming tokens, and you can combine them.

---

### Concept 17 (NEW): Tool error handling

**📖 Definition.** Catching failures inside a tool and returning a useful message so the agent can recover.

**🧠 How it works.**
```
tool throws ──► crash   |   tool catches ──► returns "error: ..." ──► LLM retries or explains
```

**💻 Example.**
```js
const safeDivide = tool(
  ({ a, b }) => (b === 0 ? "Error: cannot divide by zero" : String(a / b)),
  { name: "divide", description: "Divide a by b", schema: z.object({ a: z.number(), b: z.number() }) }
);
console.log(await safeDivide.invoke({ a: 4, b: 0 }));
```
Expected output: `Error: cannot divide by zero`

**🎯 Real-world uses**
- Flaky external APIs
- Invalid user input
- Graceful agent behaviour

**⚠️ Common mistakes / tips**
> ⚠️ Don't leak secrets or stack traces in tool error messages.

---

## 📊 Quick summary table

| Concept | Purpose | Example | Use case |
|---|---|---|---|
| Agent | LLM that acts | agent loop | Support bot |
| `tool()` | Wrap a function | `tool(fn,{name,...})` | Send email |
| Zod | Validate args | `z.object({a:z.number()})` | Typed input |
| TavilySearch | Web search | `new TavilySearch({...})` | Research |
| `bindTools` | Expose tools | `.bindTools(tools)` | Tool choice |
| StateGraph | Workflow with state | `new StateGraph(...)` | Agents |
| Nodes / edges | Steps and links | `.addNode/.addEdge` | Pipelines |
| Conditional edges | Routing | `.addConditionalEdges` | Branching |
| ToolNode | Run tools | `new ToolNode(tools)` | Execution |
| ReAct loop | Think/act/repeat | agent ⇄ tool_node | Agents |
| createAgent | Shortcut | `createAgent({...})` | Prototypes |
| ➕ Structured output | Typed JSON | `withStructuredOutput` | Classification |
| ➕ Reducers | Merge state | `Annotation({reducer})` | History |
| ➕ Recursion limit | Stop loops | `{recursionLimit:10}` | Cost control |
| ➕ Parallel calls | Many tools at once | `tool_calls.length` | Comparisons |
| ➕ Streaming steps | Live progress | `streamMode:"updates"` | UI |
| ➕ Tool errors | Recover gracefully | return `"Error..."` | Reliability |

---

## 📝 Practice questions

**🟢 Easy**
1. Who actually runs a tool: the LLM or your code?
2. What three things does `tool()` need?
3. Why does the `tool_node` edge go back to `agent`?
4. What are `__start__` and `__end__`?
5. What does `.describe()` do in Zod?

**🟡 Medium**
6. Write a tool `get_time` that returns the current time (no args).
7. What happens if `shouldContinue` returns a node name that doesn't exist?
8. Why is a clear tool `description` important?

**🔴 Challenging**
9. Add a `multiply_tool` and make the agent compute "(3 + 4) × 5" using two tools. Which edges handle the second tool call?
10. Add a `recursionLimit` and a safe `shouldContinue`, then explain how each protects the app.

<details><summary>💡 Hints</summary>

1. Your code (`ToolNode`). 3. So the model can read the result. 6. Use `z.object({})` as the schema. 9. The same loop: agent → tool_node → agent → tool_node → agent. 10. The limit stops runaway loops; the `?.` check avoids crashes when `tool_calls` is missing.
</details>

⬅️ [Level 1](../Level1/notes.md) · ➡️ [Level 3](<../Level3- Memory_and_Human_In_the_Loop/notes.md>)
