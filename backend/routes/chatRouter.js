import { Router } from "express";
import { newChat, newMessage, getMessages } from "../controllers/chatController.js";
import { get } from "mongoose";
import { protect } from "../middleware/auth.js";

const chatRouter = Router()

chatRouter.get("/",protect, newChat)
chatRouter.get("/:chatId", protect, getMessages)
chatRouter.post("/:chatId",protect, newMessage)

export default chatRouter;