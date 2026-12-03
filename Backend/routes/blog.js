import express from "express";
import Blog from "../models/Blog.js";
import { ensureAuthenticated, isAdmin } from "../Middlewares/Auth.js";

const router = express.Router();

// --- GET ALL BLOGS ---
router.get("/", async (req, res) => {
  try {
    const showAll = req.query.all === "true";
    const filter = showAll ? {} : { published: true };

    const blogs = await Blog.find(filter)
      .populate("author", "username email")
      .sort({ createdAt: -1 });

    console.log(`[Database] Sending ${blogs.length} blogs. Filter:`, filter);
    res.json(blogs);
  } catch (err) {
    console.error("GET Blogs Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- GET SINGLE BLOG BY ID ---
router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate("author", "username email");
      
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: "Invalid ID format or Database error" });
  }
});

// --- CREATE NEW BLOG (PENDING BY DEFAULT) ---
router.post("/", ensureAuthenticated, async (req, res) => {
  try {
    const { title, content, image, link } = req.body;
    
    const blog = new Blog({
      title,
      content,
      author: req.user.id || req.user._id, // Extracts ID from verified JWT
      image,
      link,
      published: false 
    });

    const savedBlog = await blog.save();
    res.status(201).json({ message: "Success", blog: savedBlog });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PUBLISH BLOG (ADMIN ONLY) ---
router.put("/publish/:id", ensureAuthenticated, isAdmin, async (req, res) => {
  console.log("🚀 YAAY - Route Reached!"); // If you don't see this, isAdmin blocked it
  try {
    console.log(`>>> Admin Attempting to Publish Blog: ${req.params.id}`);
    
    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      { published: true },
      { new: true } 
    );

    if (!updatedBlog) return res.status(404).json({ message: "Blog not found" });
    
    console.log(`✅ [Database] Blog ${req.params.id} is now LIVE.`);
    res.json({ success: true, message: "Blog is now live!", blog: updatedBlog });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DELETE BLOG (ADMIN ONLY) ---
router.delete("/:id", ensureAuthenticated, isAdmin, async (req, res) => {
  try {
    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
    if (!deletedBlog) return res.status(404).json({ message: "Blog not found" });
    
    console.log(`🗑️ [Database] Blog ${req.params.id} deleted by Admin.`);
    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;