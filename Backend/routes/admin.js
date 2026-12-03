import express from "express";
import User from "../models/User.js";
import Blog from "../models/Blog.js";
import Event from "../models/Event.js";
import Meeting from "../models/Meeting.js";
import { ensureAuthenticated, isAdmin } from "../Middlewares/Auth.js";

const router = express.Router();

const aggregateUsers = async (includeEmail = true) => {
  const projectStage = {
    username: 1,
    name: "$username",
    role: 1,
    eventCount: { $size: { $ifNull: ["$registeredEvents", []] } },
    blogCount: { $size: { $ifNull: ["$userBlogs", []] } },
    publishedBlogCount: {
      $size: {
        $filter: {
          input: { $ifNull: ["$userBlogs", []] },
          as: "b",
          cond: { $eq: ["$$b.published", true] },
        },
      },
    },
    createdAt: 1,
  };

  if (includeEmail) {
    projectStage.email = 1;
  }

  return User.aggregate([
    {
      $lookup: {
        from: "events",
        localField: "_id",
        foreignField: "participants",
        as: "registeredEvents",
      },
    },
    {
      $lookup: {
        from: "blogs",
        localField: "_id",
        foreignField: "author",
        as: "userBlogs",
      },
    },
    { $project: projectStage },
    { $sort: { createdAt: -1 } },
  ]);
};

router.get("/stats", ensureAuthenticated, isAdmin, async (req, res) => {
  try {
    const [totalUsers, totalEvents, totalBlogs, totalPendingBlogs, totalMeetings] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Blog.countDocuments(),
      Blog.countDocuments({ published: false }),
      Meeting.countDocuments(),
    ]);

    res.json({
      success: true,
      totalUsers,
      totalEvents,
      totalBlogs,
      totalPendingBlogs,
      totalMeetings,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/test", (req, res) => {
  res.json({ success: true, message: "Admin Router is working!" });
});

router.get("/manage-users", ensureAuthenticated, isAdmin, async (req, res) => {
  try {
    const userSummary = await aggregateUsers(true);
    res.json({ success: true, users: userSummary });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.patch("/users/:id/role", ensureAuthenticated, isAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { returnDocument: 'after' }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, user: updatedUser });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export { aggregateUsers };
export default router;
