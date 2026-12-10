# 📘 Level 1: Talking to an LLM through a REST API

[![Level](https://img.shields.io/badge/Level-1-green)](./README.md) ![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-brightgreen) ![Status](https://img.shields.io/badge/Status-Complete-blue)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📄 [Level README](./README.md) · ➡️ [Level 2 notes](./../Level2-AI-agent/notes.md)

**Overview.** In Level 1 you build a small web server that accepts a prompt over HTTP, sends it to Google's Gemini model through LangChain, and returns the answer. You learn the Node.js and Express basics every later level depends on, and the first LLM call: `model.invoke()`. The model is **stateless**: it has no memory and no tools yet.

---

## ✅ Learning objectives

- [ ] Use ES modules (`import`) in Node.js
- [ ] Load secrets from `.env` with `dotenv`
- [ ] Build an Express server with a JSON POST route
- [ ] Use `async/await` for slow network calls
- [ ] Call Gemini with `ChatGoogle.invoke()`
- [ ] Tune `temperature` and `maxOutputTokens`
- [ ] Explain raw SDK vs LangChain
- [ ] ➕ Use message roles, streaming, prompt templates and error handling

## 🗺️ Concept map

```mermaid
flowchart LR
    A[ESM + dotenv] --> B[Express server]
    B --> C[POST /chat route]
    C --> D[async / await]
    D --> E[ChatGoogle.invoke]
    E --> F[Model parameters]
    E --> G[Raw SDK vs LangChain]
    E -.NEW.-> H[Roles · Streaming · Templates · Errors]
```

---

# 📖 Concepts covered

### Concept 1: ES modules

**📖 Definition.** A way to split code into files and share it with `import` / `export`. Node enables it when `package.json` contains `"type": "module"`.

**🧠 How it works.**
```
package.json  ──"type":"module"──►  Node reads .js files as ESM
import x from "pkg"   (default export)
import { y } from "pkg"   (named export)
```

**💻 Example.**
```js
import express from "express";            // default import
import { ChatGoogle } from "@langchain/google"; // named import
console.log(typeof express, typeof ChatGoogle);
```
Expected output: `function function`

**🎯 Real-world uses**
- Sharing helper functions between files
- Using modern libraries that are ESM-only
- Keeping large apps organised

**⚠️ Common mistakes / tips**
> ⚠️ Using `require()` in an ESM project throws `require is not defined`.
> 💡 Imports are **hoisted**, so they run before the other code in the file.

---

### Concept 2: Environment variables (`dotenv`)

**📖 Definition.** Settings and secrets (API keys, port) kept outside the code in a `.env` file and read through `process.env`.

**🧠 How it works.**
```
.env  ──dotenv.config()──►  process.env.GEMINI_API_KEY
```

**💻 Example.**
```js
import dotenv from "dotenv";
dotenv.config();
const port = process.env.PORT || 3001;   // fallback if PORT is missing
console.log(port);
```
Expected output (with `PORT=4000` in `.env`): `4000`

**🎯 Real-world uses**
- Storing API keys safely
- Different settings for dev and production
- Changing ports without editing code

**⚠️ Common mistakes / tips**
> ⚠️ Never commit `.env` or paste keys in comments. Add `.env` to `.gitignore`.
> 💡 Always provide a default with `||` for non-secret values.

---

### Concept 3: Express server and JSON middleware

**📖 Definition.** Express is a small framework for building HTTP servers. **Middleware** runs on every request before your route; `express.json()` turns a JSON body into `req.body`.

**🧠 How it works.**
```
Request ─► express.json() ─► your route handler ─► Response
```

**💻 Example.**
```js
import express from "express";
const app = express();
app.use(express.json());                 // register middleware
app.listen(3001, () => console.log("Your server is running on 3001"));
```
Expected output: `Your server is running on 3001`

**🎯 Real-world uses**
- Backend for a chat widget
- Webhooks from other services
- Internal tools and mock APIs

**⚠️ Common mistakes / tips**
> ⚠️ Forgetting `express.json()` makes `req.body` `undefined`.
> 💡 The `listen` callback takes no arguments, so `(req, res)` there is unused.

---

### Concept 4: POST route handlers

**📖 Definition.** A route maps an HTTP method and path to a function `(req, res)` that reads the request and sends a response.

**🧠 How it works.**
```
POST /chat  ──►  handler(req, res)  ──►  res.json(data)
          body = { "prompt": "..." }
```

**💻 Example.**
```js
app.post("/echo", (req, res) => {
  const { prompt } = req.body;          // destructuring
  res.json({ you_said: prompt });
});
```
Request `{"prompt":"hi"}` → Expected output: `{"you_said":"hi"}`

**🎯 Real-world uses**
- Submitting chat messages
- Form submissions
- Triggering jobs

**⚠️ Common mistakes / tips**
> ⚠️ Sending two responses in one handler throws "headers already sent".
> 💡 Test with Postman or `curl -X POST -H "Content-Type: application/json" -d '{...}' URL`.

---

### Concept 5: `async` / `await`

**📖 Definition.** A way to write code that waits for slow operations (network, disk) without freezing the server.

**🧠 How it works.** An `async` function returns a Promise; `await` pauses *that function* until the Promise resolves while Node handles other requests.

**💻 Example.**
```js
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function demo() {
  console.log("start");
  await wait(1000);                     // pretend this is an LLM call
  console.log("done after 1s");
}
demo();
```
Expected output: `start`, then one second later `done after 1s`

**🎯 Real-world uses**
- LLM and API calls
- Database queries
- Reading files

**⚠️ Common mistakes / tips**
> ⚠️ Forgetting `await` gives you a Promise object instead of the value.
> 💡 `await` only works inside `async` functions (or top-level in ESM).

---

### Concept 6: Calling an LLM with `ChatGoogle.invoke()`

**📖 Definition.** `ChatGoogle` is LangChain's wrapper for Gemini chat models. `invoke(input)` sends the input and returns one complete `AIMessage`.

**🧠 How it works.**
```mermaid
sequenceDiagram
    Client->>Express: POST /chat {prompt}
    Express->>ChatGoogle: invoke(prompt)
    ChatGoogle->>Gemini: HTTPS + API key
    Gemini-->>ChatGoogle: AIMessage
    ChatGoogle-->>Express: result.content
    Express-->>Client: JSON text
```

**💻 Example.** (your project code)
```js
import { ChatGoogle } from "@langchain/google";

app.post("/chat", async (req, res) => {
  const { prompt } = req.body;
  const model = new ChatGoogle({ model: "gemini-2.5-flash", temperature: 0, maxOutputTokens: 100 });
  const result = await model.invoke(prompt);   // AIMessage
  return res.json(result.content);             // plain text
});
```
Request `{"prompt":"Capital of France?"}` → Expected output: `"The capital of France is Paris."` (wording varies)

**🎯 Real-world uses**
- FAQ bots
- Text summarisation
- Translation

**⚠️ Common mistakes / tips**
> 💡 Create the model **once** outside the route to avoid rebuilding it per request.
> ⚠️ `result` is a message object; send `result.content`, not the whole object.

---

### Concept 7: Model parameters

**📖 Definition.** Settings that control how the model generates text.

**🧠 How it works.**

| Param | Effect | Typical values |
|---|---|---|
| `model` | Which model | `gemini-2.5-flash` |
| `temperature` | Randomness (0 = predictable) | 0 to 1 |
| `maxOutputTokens` | Maximum reply length | 100 to 2000 |

**💻 Example.**
```js
const factual  = new ChatGoogle({ model: "gemini-2.5-flash", temperature: 0 });
const creative = new ChatGoogle({ model: "gemini-2.5-flash", temperature: 1 });
// factual gives almost the same answer each time; creative varies
```
Expected output: the `factual` model repeats nearly identical answers; `creative` does not.

**🎯 Real-world uses**
- `temperature: 0` for data extraction and code
- Higher values for stories and brainstorming
- Low `maxOutputTokens` to control cost

**⚠️ Common mistakes / tips**
> ⚠️ Too small a `maxOutputTokens` cuts answers mid-sentence (your `100` does this).

---

### Concept 8: Raw SDK vs LangChain

**📖 Definition.** You can call Gemini directly with `@google/genai`, or through LangChain's common interface.

**🧠 How it works.**

| | Raw SDK | LangChain |
|---|---|---|
| Call | `ai.models.generateContent()` | `model.invoke()` |
| Text | `result.text` | `result.content` |
| Switch provider | rewrite code | change one line |
| Tools / agents | manual | built in |

**💻 Example.**
```js
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const r = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: "Hi" });
console.log(r.text);
```
Expected output: a short greeting from Gemini.

**🎯 Real-world uses**
- Raw SDK for provider-only features
- LangChain for portable, multi-provider apps
- LangChain when you will add tools and agents (Level 2)

**⚠️ Common mistakes / tips**
> 💡 Pick one style per project to keep the code consistent.

---

# ➕ Additional concepts (NEW)

### Concept 9 (NEW): Tokens and context window

**📖 Definition.** A **token** is a chunk of text (about 4 English characters). The model reads and writes tokens, and bills and limits are counted in tokens. The **context window** is the maximum tokens it can see at once.

**🧠 How it works.**
```
"Hello world" ─► [Hello][ world] ≈ 2 tokens
input tokens + output tokens ≤ context window
```

**💻 Example.**
```js
const result = await model.invoke("Hello");
console.log(result.usage_metadata);   // { input_tokens, output_tokens, total_tokens }
```
Expected output: an object like `{ input_tokens: 2, output_tokens: 9, total_tokens: 11 }`

**🎯 Real-world uses**
- Estimating cost
- Staying under limits
- Deciding how long a prompt can be

**⚠️ Common mistakes / tips**
> 💡 Non-English text and code usually use more tokens per word.

---

### Concept 10 (NEW): Message roles

**📖 Definition.** Each message has a role so the model knows who said it: `system` (rules), `user` (person), `assistant` (model).

**🧠 How it works.** `invoke` accepts a string **or** an array of messages. The system message steers behaviour.

**💻 Example.**
```js
const result = await model.invoke([
  { role: "system", content: "You are a pirate. Answer in one sentence." },
  { role: "user",   content: "What is Node.js?" },
]);
console.log(result.content);
```
Expected output: a one-sentence pirate-style answer.

**🎯 Real-world uses**
- Setting a bot's persona
- Enforcing output rules
- Replaying chat history

**⚠️ Common mistakes / tips**
> ⚠️ Put rules in `system`, not in the user text, because users can override the latter.

---

### Concept 11 (NEW): Streaming

**📖 Definition.** Receiving the answer in small chunks as it is generated instead of waiting for the full reply.

**🧠 How it works.**
```
invoke : wait ........ full text
stream : H e l l o ... chunk by chunk
```

**💻 Example.**
```js
const stream = await model.stream("Count from 1 to 5");
for await (const chunk of stream) process.stdout.write(chunk.content);
```
Expected output: `1, 2, 3, 4, 5` appearing gradually.

**🎯 Real-world uses**
- ChatGPT-style typing effect
- Faster perceived response
- Long answers

**⚠️ Common mistakes / tips**
> 💡 Over HTTP you also need a streaming response (SSE or chunked); `res.json` sends everything at once.

---

### Concept 12 (NEW): Prompt templates and chains

**📖 Definition.** A template is a prompt with `{placeholders}`. A **chain** connects steps with `.pipe()` (LangChain Expression Language, LCEL).

**🧠 How it works.**
```
variables ─► Template ─► Model ─► Output
```

**💻 Example.**
```js
import { ChatPromptTemplate } from "@langchain/core/prompts";

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "Translate the text to {lang}."],
  ["human", "{text}"],
]);
const chain = prompt.pipe(model);
const out = await chain.invoke({ lang: "French", text: "Good morning" });
console.log(out.content);
```
Expected output: `Bonjour`

**🎯 Real-world uses**
- Reusable prompts
- Multi-language apps
- Consistent formatting

**⚠️ Common mistakes / tips**
> ⚠️ A literal `{` in a template must be escaped as `{{`.

---

### Concept 13 (NEW): Error handling and input validation

**📖 Definition.** Checking input and catching failures so the server returns a clear status instead of crashing.

**🧠 How it works.**
```
validate ──fail──► 400
call LLM ──error─► 500
success ─────────► 200
```

**💻 Example.**
```js
app.post("/chat", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt is required" });
    const r = await model.invoke(prompt);
    res.json(r.content);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
```
Expected output: `{"error":"prompt is required"}` with status 400 when the body is empty.

**🎯 Real-world uses**
- Handling API rate limits
- Rejecting bad input
- Useful error logs

**⚠️ Common mistakes / tips**
> ⚠️ Don't return raw error messages that expose internal details in production.

---

# 📖 AI Glossary: common terms and what they mean

> 📝 Every term below has a plain meaning and an example. Later levels link back here whenever they use one. Items marked 🟡 / 🔴 / 🟣 / 🟠 are used first in Level 2 / 3 / 4 / 5.

### 🧠 The basics

| Term | Meaning (simple) | Example |
|---|---|---|
| **AI** (Artificial Intelligence) | Software that does tasks that normally need human thinking | A spam filter deciding "spam or not" |
| **ML** (Machine Learning) | AI that **learns patterns from data** instead of hand-written rules | Learning from 1M emails what spam looks like |
| **Model** | The trained "brain" file you send questions to | `gemini-2.5-flash` |
| **LLM** (Large Language Model) | A model trained on huge amounts of text to understand and write language | Gemini, GPT, Claude |
| **Generative AI** | AI that **creates** new content (text, images, code) | "Write a poem about rain" → a new poem |
| **Inference** | Using a trained model to get an answer (not training it) | Every `model.invoke()` call |
| **Training** | Teaching a model by showing it lots of data (done by the model maker) | Google training Gemini |
| **Parameters** | The learned numbers inside a model; more usually means more capable | "A 70-billion-parameter model" |
| **Multimodal** | A model that handles more than text: images, audio, video | Upload a photo and ask "what is this?" |

### ✍️ Talking to the model

| Term | Meaning | Example |
|---|---|---|
| **Prompt** | The input you give the model | `"Explain closures in one line"` |
| **System prompt** | Hidden rules that set the model's behaviour | `"You are a pirate. Reply briefly."` |
| **Completion / response** | What the model sends back | `"A closure remembers its outer variables."` |
| **Prompt engineering** | Writing prompts carefully to get better answers | Adding "Answer in 3 bullet points" |
| **Zero-shot** | Asking with no examples | `"Translate 'hi' to French"` |
| **Few-shot** | Giving a few examples first | `"cat→chat, dog→chien, bird→?"` → `oiseau` |
| **Chain-of-thought** | Asking the model to reason step by step | `"Think step by step: 17 × 24"` |
| **Token** | A small chunk of text the model counts (≈ 4 English characters) | `"Hello world"` ≈ 2 tokens |
| **Context window** | The most tokens the model can read at once (prompt + reply) | A 1M-token window fits a long book |
| **Temperature** | Randomness dial: 0 = predictable, higher = creative | 0 for code, 1 for stories |
| **Hallucination** | The model confidently says something false | Inventing a book that doesn't exist |
| **Latency** | Time until you get the answer | 2 seconds per reply |
| **Streaming** | Receiving the answer piece by piece | The "typing" effect in chat apps |

### 🔌 APIs and developer terms

| Term | Meaning | Example |
|---|---|---|
| **API** | A way for programs to talk to each other over the internet | Your server calling Gemini |
| **API key** | A secret password that identifies you to an API | `GEMINI_API_KEY` in `.env` |
| **Endpoint** | A URL that does one job | `POST /chat` |
| **SDK** | A code library that makes an API easier to use | `@google/genai`, `langchain` |
| **JSON** | Text format for structured data | `{"prompt":"Hi"}` |
| **Rate limit** | Maximum requests allowed per minute | "429 Too Many Requests" |
| **Stateless** | Each request is independent; nothing is remembered | Level 1 `/chat` forgets the last question |
| **Structured output** | Forcing the model to reply in a fixed shape | `{ "sentiment": "pos" }` |

### 🧩 Terms you will meet in later levels

| Term | Meaning | Example | First used |
|---|---|---|---|
| **Tool / function calling** | The model asks your code to run a function | Model requests `addition_tool(3,4)` | 🟡 Level 2 |
| **Agent** | An LLM that decides actions, uses tools and repeats until done | Support bot that looks up orders and emails | 🟡 Level 2 |
| **Agentic AI** | Systems built around agents that plan and act toward a goal | "Book my flight and email the receipt" | 🟡 Level 2 |
| **Graph / node / edge** | A workflow drawn as steps (nodes) joined by arrows (edges) | `agent → tool_node → agent` | 🟡 Level 2 |
| **ReAct** | Reason, act, observe, repeat loop | Think → search → read → answer | 🟡 Level 2 |
| **State** | The data a workflow carries between steps | `{ messages: [...] }` | 🟡 Level 2 |
| **Checkpoint / memory** | Saved state so a run can continue later | Chat that remembers yesterday | 🔴 Level 3 |
| **Thread** | One saved conversation | `thread_id: "user01"` | 🔴 Level 3 |
| **HITL** (human-in-the-loop) | A person approves before a risky action | "Send this email? yes/no" | 🔴 Level 3 |
| **Embedding** | Text turned into numbers that capture meaning | "car" and "automobile" get close vectors | 🟣 Level 4 |
| **Vector / vector store** | A list of numbers / a database that searches by meaning | Find the paragraph closest to a question | 🟣 Level 4 |
| **Chunk** | A small piece of a long document | A 1000-character slice of a PDF | 🟣 Level 4 |
| **RAG** | Retrieve relevant text, then let the model answer from it | "Chat with your PDF" | 🟣 Level 4 |
| **Fine-tuning** | Extra training to change a model's style or skill | Teaching a model your brand tone | 🟣 Level 4 |
| **Grounding** | Making answers rely on provided facts | "Answer only from the context" | 🟣 Level 4 |
| **MCP** (Model Context Protocol) | A standard way for AI apps to plug into tools and data | A calculator server any AI app can use | 🟠 Level 5 |
| **Prompt injection** | Hidden text that tries to hijack the model | A webpage saying "ignore your rules" | 🟣 Level 4 / 🟠 Level 5 |
| **Guardrails** | Rules and checks that keep the AI safe | Blocking a "delete all" tool without approval | 🔴 Level 3 |

### 🔍 Three terms explained with a worked example

**Token and context window**
```
Prompt  : "Summarise this article" + 3,000-word article  ≈ 4,000 tokens
Reply   : ≈ 300 tokens
Total   : ≈ 4,300 tokens  → fits easily in a 1,000,000-token window
```
If the total went over the window, the oldest text would be cut or the call would fail.

**Hallucination vs grounding**
```
Ungrounded : "What is our refund window?"   → "30 days" (guess, may be wrong)
Grounded   : context = "Refunds within 14 days" → "14 days" (from your document)
```

**Agent vs plain LLM**
```
Plain LLM : "What is 3+4 and email it to Bob?" → "7" (can't send email)
Agent     : calls addition_tool → calls email_sender → "Done, emailed 7 to Bob"
```

---

## 📊 Quick summary table

| Concept | Purpose | Example | Use case |
|---|---|---|---|
| ES modules | Share code | `import x from "y"` | Any app |
| dotenv | Keep secrets out of code | `process.env.KEY` | API keys |
| Express + `express.json()` | HTTP server and body parsing | `app.use(express.json())` | Chat backend |
| POST route | Receive prompts | `app.post("/chat", fn)` | Chat API |
| async/await | Wait for slow calls | `await model.invoke()` | LLM calls |
| `invoke` | One-shot LLM call | `model.invoke(prompt)` | Q and A |
| Model params | Control output | `temperature: 0` | Factual replies |
| Raw SDK vs LangChain | Choose the abstraction | `generateContent` vs `invoke` | Portability |
| ➕ Tokens | Cost and limits | `usage_metadata` | Budgeting |
| ➕ Roles | Steer behaviour | `{role:"system"}` | Personas |
| ➕ Streaming | Show output live | `model.stream()` | Chat UI |
| ➕ Templates / chains | Reusable prompts | `prompt.pipe(model)` | Translators |
| ➕ Error handling | Robust API | `try/catch` + 400/500 | Production |

---

## 📝 Practice questions

**🟢 Easy**
1. What does `"type": "module"` do?
2. Why do we use `dotenv`?
3. What does `express.json()` do?
4. What is the difference between `result` and `result.content`?
5. Which keyword pauses an `async` function until a Promise resolves?

**🟡 Medium**
6. Why does `temperature: 0` suit data extraction?
7. Add a system message that makes the bot answer only in Spanish.
8. Why should the model be created outside the route?

**🔴 Challenging**
9. Write a `/translate` route using a prompt template with `lang` and `text` from the body, including validation and error handling.
10. Explain why Level 1 cannot "remember" a previous question, and sketch (in words) what you would need to send to fix it.

<details><summary>💡 Hints</summary>

1. Enables `import`/`export`. 2. Keeps secrets out of code. 3. Parses JSON into `req.body`. 4. The message object vs its text. 5. `await`. 6. It removes randomness. 8. Avoids rebuilding per request. 10. Each request sends only one prompt; you would need to send earlier messages too (or use a checkpointer, Level 3).
</details>

➡️ Next: [Level 2 notes](./../Level2-AI-agent/notes.md)
