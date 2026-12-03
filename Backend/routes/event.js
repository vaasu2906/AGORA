import express from "express";
import Event from "../models/Event.js";
import { ensureAuthenticated, isAdmin } from "../Middlewares/Auth.js";

const router = express.Router();

router.get("/all", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.status(200).json(events);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch events: " + err.message });
  }
});

router.get("/single/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.status(200).json(event);
  } catch {
    res.status(400).json({ error: "Invalid ID format" });
  }
});

router.post("/upload", ensureAuthenticated, isAdmin, async (req, res) => {
  try {
    const newEvent = new Event(req.body);
    const savedEvent = await newEvent.save();

    res.status(201).json({
      success: true,
      message: "Event live on AGORA!",
      event: savedEvent,
    });
  } catch (err) {
    res.status(400).json({ error: err.message, message: err.message });
  }
});

router.post("/register/:id", ensureAuthenticated, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { participants: userId } },
      { returnDocument: 'after' }
    );

    if (!event) return res.status(404).json({ message: "Event not found" });

    res.status(200).json({
      success: true,
      message: "Registered for event successfully!",
      event,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", ensureAuthenticated, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updatedEvent = await Event.findByIdAndUpdate(
      id,
      req.body,
      { returnDocument: 'after', runValidators: true }
    );

    if (!updatedEvent) {
      return res.status(404).json({ error: "Event not found in database" });
    }

    res.status(200).json({
      success: true,
      message: "Event updated successfully!",
      updatedEvent,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", ensureAuthenticated, isAdmin, async (req, res) => {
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
