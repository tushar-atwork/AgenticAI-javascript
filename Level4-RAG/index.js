dotenv.config();
import express from "express";
const app = express();
import dotenv from "dotenv";
import { ChatGoogle } from "@langchain/google";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import fs from 'fs';
import { PDFParse } from "pdf-parse";
const port = process.env.PORT || 3001;
app.use(express.json());

const model = new ChatGoogle({model:"gemini-2.5-flash"});


//Embedding
const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embedding-001", // 768 dimensions
  
});

const vectorStore = new MemoryVectorStore(embeddings);

//file-uploading --pdf
const upload = async()=>{
  const path= "./knowledge.pdf";
  const buffer  = fs.readFileSync(path);
  const pdfResult = new PDFParse({data:buffer})
  const result = await pdfResult.getText();
  const text = result.text
  //chunking 
  const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 150 })
  const docs = await splitter.createDocuments([text])
  //storing into the vectorDB
  await vectorStore.addDocuments(docs)

}

await upload();

app.post('/chat-with-pdf',async(req,res)=>{
  const {prompt} = req.body;
  const doc = await vectorStore.similaritySearch(prompt,5);
  const context = doc.map(doc =>doc.pageContent).join("\n\n");
  const result = await model.invoke([{
      role:"system",
      content:`you are a rag assistant and use this context ${context}`
  },{
        role:"human",
        content:prompt
    }
  ])
   return res.json(result.content)
})

app.listen(port, (req, res) => {
  console.log(`Your server is running on ${port}`);
});
