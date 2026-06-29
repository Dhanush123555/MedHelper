import express from "express";
import cors from "cors";
import "dotenv/config";
import multer from "multer";
import connectDB from "./config/db.js";
import dns from "dns";
import authRouter from "./routes/authRouter.js";
import chatRouter from "./routes/chatRouter.js";
import { runDailyIngest } from "./jobs/dailyIngest.js";
import userRouter from "./routes/userRouter.js";
import Conversation from "./models/Conversation.js";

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
app.use("/api", userRouter)

await connectDB();

// await Conversation.deleteMany({})
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))