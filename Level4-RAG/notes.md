# 📘 Level 4: RAG (Retrieval-Augmented Generation)

[![Level](https://img.shields.io/badge/Level-4-purple)](./README.md) ![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-red) ![Status](https://img.shields.io/badge/Status-Complete-blue)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📄 [Level README](./README.md) · ⬅️ [Level 3 notes](<../Level3- Memory_and_Human_In_the_Loop/notes.md>)

> 📖 Unsure about a term (embedding, vector, chunk, grounding, hallucination)? See the [AI glossary in Level 1](../Level1/notes.md#-ai-glossary-common-terms-and-what-they-mean).

**Overview.** An LLM only knows what it was trained on, and it can't see your private documents. **RAG** fixes that: you load your documents, split them into chunks, turn each chunk into a vector (an **embedding**), and store them in a **vector store**. When a user asks a question, you find the most similar chunks, paste them into the prompt as **context**, and let the LLM answer from them. In this level you build a `/chat-with-pdf` API over `knowledge.pdf`.

---

## ✅ Learning objectives

- [ ] Explain why RAG exists (knowledge cutoff, private data, hallucination)
- [ ] Load and parse a PDF
- [ ] Split text into overlapping chunks
- [ ] Create embeddings and explain similarity search
- [ ] Store and query a vector store
- [ ] Build the retrieve → augment → generate flow
- [ ] ➕ Use metadata, scores, retrievers, grounded prompts, persistent stores (Qdrant) and agentic RAG

## 🗺️ Concept map

```mermaid
flowchart TD
    A[Why RAG] --> B[Load PDF]
    B --> C[Chunking]
    C --> D[Embeddings]
    D --> E[Vector store]
    E --> F[Similarity search]
    F --> G[Augmented prompt]
    G --> H[LLM answer]
    E -.NEW.-> I[Metadata · Scores · Retriever · Qdrant]
    G -.NEW.-> J[Grounding · Sources · Agentic RAG]
```

## 🔁 The two phases of RAG

```mermaid
flowchart LR
    subgraph Ingestion["📥 Ingestion (once)"]
      P[PDF] --> T[Text] --> CH[Chunks] --> EM[Embeddings] --> VS[(Vector store)]
    end
    subgraph Query["💬 Query (every question)"]
      Q[Question] --> QE[Embed question] --> SS[Similarity search] --> CTX[Top-k chunks]
      CTX --> PR[Prompt = context + question] --> LLM[Gemini] --> ANS[Answer]
    end
    VS --> SS
```

---

# 📖 Concepts covered

### Concept 1: Why RAG?

**📖 Definition.** Retrieval-Augmented Generation gives the LLM **relevant facts from your own data at question time**, so it answers from them instead of from memory.

**🧠 How it works.**

| Problem with a plain LLM | How RAG helps |
|---|---|
| Knowledge cutoff | Retrieves current documents |
| No access to private files | Searches your PDFs |
| Hallucinations | Answer is grounded in retrieved text |
| Context window too small for a whole book | Sends only the relevant chunks |

**💻 Example.**
```
Without RAG: "What is our refund window?" → "I don't know your policy."
With RAG   : retrieves the policy chunk → "Refunds are accepted within 14 days."
```
Expected output: an answer that quotes your document.

**🎯 Real-world uses**
- Company knowledge-base chatbots
- Legal, medical or HR document Q and A
- Customer support over product manuals

**⚠️ Common mistakes / tips**
> 💡 RAG vs fine-tuning: RAG adds *knowledge* (cheap to update); fine-tuning changes *behaviour or style*.
> ⚠️ RAG reduces hallucination but doesn't remove it.

---

### Concept 2: Loading a PDF (`pdf-parse`)

**📖 Definition.** Reading a file and extracting its plain text so it can be processed.

**🧠 How it works.**
```
knowledge.pdf ──fs.readFileSync──► Buffer ──PDFParse.getText()──► text
```

**💻 Example.** (from your code)
```js
import fs from "fs";
import { PDFParse } from "pdf-parse";

const buffer = fs.readFileSync("./knowledge.pdf");
const parser = new PDFParse({ data: buffer });
const result = await parser.getText();
console.log(result.text.slice(0, 80));
```
Expected output: the first 80 characters of the PDF's text.

**🎯 Real-world uses**
- Ingesting manuals, contracts and reports
- Building a searchable archive
- Turning scanned-then-OCR'd documents into text

**⚠️ Common mistakes / tips**
> ⚠️ Scanned (image-only) PDFs return no text. They need OCR first.
> 💡 Other loaders exist for `.txt`, `.docx`, web pages and CSV files.

---

### Concept 3: Chunking (`RecursiveCharacterTextSplitter`)

**📖 Definition.** Splitting long text into smaller pieces (**chunks**). Each chunk is embedded and retrieved separately.

**🧠 How it works.**
```
[ chunk 1 : 1000 chars ]
                [ chunk 2 : starts 150 chars before chunk 1 ends ]   ← overlap
                                [ chunk 3 ... ]
```
- `chunkSize`: maximum characters per chunk
- `chunkOverlap`: characters shared with the previous chunk, so ideas aren't cut in half
- "Recursive" means it tries to split on paragraphs, then lines, then sentences, then words

**💻 Example.** (from your code)
```js
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 150 });
const docs = await splitter.createDocuments([text]);
console.log(docs.length, docs[0].pageContent.length);
```
Expected output: e.g. `42 987` (number of chunks, length of the first).

**🎯 Real-world uses**
- Making long documents searchable
- Keeping each chunk about one idea
- Staying inside the embedding and context limits

**⚠️ Common mistakes / tips**
> ⚠️ Chunks too big → vague matches and wasted tokens. Too small → lost context.
> 💡 Start with 500 to 1000 characters and 10 to 20% overlap, then tune using real questions.

---

### Concept 4: Embeddings

**📖 Definition.** An embedding turns text into a list of numbers (a **vector**) that captures its *meaning*. Texts with similar meaning get nearby vectors.

**🧠 How it works.**
```
"car"        → [0.12, -0.40, 0.88, ...]
"automobile" → [0.11, -0.38, 0.90, ...]   ← close to "car"
"banana"     → [-0.70, 0.22, 0.05, ...]   ← far away
```

**💻 Example.** (from your code)
```js
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

const embeddings = new GoogleGenerativeAIEmbeddings({ model: "gemini-embedding-001" });
const vec = await embeddings.embedQuery("What is Node.js?");
console.log(vec.length);
```
Expected output: the vector's length (the model's dimension count, for example `3072` by default; set `outputDimensionality` if you need a smaller one).

**🎯 Real-world uses**
- Semantic search ("meaning" not keywords)
- Recommendations
- Duplicate detection and clustering

**⚠️ Common mistakes / tips**
> ⚠️ Use the **same embedding model** for the documents and the questions.
> 💡 Your comment says "768 dimensions", but check the real value with `vec.length` before configuring a database that needs a fixed size.

---

### Concept 5: Vector store (`MemoryVectorStore`)

**📖 Definition.** A database that stores vectors with their text and finds the closest ones to a query vector.

**🧠 How it works.**
```
addDocuments(docs) ─► embeds each chunk ─► stores [vector + text + metadata]
```
`MemoryVectorStore` keeps everything in RAM.

**💻 Example.** (from your code)
```js
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";

const vectorStore = new MemoryVectorStore(embeddings);
await vectorStore.addDocuments(docs);      // embed + store
```
Expected output: none; the chunks are now searchable.

**🎯 Real-world uses**
- Fast prototypes and tests
- Small, temporary datasets
- Learning RAG without a database

**⚠️ Common mistakes / tips**
> ⚠️ Data is **lost on restart**, so your server re-embeds the whole PDF every time it starts (slow and costs API calls). See Concept 12 (Qdrant).

---

### Concept 6: Similarity search (retrieval)

**📖 Definition.** Embedding the question and returning the `k` stored chunks whose vectors are closest to it.

**🧠 How it works.**
```mermaid
flowchart LR
    Q["Question"] --> QV["Question vector"] --> M{"Compare with all chunk vectors"} --> T["Top-k most similar chunks"]
```
Closeness is usually **cosine similarity** (the angle between vectors).

**💻 Example.** (from your code)
```js
const doc = await vectorStore.similaritySearch("What is the event loop?", 5);
console.log(doc.length);
console.log(doc[0].pageContent.slice(0, 100));
```
Expected output: `5`, then the first 100 characters of the best-matching chunk.

**🎯 Real-world uses**
- Finding relevant policy paragraphs
- "Find similar" features
- Pulling code examples from docs

**⚠️ Common mistakes / tips**
> 💡 `k` is a trade-off: small `k` may miss the answer; large `k` adds noise and cost. Try 3 to 5.

---

### Concept 7: Augmenting the prompt (context injection)

**📖 Definition.** Putting the retrieved chunks into the prompt so the model can use them.

**🧠 How it works.**
```
system : "You are a RAG assistant. Context: <chunk1> <chunk2> ..."
human  : "<user question>"
```

**💻 Example.** (from your code)
```js
const context = doc.map((d) => d.pageContent).join("\n\n");

const result = await model.invoke([
  { role: "system", content: `you are a rag assistant and use this context ${context}` },
  { role: "human", content: prompt },
]);
```
Expected output: an answer based on the retrieved text.

**🎯 Real-world uses**
- Support bots quoting the manual
- Study assistants over textbooks
- Internal search over wikis

**⚠️ Common mistakes / tips**
> ⚠️ Your system prompt doesn't forbid outside knowledge, so the model may still make things up. See Concept 10 (grounding).

---

### Concept 8: The full RAG endpoint

**📖 Definition.** Putting it all together: **retrieve → augment → generate**.

**🧠 How it works.**
```mermaid
sequenceDiagram
    participant U as User
    participant API as /chat-with-pdf
    participant VS as Vector store
    participant LLM as Gemini
    U->>API: {prompt}
    API->>VS: similaritySearch(prompt, 5)
    VS-->>API: 5 chunks
    API->>LLM: system(context) + human(prompt)
    LLM-->>API: answer
    API-->>U: JSON text
```

**💻 Example.** (from your code)
```js
const upload = async () => {                       // 1) INGEST (runs at startup)
  const buffer = fs.readFileSync("./knowledge.pdf");
  const text = (await new PDFParse({ data: buffer }).getText()).text;
  const docs = await new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 150 })
    .createDocuments([text]);
  await vectorStore.addDocuments(docs);
};
await upload();                                    // top-level await: server starts after this

app.post("/chat-with-pdf", async (req, res) => {   // 2) QUERY (every request)
  const { prompt } = req.body;
  const doc = await vectorStore.similaritySearch(prompt, 5);
  const context = doc.map((d) => d.pageContent).join("\n\n");
  const result = await model.invoke([
    { role: "system", content: `you are a rag assistant and use this context ${context}` },
    { role: "human", content: prompt },
  ]);
  return res.json(result.content);
});
```
Request `{"prompt":"What does the PDF say about modules?"}` → Expected output: a text answer drawn from the PDF.

**🎯 Real-world uses**
- "Chat with your PDF" apps
- Internal documentation assistants
- Customer-support copilots

**⚠️ Common mistakes / tips**
> 💡 Ingestion (heavy, once) and querying (light, many times) are separate jobs. Keep them separate in real projects.
> ⚠️ No `try/catch` here: an embedding or LLM error returns a 500 with no message.

---

# ➕ Additional concepts (NEW)

### Concept 9 (NEW): Documents and metadata

**📖 Definition.** A LangChain `Document` is `{ pageContent, metadata }`. Metadata (source file, page number, tags) travels with each chunk.

**🧠 How it works.**
```
createDocuments([text], [{ source: "knowledge.pdf" }])
   → each chunk keeps { source: "knowledge.pdf", loc: {...} }
```

**💻 Example.**
```js
const docs = await splitter.createDocuments([text], [{ source: "knowledge.pdf", topic: "nodejs" }]);
await vectorStore.addDocuments(docs);

const hits = await vectorStore.similaritySearch("streams", 3);
console.log(hits[0].metadata);
```
Expected output: `{ source: 'knowledge.pdf', topic: 'nodejs', loc: {...} }`

**🎯 Real-world uses**
- Showing sources with answers
- Filtering by department, date or file
- Multi-document knowledge bases (for example `knowledge.pdf` plus `nodejs_ebook.pdf`)

**⚠️ Common mistakes / tips**
> 💡 Add metadata at ingestion time. Adding it later means re-embedding.

---

### Concept 10 (NEW): Grounded prompts (reduce hallucination)

**📖 Definition.** A system prompt that tells the model to answer **only from the context** and to say so when the answer isn't there.

**🧠 How it works.**
```
Rules in system prompt:
 1. Use ONLY the context.
 2. If missing → say "I don't know based on the document."
 3. Keep the answer short.
```

**💻 Example.**
```js
const system = `You are a document assistant.
Answer ONLY using the context below. If the answer is not in the context,
reply exactly: "I couldn't find that in the document."

Context:
${context}`;
```
Question "Who won the 2022 World Cup?" → Expected output: `I couldn't find that in the document.`

**🎯 Real-world uses**
- Legal and medical assistants where wrong answers are costly
- Compliance and policy bots
- Trustworthy customer support

**⚠️ Common mistakes / tips**
> ⚠️ Put the context in a clearly marked block so user text can't be confused with it.
> 💡 Documents can contain malicious instructions (**prompt injection**). Tell the model to treat the context as data.

---

### Concept 11 (NEW): Scores, thresholds and sources

**📖 Definition.** `similaritySearchWithScore` returns each chunk **with a similarity score**, so you can drop weak matches and return sources.

**🧠 How it works.**
```
[ [chunk A, 0.82], [chunk B, 0.61], [chunk C, 0.20] ]  → keep score ≥ 0.5
```
(What the number means depends on the store. Check the scale before choosing a threshold.)

**💻 Example.**
```js
const results = await vectorStore.similaritySearchWithScore(prompt, 5);
const good = results.filter(([, score]) => score >= 0.5);

if (good.length === 0) return res.json({ answer: "No relevant information found." });

const context = good.map(([d]) => d.pageContent).join("\n\n");
// ...call the model...
return res.json({ answer: result.content, sources: good.map(([d, s]) => ({ score: s, ...d.metadata })) });
```
Expected output: `{ answer: "...", sources: [ { score: 0.82, source: 'knowledge.pdf' } ] }`

**🎯 Real-world uses**
- Showing citations
- Refusing irrelevant questions without calling the LLM
- Debugging poor retrieval

**⚠️ Common mistakes / tips**
> 💡 Log scores for real questions to pick a sensible threshold.

---

### Concept 12 (NEW): Persistent vector database (Qdrant)

**📖 Definition.** A real vector database that saves vectors on disk or in the cloud, so you embed once and reuse them. Your `package.json` already includes `@langchain/qdrant`.

**🧠 How it works.**
```
Ingest once ─► Qdrant collection ─► every restart just connects and searches
```

**💻 Example.**
```js
import { QdrantVectorStore } from "@langchain/qdrant";

// one-time ingestion
await QdrantVectorStore.fromDocuments(docs, embeddings, {
  url: process.env.QDRANT_URL,
  apiKey: process.env.QDRANT_API_KEY,
  collectionName: "knowledge",
});

// on server start: connect only
const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
  url: process.env.QDRANT_URL,
  apiKey: process.env.QDRANT_API_KEY,
  collectionName: "knowledge",
});
```
Expected output: the collection appears in the Qdrant dashboard, and later restarts skip re-embedding.

**🎯 Real-world uses**
- Production RAG with big document sets
- Fast server restarts
- Sharing one index between services

**⚠️ Common mistakes / tips**
> ⚠️ The collection's vector size must match your embedding model's dimensions.
> ⚠️ Re-running ingestion adds duplicates unless you clear or version the collection.

---

### Concept 13 (NEW): Retrievers

**📖 Definition.** A retriever is a standard "give me relevant docs for this query" interface. You create one from a vector store with `asRetriever()`.

**🧠 How it works.**
```
vectorStore.asRetriever({ k: 4 })  →  retriever.invoke(query)  →  Document[]
```
Retrievers plug into chains and agents, and other kinds (hybrid, multi-query) share the same interface.

**💻 Example.**
```js
const retriever = vectorStore.asRetriever({ k: 4 });
const docs = await retriever.invoke("How do streams work?");
console.log(docs.length);
```
Expected output: `4`

**🎯 Real-world uses**
- Swapping retrieval strategies without changing the rest of the code
- Using the same retriever in chains and agents
- Adding filters per user

**⚠️ Common mistakes / tips**
> 💡 Think of the vector store as storage and the retriever as the search strategy on top of it.

---

### Concept 14 (NEW): RAG as an agent tool (agentic RAG)

**📖 Definition.** Wrap retrieval as a **tool** (Level 2) so the agent decides *when* to search your documents, instead of searching on every question.

**🧠 How it works.**
```mermaid
flowchart LR
    U[Question] --> A[agent]
    A -- "needs docs?" --> R[search_docs tool]
    R --> A
    A -- "small talk" --> ANS[Answer directly]
```

**💻 Example.**
```js
import { tool } from "langchain";
import { z } from "zod";

const searchDocs = tool(
  async ({ query }) => {
    const docs = await vectorStore.similaritySearch(query, 4);
    return docs.map((d) => d.pageContent).join("\n\n");
  },
  {
    name: "search_docs",
    description: "Search the company PDF for facts. Use for questions about its content.",
    schema: z.object({ query: z.string().describe("what to look up") }),
  }
);
// add searchDocs to the tools list of your Level 2 agent graph
```
"Hello" → answers directly (no search). "What does the PDF say about modules?" → calls `search_docs`.

**🎯 Real-world uses**
- Assistants that mix web search, DB lookups and document search
- Skipping needless retrieval (saves cost)
- Multi-step research over several sources

**⚠️ Common mistakes / tips**
> 💡 You can combine this with Level 3 memory (`thread_id`) for a chat that remembers earlier questions while using documents.

---

### Concept 15 (NEW): Improving retrieval quality

**📖 Definition.** Techniques to find better chunks when the basic search misses.

**🧠 How it works.**

| Technique | Idea |
|---|---|
| Tune chunk size / overlap | Better-shaped chunks |
| Metadata filters | Search only the right file or section |
| Multi-query | LLM rewrites the question several ways, merges results |
| Hybrid search | Combine keyword and vector search |
| Re-ranking | A second model re-orders the top results |
| Query rewriting | Turn "and what about it?" into a standalone question using chat history |

**💻 Example.** (query rewriting)
```js
const standalone = await model.invoke(
  `Chat history: ${history}\nRewrite the last question as a standalone question: ${prompt}`
);
const docs = await vectorStore.similaritySearch(standalone.content, 5);
```
History: "Tell me about streams." → "And pipes?" → Expected output: standalone question like `How do pipes work in Node.js streams?`

**🎯 Real-world uses**
- Large, messy knowledge bases
- Follow-up questions in chat
- Raising answer accuracy in production

**⚠️ Common mistakes / tips**
> 💡 Measure first. Keep a small list of test questions with expected answers and re-run it after every change.

---

### Concept 16 (NEW): Error handling and ingestion hygiene

**📖 Definition.** Making the RAG service robust: guard against missing input and failures, and keep ingestion separate from serving.

**🧠 How it works.**
```
validate prompt ─► retrieve ─► (no results? say so) ─► generate ─► respond
         400                         200                      500 on error
```

**💻 Example.**
```js
app.post("/chat-with-pdf", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt?.trim()) return res.status(400).json({ error: "prompt is required" });
    const doc = await vectorStore.similaritySearch(prompt, 5);
    // ...build context, call model...
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});
```
Expected output: `{"error":"prompt is required"}` with status 400 for an empty body.

**🎯 Real-world uses**
- Stable public APIs
- Clear logs when embeddings or the LLM fail
- Running ingestion as a separate script or job

**⚠️ Common mistakes / tips**
> ⚠️ Your server won't start listening until `await upload()` finishes, and a failure there stops it. Ingest in a separate script when the data is large.
> ⚠️ Free-tier embedding APIs have rate limits, so batch large documents.

---

## 📊 Quick summary table

| Concept | Purpose | Example | Use case |
|---|---|---|---|
| Why RAG | Ground answers in your data | retrieve → augment → generate | Knowledge bots |
| PDF loading | Get text from files | `new PDFParse({data}).getText()` | Manuals |
| Chunking | Pieces that fit and focus | `RecursiveCharacterTextSplitter` | Long docs |
| Embeddings | Meaning as vectors | `embedQuery(text)` | Semantic search |
| Vector store | Store and search vectors | `MemoryVectorStore` | Prototype |
| Similarity search | Top-k closest chunks | `similaritySearch(q, 5)` | Retrieval |
| Prompt augmentation | Give context to the LLM | system = context | Answers |
| Full endpoint | End-to-end RAG | `/chat-with-pdf` | Chat with PDF |
| ➕ Metadata | Track source and filter | `createDocuments(texts, metas)` | Citations |
| ➕ Grounded prompt | Stop made-up answers | "answer only from context" | Compliance |
| ➕ Scores | Drop weak matches | `similaritySearchWithScore` | Refusals |
| ➕ Qdrant | Persistent index | `QdrantVectorStore` | Production |
| ➕ Retriever | Standard search interface | `asRetriever({k})` | Chains, agents |
| ➕ Agentic RAG | Agent decides when to search | `search_docs` tool | Multi-source |
| ➕ Quality techniques | Better recall | rewrite, rerank, filters | Accuracy |
| ➕ Robustness | Reliable service | validation + try/catch | Production |

---

## 📝 Practice questions

**🟢 Easy**
1. What problem does RAG solve?
2. What is an embedding?
3. Why do chunks overlap?
4. What does `similaritySearch(prompt, 5)` return?
5. Why must documents and questions use the same embedding model?

**🟡 Medium**
6. Why does your server re-embed the PDF on every restart, and how would you avoid it?
7. Rewrite the system prompt so the model refuses to answer outside the context.
8. What happens to answer quality if `chunkSize` is 100? If it is 5000?

**🔴 Challenging**
9. Add the second file `nodejs_ebook.pdf` to the index with metadata, and return the source file with each answer.
10. Turn retrieval into a `search_docs` tool inside your Level 2 agent graph, then add a Level 3 checkpointer so the chat remembers earlier questions.

<details><summary>💡 Hints</summary>

1. The model lacks your private or recent data. 2. A vector that represents the text's meaning. 3. So sentences at a boundary aren't cut off from their context. 4. An array of the 5 closest `Document`s. 5. Different models produce incompatible vector spaces. 6. `MemoryVectorStore` lives in RAM; use Qdrant or ingest once. 7. See Concept 10. 8. 100 loses context; 5000 gives vague matches. 9. Load both PDFs, pass `{source: "..."}` in `createDocuments`, return `d.metadata`. 10. Same loop as Level 2, plus `compile({ checkpointer })` and a stable `thread_id`.
</details>

⬅️ [Level 3](<../Level3- Memory_and_Human_In_the_Loop/notes.md>) · ➡️ [Level 5](../Level5-MCP/notes.md) · 📚 [Master notes](../MASTER_NOTES.md)
