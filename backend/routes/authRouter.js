import { Router } from "express";
import { changePassword, login, register, session } from "../controllers/authController.js";

const authRouter = Router()

authRouter.post("/resister", register)
authRouter.post("/login", login)
authRouter.post("/change-password", changePassword)
authRouter.get("/session", session)

export default authRouter;