import express from "express";
import { createHash, timingSafeEqual } from "node:crypto";
import { createLoginLimiter } from "../middleware/rateLimiters.js";

const digest = (value) => createHash("sha256").update(value).digest();
const matches = (a, b) => timingSafeEqual(digest(a), digest(b));

// The only accounts are the ones in the server's settings. There is no signup.
export function createAuthRoutes(config) {
  const router = express.Router();

  router.post("/login", createLoginLimiter(), (req, res, next) => {
    const { username, password } = req.body ?? {};

    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).send({ error: "Username and password are required" });
    }

    const account = config.users.find((user) => {
      const sameName = matches(username, user.username);
      const samePassword = matches(password, user.password);
      return sameName && samePassword;
    });

    if (!account) {
      return res.status(401).send({ error: "Invalid username or password" });
    }

    // A new session id at login prevents session fixation.
    req.session.regenerate((error) => {
      if (error) return next(error);
      req.session.user = { username: account.username, role: account.role };
      res.send({ user: req.session.user });
    });
  });

  router.post("/logout", (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie("portal.sid");
      res.send({ message: "Logged out" });
    });
  });

  router.get("/status", (req, res) => {
    res.send({ user: req.session.user ?? null });
  });

  return router;
}
