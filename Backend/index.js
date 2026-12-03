import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import "./models/db.js"; 

import eventRoutes from "./routes/event.js"; 
import authRoutes from "./routes/auth.js";
import blogRoutes from "./routes/blog.js";
import agoraRoutes from "./routes/agoraRoutes.js"; 
import adminRoutes from "./routes/admin.js"; 
import meetingRoutes from "./routes/meeting.js";
import aiRoutes from "./routes/ai.js";
import tabbycatRoutes from "./routes/tabbycat.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
      /^https:\/\/agora(-[a-z0-9-]+)*\.vercel\.app$/.test(origin) ||
      allowedOrigins.includes(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 200
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use("/api/admin", adminRoutes); 
app.use("/api/auth", authRoutes); 
app.use("/api/events", eventRoutes); 
app.use("/api/blogs", blogRoutes);
app.use("/api/agora", agoraRoutes); 
app.use("/api/meetings", meetingRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/tabbycat", tabbycatRoutes);

app.get("/", (req, res) => {
  res.send("Agora Backend is Running ");
});

app.use((req, res) => {
  console.log(`[404 ERROR] ${req.method} request to: ${req.originalUrl}`);
  res.status(404).json({ 
    error: "Route not found",
    path: req.originalUrl,
    tip: "If you see this, the server received the request but didn't find a matching route."
  });
});

app.use((err, req, res, _next) => {
  console.error("SERVER ERROR:", err.stack);
  res.status(err.status || 500).json({ 
    error: err.message || "Internal Server Error" 
  });
});

const PORT = process.env.PORT || 4005;
app.listen(PORT, () => {
    console.log(` AGORA Server running on port ${PORT}`);
});