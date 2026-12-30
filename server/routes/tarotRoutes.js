import express from "express";
import { randomInt } from "node:crypto";
import { ipKeyGenerator } from "express-rate-limit";
import { requireLogin } from "../middleware/requireLogin.js";
import { createDailyLimit } from "../services/dailyLimit.js";
import { tarotCards } from "../data/tarotCards.js";

const MAX_QUESTION_LENGTH = 300;

// Questions and readings are never stored or logged.
export function createTarotRoutes(config, ai) {
  const router = express.Router();
  const demoLimit = createDailyLimit(config.demoDailyLimit, config.demoDailyTotal);

  router.use(requireLogin);

  router.get("/limit", (req, res) => {
    const limited = req.session.user.role === "demo";
    res.send({ limitReached: limited && demoLimit.isReached(ipKeyGenerator(req.ip)) });
  });

  router.post("/draw", async (req, res) => {
    const question = req.body?.question;

    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).send({ error: "Question is required" });
    }
    if (question.length > MAX_QUESTION_LENGTH) {
      return res
        .status(400)
        .send({ error: `Question can be at most ${MAX_QUESTION_LENGTH} characters` });
    }

    // Counted before the AI call, so parallel requests cannot get past the limit.
    if (req.session.user.role === "demo" && !demoLimit.tryUse(ipKeyGenerator(req.ip))) {
      return res.status(429).send({ error: "Daily limit reached", limitReached: true });
    }

    const card = tarotCards[randomInt(tarotCards.length)];

    try {
      const interpretation = await ai.interpretTarotCard(card, question.trim());
      res.send({ card, interpretation });
    } catch (error) {
      console.error("Tarot reading failed:", error.message);
      res.status(502).send({ error: "The cards are silent right now. Try again later." });
    }
  });

  return router;
}
