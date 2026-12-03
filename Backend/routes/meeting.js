import express from "express";
import Meeting from "../models/meeting.js";
// FIX 1: Corrected typo "ensureAuthemticated" to "ensureAuthenticated"
// Ensure this path matches your folder (middleware vs Middlewares)
import { ensureAuthenticated } from "../Middlewares/Auth.js";
const router = express.Router();

// GET all meetings for list view
router.get("/all", async (req, res) => {
    try {
        const meetings = await Meeting.find().sort({ date: 1 });
        // FIX 2: Corrected "res.join" to "res.json"
        res.json(meetings); 
    } catch (err) {
        // FIX 3: Corrected "err.messsage" typo
        res.status(500).json({ error: err.message });
    } 
});

// POST a new meeting
router.post("/create", ensureAuthenticated, async (req, res) => {
  try {
    const { title, date } = req.body;
    const newMeeting = new Meeting({ title, date });
    const savedMeeting = await newMeeting.save();
    res.status(201).json(savedMeeting);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a meeting by ID
// FIX 4: Corrected "route.delete" to "router.delete"
router.delete("/:id", ensureAuthenticated, async (req, res) => {             
    try {
        await Meeting.findByIdAndDelete(req.params.id);
        res.json({ message: "Meeting deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;