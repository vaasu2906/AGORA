import express from "express";
import User from "../models/User.js"; //
import Blog from "../models/Blog.js"; //
import Event from "../models/Event.js"; //
import { ensureAuthenticated, isAdmin } from "../Middlewares/Auth.js"; // Protecting the route

const router = express.Router();


// routes/admin.js
router.get("/stats", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBlogs = await Blog.countDocuments();
    const totalPendingBlogs = await Blog.countDocuments({ published: false });
    const totalEvents = await Event.countDocuments();

    // THIS LOG HELPS YOU SEE IF THE BACKEND IS WORKING
    console.log("📊 Backend Counts:", { totalUsers, totalBlogs, totalEvents });

    res.json({
      success: true, // IMPORTANT: Frontend checks for this!
      totalUsers,
      totalBlogs,
      totalPendingBlogs,
      totalEvents,
    });
  } catch (err) {
    console.error("Stats Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;