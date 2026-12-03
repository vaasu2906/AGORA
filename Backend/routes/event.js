import express from "express";
import Event from "../models/Event.js";
import { ensureAuthenticated } from "../Middlewares/Auth.js";

const router = express.Router();

// 1. GET ALL EVENTS
// Sorted by date to show upcoming AGORA events first
router.get("/all", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.status(200).json(events);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch events: " + err.message });
  }
});

// 2. GET SINGLE EVENT
router.get("/single/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.status(200).json(event);
  } catch (err) {
    res.status(400).json({ error: "Invalid ID format" });
  }
});

// 3. UPLOAD EVENT
// Uses ensureAuthenticated to restrict society uploads
router.post("/upload", ensureAuthenticated, async (req, res) => {
  try {
    const newEvent = new Event(req.body); 
    const savedEvent = await newEvent.save();
    
    res.status(201).json({ 
      success: true, 
      message: "Event live on AGORA!", 
      event: savedEvent 
    });
  } catch (err) {
    // Returns specific Mongoose validation errors (e.g., missing date)
    res.status(400).json({ error: err.message });
  }
});

// 4. UPDATE EVENT
// Fixed to include better console logging for debugging updates
router.put("/:id", ensureAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`[AGORA] Attempting update for ID: ${id}`);

    const updatedEvent = await Event.findByIdAndUpdate(
      id, 
      req.body, 
      { 
        new: true, // Returns the modified document
        runValidators: true // Ensures edits still match the Event schema
      } 
    );

    if (!updatedEvent) {
      console.log(`[AGORA] Update failed: Event ${id} not found`);
      return res.status(404).json({ error: "Event not found in database" });
    }

    console.log(`[AGORA] Successfully updated event: ${updatedEvent.title}`);
    res.status(200).json({ 
      success: true, 
      message: "Event updated successfully!", 
      updatedEvent 
    });
  } catch (err) {
    console.error("❌ Mongoose Update Error:", err.message);
    res.status(400).json({ error: err.message });
  }
});

// 5. DELETE EVENT
router.delete("/:id", ensureAuthenticated, async (req, res) => {
  try {
    const deletedEvent = await Event.findByIdAndDelete(req.params.id);
    
    if (!deletedEvent) {
      return res.status(404).json({ error: "Event already deleted or not found" });
    }

    res.status(200).json({ success: true, message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Deletion failed: " + err.message });
  }
});

export default router;