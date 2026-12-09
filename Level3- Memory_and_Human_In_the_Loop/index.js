dotenv.config();
import express from "express";
const app = express();
import dotenv from "dotenv";

import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";
import { createAgent, tool } from "langchain";
import {
  Command,
  interrupt,
  MemorySaver,
  MessagesAnnotation,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";
import dns from "node:dns";
import { z } from "zod";
import { randomUUID } from "node:crypto";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const port = process.env.PORT || 3001;
app.use(express.json());
// TAVILY_API_KEY =tvly-4cQASy-HulCi8v47JpYrQ6O30Hb46v6h0VkDmORMjMaC0RrpV
//LLM

//Tools - TavilySearch
//Build-in

// SHORT-TERM MEMORY
const mongodb_uri = process.env.MONGODB_URI;
const client = new MongoClient(mongodb_uri);
const checkpointer = new MongoDBSaver({ client });

const tool1 = new TavilySearch({
  maxResults: 5,
  topic: "general",
});

//custom-tool
const tool2 = tool(
  ({ a, b }) => {
    return `addition of ${a} and ${b} is 7`;
  },
  {
    name: "addition_tool",
    description:
      "For addition requests, use this tool; it returns a fixed result.",
    schema: z.object({
      a: z.number(),
      b: z.number(),
    }),
  },
);

//tool-3
const tool3 = tool(
  ({ email, content }) => {
    return `email sent successfully to ${email} with content ${content}`;
  },
  {
    name: "email_sender",
    description: "use this tool for sending the email to the user",
    schema: z.object({
      email: z.string().describe("sender email"),
      content: z.string().describe("body of the email main content"),
    }),
  },
);
const tools = [tool1, tool2, tool3];

//MODEL
const model = new ChatGoogle("gemini-2.5-flash").bindTools(tools);

const toolNode = new ToolNode(tools);

//CUSTOM STATE FOR -HITL
const customState = new StateSchema({
  prompt: z.string(),
  approvalRequires: z.boolean(),
  aiResponse: z.string(),
  approved: z.boolean(),
  result: z.string(),
});

const agent = async (state) => {
  // const result  = await model.invoke(state.messages)
  const result = await model.invoke([
    {
      role: "system",
      content: ` You are a helpful assistant.

        If the user is greeting or asking a normal question,
        respond normally and set approvalRequires to false.

        If the request requires a sensitive external action,
        such as sending an email or deleting a file,
        set approvalRequires to true.

        Return JSON with:
        {
          "response": "your response",
          "approvalRequires": true or false
        }`,
    },
    {
      role: "user",
      content: state.prompt,
    },
  ]);

  // return {
  //   messages:[result]
  // }

  // Models often wrap JSON in ```json fences; extract the raw object before parsing.
  const raw = String(result.content);
  const match = raw.match(/\{[\s\S]*\}/);
  let parsed;
  try {
    parsed = JSON.parse(match ? match[0] : raw);
  } catch {
    // Fall back to treating the whole reply as a plain answer.
    parsed = { response: raw, approvalRequires: false };
  }

  return {
    aiResponse: parsed.response,
    approvalRequires: parsed.approvalRequires,
  };
};

const approvalNode = async (state) => {
  const answer = interrupt({
    message: "Do you approve this action?",
    prompt: state.prompt,
    aiResponse: state.aiResponse,
  });

  return {
    approved: String(answer).trim().toLowerCase() === "yes",
  }; 
};
const actionNode = async (state) => {
  if (state.approved) {
    return {
      result: `action approved `,
    };
  }

  return {
    result: "action reject by human",
  };
};

const shouldContinue = async (state) => {
  if (state.approvalRequires) {
    return "approval";
  }

  return "__end__";
};

// Graph for the HITL

const graph = new StateGraph(customState)
  .addNode("agent", agent)
  .addNode("approval", approvalNode)
  .addNode("action", actionNode)
  .addEdge("__start__", "agent")
  .addConditionalEdges("agent", shouldContinue)
  .addEdge("approval", "action")
  .addEdge("action", "__end__")
  .compile({ checkpointer });

/*
//tool condition
const shouldContinue = async(state)=>{
  console.log(state)
  if(state.messages[state.messages.length -1].tool_calls.length > 0){
    return "tool_node"
  }
  else{
    return "__end__"
  }
}
  */
// const graph = new StateGraph(MessagesAnnotation)
// .addNode("agent",agent)
// .addNode("tool_node",toolNode)
// .addEdge("__start__","agent")
// .addConditionalEdges("agent",shouldContinue)
// .addEdge("tool_node", "agent")
// .compile({checkpointer})

/*
app.post("/chat-agent-memory", async (req, res) => {
  const { prompt } = req.body;
  const result = await graph.invoke(
    {
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    },
    {
      configurable: { thread_id: "user01" },
    },
  );
  console.log(result.messages);
  return res.json(result.messages[result.messages.length - 1].content);
});

*/
app.post("/chat",async (req,res)=>{
   const {prompt}=req.body
   const threadId=randomUUID()
   
   const result=await graph.invoke(
    {
     prompt
    },
    {
       configurable:{thread_id:threadId} 
    }
   )
  
   return res.json({
     threadId,
     result:result.result,
     ai:result.aiResponse
   })
})


app.post("/chat/resume",async (req,res)=>{
   const {threadId,answer}=req.body
   
   
   const result=await graph.invoke(
     new Command({
        resume:String(answer)
     })
     ,
     
       {
       configurable:{thread_id:threadId} 
    }  
     
   )
  
   return res.json({
     threadId,
     result:result.result
   })
})

app.listen(port, (req, res) => {
  console.log(`Your server is running on ${port}`);
});
