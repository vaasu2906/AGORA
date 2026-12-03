import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js"; 
import { getStats } from "../controllers/authController.js"; //
import { ensureAuthenticated, isAdmin } from "../Middlewares/Auth.js"; //

const router = express.Router();

// --- PREVIOUS CODE (UNTOUCHED) ---

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Automatic Admin assignment for Vasu
    const role = email === "vasusinghal2906@gmail.com" ? "admin" : "user";

    const user = new User({
      username,
      email,
      password: hashedPassword,
      role, 
    });

    await user.save();

    res.status(201).json({ 
      success: true, 
      message: `User registered successfully as ${role}` 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });
    
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ 
      success: true,
      message: "Welcome to AGORA", 
      token, 
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- NEW STATS ROUTE ---

// This route allows the Admin Dashboard to fetch real counts for Users, Blogs, and Events
router.get("/stats", ensureAuthenticated, isAdmin, getStats);

export default router;