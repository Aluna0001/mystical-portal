import express from "express";
import { requireLogin } from "../middleware/requireLogin.js";
import { today } from "../services/today.js";

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

// The visitor picks a sign, so no birthdate is needed.
export function createHoroscopeRoutes(ai) {
  const router = express.Router();
  let day = null;
  let fortunes = new Map();

  router.get("/:sign", requireLogin, async (req, res) => {
    const { sign } = req.params;
    if (!SIGNS.includes(sign)) {
      return res.status(404).send({ error: "Unknown zodiac sign" });
    }

    if (day !== today()) {
      day = today();
      fortunes = new Map();
    }

    // The promise is shared, so each sign costs at most one AI call a day.
    const current = fortunes;
    if (!current.has(sign)) {
      current.set(sign, ai.generateCosmicFortune(sign));
    }

    try {
      res.send({ sign, horoscope: await current.get(sign) });
    } catch (error) {
      current.delete(sign);
      console.error("Horoscope failed:", error.message);
      // Not 502: Cloudflare replaces that with its own error page.
      res.status(503).send({ error: "The stars are silent right now. Try again later." });
    }
  });

  return router;
}
