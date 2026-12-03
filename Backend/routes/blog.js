import express from "express";
import Blog from "../models/Blog.js";
import { ensureAuthenticated, isAdmin } from "../Middlewares/Auth.js";

const router = express.Router();

// Get published blogs (or all blogs for admin review when ?all=true)
router.get("/", async (req, res) => {
  try {
    const showAll = req.query.all === "true";
    const filter = showAll ? {} : { published: true };

    const blogs = await Blog.find(filter)
      .populate("author", "username email")
      .sort({ createdAt: -1 });

    res.json(blogs);
  } catch (err) {
    console.error("GET Blogs Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get logged-in user's own blogs (both published and pending)
router.get("/my", ensureAuthenticated, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const blogs = await Blog.find({ author: userId })
      .populate("author", "username email")
      .sort({ createdAt: -1 });

    res.json(blogs);
  } catch (err) {
    console.error("GET My Blogs Error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate("author", "username email");

    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json(blog);
  } catch {
    res.status(400).json({ error: "Invalid blog ID" });
  }
});

router.post("/", ensureAuthenticated, async (req, res) => {
  try {
    const { title, content, image, link } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const blog = new Blog({
      title: title.trim(),
      content: content.trim(),
      author: req.user.id || req.user._id,
      image: image || "",
      link: link?.trim() || "",
      published: false,
    });

    const savedBlog = await blog.save();
    res.status(201).json({ success: true, message: "Submitted for approval", blog: savedBlog });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/publish/:id", ensureAuthenticated, isAdmin, async (req, res) => {
  try {
    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      { published: true },
      { returnDocument: 'after' }
    );

    if (!updatedBlog) return res.status(404).json({ message: "Blog not found" });

    res.json({ success: true, message: "Blog is now live!", blog: updatedBlog });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/my/:id", ensureAuthenticated, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    if (blog.author.toString() !== userId.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this blog" });
    }

    await Blog.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", ensureAuthenticated, isAdmin, async (req, res) => {
  try {
    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
    if (!deletedBlog) return res.status(404).json({ message: "Blog not found" });

    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
