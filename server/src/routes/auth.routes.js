import express from "express";
import { registerUser, loginUser, logoutUser, googleLogin, forgotPassword, resetPassword } from "../controllers/auth.controller.js";
import { loginLimiter, registerLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post("/register", registerLimiter, registerUser);
router.post("/login", loginLimiter, loginUser);
router.post("/google", loginLimiter, googleLogin);
router.post("/forgot-password", forgotPassword);
router.put("/reset-password/:token", resetPassword);
router.get("/logout", logoutUser);

export default router;
