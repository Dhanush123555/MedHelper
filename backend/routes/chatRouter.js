import { Router } from "express";
import { newChat, newMessage, getMessages, deleteChat } from "../controllers/chatController.js";
import { get } from "mongoose";
import { protect } from "../middleware/auth.js";

const chatRouter = Router()

chatRouter.post("/new", protect, newChat)
chatRouter.get("/:chatId", protect, getMessages)
chatRouter.post("/:chatId",protect, newMessage)
chatRouter.delete("/:chatId", protect, deleteChat)

export default chatRouter;