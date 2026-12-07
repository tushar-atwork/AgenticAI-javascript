dotenv.config();
import express from "express";
const app = express();
import dotenv from 'dotenv'
import { GoogleGenAI } from "@google/genai";

import { ChatGoogle } from "@langchain/google";

const port = process.env.PORT || 3001;

app.use(express.json())


/*
// chat-bot
const ai = new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY})

app.post('/chat-bot',async(req, res)=>{
    const {prompt} = req.body;
    const result = await ai.models.generateContent({
        model:"gemini-2.5-flash",
        contents:prompt 
    })

    return res.json(result.text)
})
*/

//Langchain
app.post('/chat',async(req, res)=>{
    const {prompt} = req.body;
    // const model = new ChatGoogle("gemini-2.5-flash");
    const model = new ChatGoogle({
        model:"gemini-2.5-flash",
        temperature:0,
        maxOutputTokens:100
    });
    const result = await model.invoke(prompt);

    return res.json(result.content)
})

app.listen(port,(req, res)=>{
    console.log(`Your server is running on ${port}`);
    
})


