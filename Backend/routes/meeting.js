import express from "express";
import Meeting from "../models/Meeting.js";
import User from "../models/User.js";
import Auth from "../Middlewares/Auth.js";
import pkg from "agora-access-token";

const { RtcTokenBuilder, RtcRole } = pkg;
const router = express.Router();
const adminOnly = [Auth.ensureAuthenticated, Auth.isAdmin];

const buildAgoraToken = (channelName, uid) => {
  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;
  if (!appId || !appCertificate) {
    throw new Error("Agora credentials are not configured");
  }
  const privilegeExpireTime = Math.floor(Date.now() / 1000) + 3600;
  return RtcTokenBuilder.buildTokenWithUid(
    appId,
    appCertificate,
    channelName,
    uid,
    RtcRole.PUBLISHER,
    privilegeExpireTime
  );
};

router.get("/all", Auth.ensureAuthenticated, async (req, res) => {
  try {
    const meetings = await Meeting.find()
      .populate("lobby", "username")
      .populate("handRaisedUsers", "username")
      .sort({ date: 1 })
      .lean();
    res.status(200).json(meetings || []);
  } catch {
    res.status(500).json({ error: "Fetch failed" });
  }
});

router.post("/create", adminOnly, async (req, res) => {
  try {
    const { title, description, date } = req.body;
    if (!title?.trim() || !date) {
      return res.status(400).json({ error: "Title and date are required" });
    }

    const meeting = new Meeting({
      title: title.trim(),
      description: description?.trim() || "",
      date,
      createdBy: req.user.id || req.user._id,
      lobby: [],
      admittedUsers: [],
      rejectedUsers: [],
      handRaisedUsers: [],
      messages: [],
    });
    await meeting.save();
    res.status(201).json(meeting);
  } catch {
    res.status(500).json({ error: "Creation failed" });
  }
});

router.post("/join-lobby/:id", Auth.ensureAuthenticated, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: "Briefing not found" });
    if (!meeting.isStarted) return res.status(400).json({ message: "Briefing has not started yet" });

    // If previously admitted, let them directly proceed
    const alreadyAdmitted = meeting.admittedUsers?.some((id) => id.toString() === userId.toString());
    if (!alreadyAdmitted) {
      await Meeting.findByIdAndUpdate(req.params.id, {
        $pull: { rejectedUsers: userId },
        $addToSet: { lobby: userId },
      });
    }

    res.status(200).json({ message: alreadyAdmitted ? "Already admitted" : "In Lobby" });
  } catch {
    res.status(500).json({ error: "Lobby failed" });
  }
});

router.get("/join/:id", Auth.ensureAuthenticated, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    const userId = (req.user.id || req.user._id).toString();

    if (!meeting || !meeting.isStarted) {
      return res.status(400).json({ message: "Meeting is not currently live" });
    }

    const isRejected = meeting.rejectedUsers?.some((id) => id.toString() === userId);
    if (isRejected) {
      return res.status(403).json({ rejected: true, message: "Entry declined by host" });
    }

    const inLobby = meeting.lobby?.some((id) => id.toString() === userId);
    const isAdmitted = meeting.admittedUsers?.some((id) => id.toString() === userId);
    const isHost = req.user.role === "admin";

    if (inLobby || (!isAdmitted && !isHost)) {
      return res.status(403).json({ pending: true, message: "Wait for Host admission" });
    }

    const uid = isHost ? 0 : Math.floor(Math.random() * 100000) + 1;
    const token = buildAgoraToken(meeting.channelName, uid);

    res.json({
      token,
      channelName: meeting.channelName,
      appId: process.env.AGORA_APP_ID,
      uid,
    });
  } catch (err) {
    console.error("Join Meeting Error:", err);
    res.status(500).json({ error: "Join failed" });
  }
});

