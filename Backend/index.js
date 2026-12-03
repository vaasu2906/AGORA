import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import "./models/db.js"; 

// Import Routes
import eventRoutes from "./routes/event.js"; 
import authRoutes from "./routes/auth.js";
import blogRoutes from "./routes/blog.js";
import adminRoutes from "./routes/admin.js";
import meetingRoutes from "./routes/meeting.js";
dotenv.config();

const app = express();

// 1. GLOBAL MIDDLEWARE
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"], 
  methods: ["GET", "POST", "PUT", "DELETE"], 
  allowedHeaders: ["Content-Type", "Authorization"], 
  credentials: true
}));

// Payload limits must be defined BEFORE the routes
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 2. API ROUTES
// These must match your frontend axios calls exactly (e.g., /api/events/all)
app.use("/api/auth", authRoutes); 
app.use("/api/events", eventRoutes); 
app.use("/api/blogs", blogRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/meetings", meetingRoutes);

// 3. 404 CATCH-ALL (Add this to debug route issues)
app.use((req, res) => {
  console.log(`[404] Attempted access to non-existent route: ${req.originalUrl}`);
  res.status(404).json({ error: "Route not found. Check your URL or Method." });
});

const PORT = process.env.PORT || 4005;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 AGORA API: http://localhost:${PORT}/api/events`);
});