import express from "express";
import {
  getOverview,
  getTeamTab,
  getSpeakerTab,
  getMotions,
  getRoundResults,
  getDebateScoresheet,
  getBreakData,
  getParticipants,
  getInstitutions,
  syncAllTabbycat,
  normalizeTournament,
} from "../services/tabbycatService.js";

const router = express.Router();

let lastSyncTimestamp = 0;
const SYNC_COOLDOWN_MS = 30 * 1000;

function sendError(res, err) {
  const status = err.statusCode || (err.message?.includes("not found") ? 404 : err.message?.includes("Invalid") || err.message?.includes("Unsupported") ? 400 : 500);
  res.status(status).json({
    success: false,
    error: err.message || "Failed to load Tabbycat tournament data",
  });
}

// Tournament metadata & summary (WUDC 2025 Panama Open + Masters)
router.get("/overview", async (req, res) => {
  try {
    const data = await getOverview(req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// Team standings tab (:tournament = open | masters, :category = open | esl | efl | standings)
router.get("/:tournament/tabs/teams/:category", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const data = await getTeamTab(tournament, req.params.category, req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// Speaker standings tab (:category = open | esl | efl)
router.get("/:tournament/tabs/speakers/:category", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const data = await getSpeakerTab(tournament, req.params.category, req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// Motions & motion statistics
router.get("/:tournament/motions", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const data = await getMotions(tournament, req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// List rounds for a tournament
router.get("/:tournament/rounds", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const overview = await getOverview(req.query.refresh === "true");
    const tData = overview.tournaments[tournament];
    res.json({ success: true, tournament, rounds: tData?.rounds || [] });
  } catch (err) {
    sendError(res, err);
  }
});

// Results for a specific round seq (by-team rows + grouped debate rooms)
router.get("/:tournament/rounds/:roundSeq", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const data = await getRoundResults(tournament, req.params.roundSeq, req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// Detailed speaker scoresheet / ballot for a debate ID
router.get("/:tournament/debates/:debateId/scoresheet", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const data = await getDebateScoresheet(tournament, req.params.debateId, req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// Breaking teams + elimination bracket OR breaking adjudicators
router.get("/:tournament/break/:category", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const data = await getBreakData(tournament, req.params.category, req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// Full participants list (teams, speakers, adjudicators)
router.get("/:tournament/participants", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const data = await getParticipants(tournament, req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// Participating institutions
router.get("/:tournament/institutions", async (req, res) => {
  try {
    const tournament = normalizeTournament(req.params.tournament);
    const data = await getInstitutions(tournament, req.query.refresh === "true");
    res.json({ success: true, ...data });
  } catch (err) {
    sendError(res, err);
  }
});

// Sync / force-refresh cached WUDC 2025 data (rate-limited cooldown)
router.post("/sync", async (req, res) => {
  try {
    const now = Date.now();
    if (now - lastSyncTimestamp < SYNC_COOLDOWN_MS) {
      const waitSec = Math.ceil((SYNC_COOLDOWN_MS - (now - lastSyncTimestamp)) / 1000);
      const cachedOverview = await getOverview(false);
      return res.status(200).json({
        success: true,
        rateLimited: true,
        message: `Using recently synced data. Next live refresh available in ${waitSec}s.`,
        ...cachedOverview,
      });
    }
    lastSyncTimestamp = now;
    const overview = await syncAllTabbycat();
    res.json({ success: true, synced: true, ...overview });
  } catch (err) {
    sendError(res, err);
  }
});

export default router;