router.patch("/start/:id", adminOnly, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ error: "Not found" });

    const channelName = `meeting-${meeting._id}`;
    const token = buildAgoraToken(channelName, 0);

    meeting.isStarted = true;
    meeting.channelName = channelName;
    meeting.status = "live";
    if (!meeting.startTime) {
      meeting.startTime = new Date();
    }
    await meeting.save();

    res.json({ token, channelName, appId: process.env.AGORA_APP_ID, uid: 0 });
  } catch (err) {
    console.error("Start Meeting Error:", err);
    res.status(500).json({ error: "Start failed" });
  }
});

router.patch("/end/:id", adminOnly, async (req, res) => {
  try {
    const meeting = await Meeting.findByIdAndUpdate(
      req.params.id,
      { isStarted: false, status: "ended", endTime: new Date(), lobby: [] },
      { returnDocument: 'after' }
    );
    if (!meeting) return res.status(404).json({ error: "Meeting not found" });
    res.status(200).json({ success: true, message: "Meeting ended", meeting });
  } catch {
    res.status(500).json({ error: "Failed to end meeting" });
  }
});

router.patch("/admit/:meetingId/:userId", adminOnly, async (req, res) => {
  try {
    const { meetingId, userId } = req.params;
    await Meeting.findByIdAndUpdate(meetingId, {
      $pull: { lobby: userId, rejectedUsers: userId },
      $addToSet: { admittedUsers: userId },
    });
    res.status(200).json({ message: "User Admitted" });
  } catch {
    res.status(500).json({ error: "Admit failed" });
  }
});

router.patch("/reject/:meetingId/:userId", adminOnly, async (req, res) => {
  try {
    const { meetingId, userId } = req.params;
    await Meeting.findByIdAndUpdate(meetingId, {
      $pull: { lobby: userId, admittedUsers: userId },
      $addToSet: { rejectedUsers: userId },
    });
    res.status(200).json({ message: "User Rejected" });
  } catch {
    res.status(500).json({ error: "Reject failed" });
  }
});

router.post("/chat/:id", Auth.ensureAuthenticated, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ error: "Message cannot be empty" });
    }

    const userId = req.user.id || req.user._id;
    let senderName = req.user.username;
    if (!senderName) {
      const dbUser = await User.findById(userId).select("username");
      senderName = dbUser?.username || "Member";
    }

    const message = {
      sender: senderName,
      text: text.trim(),
      time: new Date(),
    };
    await Meeting.findByIdAndUpdate(req.params.id, { $push: { messages: message } });
    res.status(200).json(message);
  } catch {
    res.status(500).json({ error: "Chat failed" });
  }
});

router.patch("/raise-hand/:id", Auth.ensureAuthenticated, async (req, res) => {
  try {
    const userId = (req.user.id || req.user._id).toString();
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ error: "Meeting not found" });

    const alreadyRaised = meeting.handRaisedUsers?.some((id) => id.toString() === userId);
    if (alreadyRaised) {
      await Meeting.findByIdAndUpdate(req.params.id, { $pull: { handRaisedUsers: userId } });
    } else {
      await Meeting.findByIdAndUpdate(req.params.id, { $addToSet: { handRaisedUsers: userId } });
    }

    res.status(200).json({ handRaised: !alreadyRaised, message: !alreadyRaised ? "Hand Raised" : "Hand Lowered" });
  } catch {
    res.status(500).json({ error: "Action failed" });
  }
});

router.patch("/lower-hand/:meetingId/:userId", adminOnly, async (req, res) => {
  try {
    await Meeting.findByIdAndUpdate(req.params.meetingId, { $pull: { handRaisedUsers: req.params.userId } });
    res.status(200).json({ message: "Hand Lowered" });
  } catch {
    res.status(500).json({ error: "Action failed" });
  }
});

const deleteMeetingHandler = async (req, res) => {
  try {
    const deleted = await Meeting.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Meeting not found" });
    res.status(200).json({ success: true, message: "Meeting deleted successfully" });
  } catch {
    res.status(500).json({ error: "Deletion failed" });
  }
};

router.delete("/delete/:id", adminOnly, deleteMeetingHandler);
router.delete("/:id", adminOnly, deleteMeetingHandler);

export default router;
