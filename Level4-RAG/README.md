# 🟣 Level 4: RAG (Retrieval-Augmented Generation)

![Level](https://img.shields.io/badge/Level-4-purple) ![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-red) ![Status](https://img.shields.io/badge/Status-Complete-blue) ![Embeddings](https://img.shields.io/badge/Embeddings-gemini--embedding--001-4285F4) ![Store](https://img.shields.io/badge/Vector%20store-Memory%20%7C%20Qdrant-orange)

> 🏠 [Root README](../README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 📘 [Full notes](./notes.md) · ⬅️ [Level 3](<../Level3- Memory_and_Human_In_the_Loop/README.md>)

## 🎯 Goal

Let the LLM answer questions from **your own PDF**: split it into chunks, embed them, store them in a vector store, retrieve the best matches for each question, and give them to Gemini as context.

```mermaid
flowchart LR
    subgraph Ingestion["📥 Ingestion (at startup)"]
      P[knowledge.pdf] --> T[Text] --> C[Chunks 1000/150] --> E[Embeddings] --> V[(MemoryVectorStore)]
    end
    subgraph Query["💬 /chat-with-pdf"]
      Q[Question] --> S[similaritySearch k=5] --> X[Context] --> L[Gemini] --> A[Answer]
    end
    V --> S
```

---

## 📋 Prerequisites

- Completed [Level 3](<../Level3- Memory_and_Human_In_the_Loop/README.md>)
- A Gemini API key (used for the chat model **and** embeddings)
- A PDF with selectable text (not a scanned image)
- Optional: a Qdrant instance if you try the persistent store

## 📁 Folder structure

```
Level4-RAG/
├── index.js            # ingest PDF at startup + /chat-with-pdf route
├── knowledge.pdf       # document that is indexed
├── nodejs_ebook.pdf    # extra document (not yet indexed)
├── package.json        # adds pdf-parse, textsplitters, google-genai, qdrant
├── package-lock.json
├── .env                # PORT, GOOGLE_API_KEY (not committed)
├── .gitignore
├── README.md           # this file
└── notes.md            # full study notes
```

## 🧩 Concepts (links go to [notes.md](./notes.md))

| # | Concept | |
|---|---|---|
| 1 | [Why RAG](./notes.md#concept-1-why-rag) | |
| 2 | [Loading a PDF](./notes.md#concept-2-loading-a-pdf-pdf-parse) | |
| 3 | [Chunking](./notes.md#concept-3-chunking-recursivecharactertextsplitter) | |
| 4 | [Embeddings](./notes.md#concept-4-embeddings) | |
| 5 | [Vector store](./notes.md#concept-5-vector-store-memoryvectorstore) | |
| 6 | [Similarity search](./notes.md#concept-6-similarity-search-retrieval) | |
| 7 | [Augmenting the prompt](./notes.md#concept-7-augmenting-the-prompt-context-injection) | |
| 8 | [The full RAG endpoint](./notes.md#concept-8-the-full-rag-endpoint) | |
| 9 | [Documents and metadata](./notes.md#concept-9-new-documents-and-metadata) | ➕ NEW |
| 10 | [Grounded prompts](./notes.md#concept-10-new-grounded-prompts-reduce-hallucination) | ➕ NEW |
| 11 | [Scores, thresholds, sources](./notes.md#concept-11-new-scores-thresholds-and-sources) | ➕ NEW |
| 12 | [Persistent vector DB (Qdrant)](./notes.md#concept-12-new-persistent-vector-database-qdrant) | ➕ NEW |
| 13 | [Retrievers](./notes.md#concept-13-new-retrievers) | ➕ NEW |
| 14 | [Agentic RAG](./notes.md#concept-14-new-rag-as-an-agent-tool-agentic-rag) | ➕ NEW |
| 15 | [Improving retrieval quality](./notes.md#concept-15-new-improving-retrieval-quality) | ➕ NEW |
| 16 | [Error handling and ingestion hygiene](./notes.md#concept-16-new-error-handling-and-ingestion-hygiene) | ➕ NEW |

---

## ▶️ How to run

```bash
cd Level4-RAG
npm install
```

`.env`:

```env
PORT=3001
GOOGLE_API_KEY=your_key
```

```bash
npm run dev
```

Wait for the server to start. It embeds the whole PDF first, which can take a while.

```bash
curl -X POST http://localhost:3001/chat-with-pdf \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Summarise the main topic of the document"}'
```

| Endpoint | Body | Returns |
|---|---|---|
| `POST /chat-with-pdf` | `{ "prompt": "..." }` | The model's answer as JSON text |

> 📝 Note: `MemoryVectorStore` is in RAM, so the PDF is re-embedded on every restart.
> ⚠️ Warning: the current system prompt does not forbid outside knowledge, so see notes Concept 10.
> ⚠️ `nodejs_ebook.pdf` is in the folder but is not indexed yet (notes Concept 9, practice question 9).

---

⬅️ [Level 3](<../Level3- Memory_and_Human_In_the_Loop/README.md>) · ➡️ **Next:** [Level 5: MCP](../Level5-MCP/README.md) · 📚 [Master notes](../MASTER_NOTES.md) · 🏠 [Root README](../README.md)
