dotenv.config();
import express from "express";
const app = express();
import dotenv from "dotenv";

import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";
import { createAgent, tool } from "langchain";
import { MemorySaver, MessagesAnnotation, StateGraph, StateSchema } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";
import dns from "node:dns"
import { z} from "zod";

dns.setServers(["8.8.8.8","1.1.1.1"]);
const port = process.env.PORT || 3001;
app.use(express.json());
// TAVILY_API_KEY =tvly-4cQASy-HulCi8v47JpYrQ6O30Hb46v6h0VkDmORMjMaC0RrpV
//LLM


//Tools - TavilySearch
//Build-in

// SHORT-TERM MEMORY
const mongodb_uri = process.env.MONGODB_URI;
const client = new MongoClient(mongodb_uri)
const checkpointer = new MongoDBSaver({client})

const tool1 = new TavilySearch({
  maxResults: 5,
  topic: "general",
});

//custom-tool
const tool2 = tool(
    ({a,b})=>{
        return `addition of ${a} and ${b} is 7`
    },{
        name:"addition_tool",
        description:"For addition requests, use this tool; it returns a fixed result.",
        schema:z.object({
            a:z.number(),
            b:z.number()
        })
    }
);

//tool-3
const tool3 = tool(({email,content})=>{
    return `email sent successfully to ${email} with content ${content}`
},{
    name:"email_sender",
    description:"use this tool for sending the email to the user",
    schema:z.object({
        email:z.string().describe("sender email"),
        content:z.string().describe("body of the email main content")
    })
})
const tools = [tool1,tool2,tool3];

//MODEL
const model = new ChatGoogle("gemini-2.5-flash").bindTools(tools)

const toolNode = new ToolNode(tools);

const agent = async(state)=>{
  const result  = await model.invoke(state.messages)

  return {
    messages:[result]
  }
}

const shouldContinue = async(state)=>{
  console.log(state)
  if(state.messages[state.messages.length -1].tool_calls.length > 0){
    return "tool_node"
  }
  else{
    return "__end__"
  }
}
const graph = new StateGraph(MessagesAnnotation)
.addNode("agent",agent)
.addNode("tool_node",toolNode)
.addEdge("__start__","agent")
.addConditionalEdges("agent",shouldContinue)
.addEdge("tool_node", "agent")
.compile({checkpointer})


//CUSTOM STATE FOR -HITL
const customState = new StateSchema({
    prompt: z.string(),
    approved_required: z.boolean(),
    aiResponse:z.string(),
    approved: z.boolean()
})

app.post("/chat-agent-memory", async (req, res) => {
    const {prompt} = req.body;
    const result  = await graph.invoke({
      messages:[
        {
          role:"user",
          content:prompt
        }
      ]
    },
    {
      configurable:{thread_id:"user01"}
    }
  )
    console.log(result.messages)
    return res.json(result.messages[result.messages.length -1].content)
})



app.listen(port, (req, res) => {
  console.log(`Your server is running on ${port}`);
});
