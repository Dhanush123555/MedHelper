import { Router } from "express";
import { changePassword, login, register, session } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const authRouter = Router()

authRouter.post("/register", register)
authRouter.post("/login", login)
authRouter.post("/change-password", protect, changePassword)
authRouter.get("/session", protect, session)

export default authRouter;