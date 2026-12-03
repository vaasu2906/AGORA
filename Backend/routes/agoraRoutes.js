import express from "express";
import pkg from "agora-access-token";
import { ensureAuthenticated } from "../Middlewares/Auth.js";
import { aggregateUsers } from "./admin.js";
import { getBreakData } from "../services/tabbycatService.js";

const { RtcTokenBuilder, RtcRole } = pkg;
const router = express.Router();

router.post("/token", ensureAuthenticated, (req, res) => {
  const { channelName, uid = 0 } = req.body;
  if (!channelName) {
    return res.status(400).json({ error: "channelName is required" });
  }

  const appID = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;
  if (!appID || !appCertificate) {
    return res.status(500).json({ error: "Agora credentials missing" });
  }

  const role = RtcRole.PUBLISHER;
  const expirationTimeInSeconds = 3600;
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpireTime = currentTimestamp + expirationTimeInSeconds;

  const token = RtcTokenBuilder.buildTokenWithUid(
    appID,
    appCertificate,
    channelName,
    uid,
    role,
    privilegeExpireTime
  );

  res.json({ token, appId: appID });
});

// Public tournament participant feed for Tabbycat scoreboard (without private emails)
router.get("/participants", async (req, res) => {
  try {
    const users = await aggregateUsers(false);
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Public break standings feed backed by live WUDC 2025 Tabbycat data
router.get("/break-data", async (req, res) => {
  try {
    const breakData = await getBreakData("open", "open");
    const breakList = (breakData.teams || []).map((row, idx) => ({
      _id: row.team?.id || idx,
      rank: Number(row.rank) || idx + 1,
      breakOrder: row.breakOrder,
      name: row.team?.fullName || row.team?.shortName || `Team ${idx + 1}`,
      shortName: row.team?.shortName || "",
      emoji: row.team?.emoji || "",
      points: row.points,
      speaks: row.speaks,
    }));

    res.json(breakList);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
