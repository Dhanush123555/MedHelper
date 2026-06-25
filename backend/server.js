import express from "express";
import cors from "cors";
import "dotenv/config";
import multer from "multer";
import connectDB from "./config/db.js";
import dns from "dns";
import { hybridSearch, processAbstract } from "./utils/chunkUtils.js";
import { fetchRecords } from "./utils/fetchPubmed.js";
import DocumentChunk from "./models/DocumentChunk.js";
import { getKeywords } from "./agents/KeywordAgent.js";
import { queryLLM } from "./agents/MainAgent.js";
import { newMessage } from "./controllers/chatController.js";
import authRouter from "./routes/authRouter.js";
import chatRouter from "./routes/chatRouter.js";

dns.setServers(['8.8.8.8', '8.8.4.4'])


const app = express()
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors())
app.use(express.json())
app.use(multer().none())

// Routes

app.use("/api/chat", chatRouter)
app.use("/api/auth", authRouter)

await connectDB();

// console.log(await processAbstract((await fetchRecords("cancer"))[0]))
// const results = await DocumentChunk.find({})
// for await (const doc of results){
//     console.log(doc)
// }

app.listen(PORT, () => console.log(`Server running on port ${PORT}`))