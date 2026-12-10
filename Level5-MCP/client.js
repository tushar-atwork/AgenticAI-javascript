dotenv.config();
import express from "express";
const app = express();
import dotenv from "dotenv";

import { ChatGoogle } from "@langchain/google";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
const port = process.env.PORT || 3001;

app.use(express.json());

const client = new Client({
  name: "client",
  version: "1.0.0",
});

const ai = new ChatGoogle({
  model: "gemini-2.5-flash",
});

async function start() {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["./server.js"],
  });

  await client.connect(transport);
  const { tools } = await client.listTools();
  console.log(tools);

  const modelwithTools = ai.bindTools(
    tools.map((t) => ({
      type: "function",
      function: {
        name: t.name,
        description: t.description,
        parameters: t.inputSchema,
      },
    })),
  );
  
  app.post("/chat", async (req, res) => {
    const { prompt } = req.body;
    // const model = new ChatGoogle("gemini-2.5-flash");

    const response = await modelwithTools.invoke([
      {
        role: "human",
        content: prompt,
      },
    ]);

    if (response.tool_calls.length) {
      const tool = response.tool_calls[0];
      const result = await client.callTool({
        name: tool.name,
        arguments: tool.args,
      });

      return res.json(result.content[0].text);
    }

    return res.json(response.content);
  });
}

start();

app.listen(port, (req, res) => {
  console.log(`Your server is running on ${port}`);
});
