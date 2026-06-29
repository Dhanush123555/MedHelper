import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { getAllChats } from "../controllers/userController.js";

const userRouter = Router()

userRouter.get("/allchats", protect, getAllChats)


export default userRouter;