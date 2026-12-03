import express from "express";
import dotenv from "dotenv";
import axios from "axios";
import { ensureAuthenticated } from "../Middlewares/Auth.js";

dotenv.config();

const router = express.Router();

const DEBATE_MODELS = [
  "baidu/ernie-5.5-flash-preview:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3.5-lightning:free",
  "liquid/lfm-3-1.7b:free",
  "openrouter/free",
];

router.post("/chat", ensureAuthenticated, async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!apiKey) {
      return res.status(500).json({ error: "OpenRouter API key is not configured" });
    }

    const formattedHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .filter((item) => item && typeof item.text === "string" && item.text.trim())
          .map((item) => ({
            role: item.role === "user" ? "user" : "assistant",
            content: item.text,
          }))
      : [];

    const messages = [
      {
        role: "system",
        content:
          "You are AGORA AI Debate Partner for a college debating society (British & Asian Parliamentary debate). Challenge the user's stance with crisp, logical counter-arguments, point out weak assumptions, and suggest one tactical rebuttal tip at the end.",
      },
      ...formattedHistory,
      { role: "user", content: message.trim() },
    ];

    let lastError = null;
    for (const model of DEBATE_MODELS) {
      try {
        const response = await axios.post(
          "https://openrouter.ai/api/v1/chat/completions",
          {
            model,
            messages,
            temperature: 0.7,
            max_tokens: 1000,
          },
          {
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            timeout: 20000,
          }
        );

        const msg = response.data?.choices?.[0]?.message;
        const reply = msg?.content?.trim() || msg?.reasoning?.trim();
        if (reply) {
          return res.json({ reply, model });
        }
      } catch (err) {
        lastError = err;
        console.warn(`OpenRouter model ${model} failed:`, err.response?.status || err.message);
      }
    }

    console.error("OpenRouter Error:", lastError?.response?.data || lastError?.message);
    res.status(502).json({
      error: "AI Debate Partner is temporarily unavailable",
      details: lastError?.response?.data?.error?.message || lastError?.message,
    });
  } catch (error) {
    console.error("AI Route Error:", error.message);
    res.status(500).json({ error: "Server error processing AI request" });
  }
});

export default router;
