dotenv.config();
import express from "express";
const app = express();
import dotenv from 'dotenv'

import { ChatGoogle } from "@langchain/google";

const port = process.env.PORT || 3001;

app.use(express.json())


const model = new ChatGoogle("gemini-2.5-flash");

const res = await model.invoke("hello");

console.log(res.text)

app.listen(port,(req, res)=>{
    console.log(`Your server is running on ${port}`);
    
})


