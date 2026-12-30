import { rateLimit } from "express-rate-limit";

const WINDOW = 15 * 60 * 1000;

export const createGeneralLimiter = () =>
  rateLimit({
    windowMs: WINDOW,
    limit: 500,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many requests. Try again later." },
  });

// Counts failed logins only, so visitors sharing the demo login are not blocked.
export const createLoginLimiter = () =>
  rateLimit({
    windowMs: WINDOW,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many failed logins. Try again in 15 minutes." },
  });
