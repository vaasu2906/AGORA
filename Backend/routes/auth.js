import express from "express";
import { signup, login, getMe, updateProfile, getStats } from "../controllers/authController.js";
import { ensureAuthenticated, isAdmin } from "../Middlewares/Auth.js";
import { signupValidation, loginValidation } from "../Middlewares/AuthValidation.js";

const router = express.Router();

router.post("/register", signupValidation, signup);
router.post("/login", loginValidation, login);
router.get("/me", ensureAuthenticated, getMe);
router.put("/profile", ensureAuthenticated, updateProfile);
router.get("/stats", ensureAuthenticated, isAdmin, getStats);

export default router;
