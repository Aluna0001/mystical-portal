import express from "express";
import helmet from "helmet";
import { fileURLToPath } from "node:url";
import { createSessionMiddleware } from "./middleware/session.js";
import { createGeneralLimiter } from "./middleware/rateLimiters.js";
import { createAuthRoutes } from "./routes/authRoutes.js";
import { createTarotRoutes } from "./routes/tarotRoutes.js";
import { createHoroscopeRoutes } from "./routes/horoscopeRoutes.js";
import { createDailyLimit } from "./services/dailyLimit.js";
import { createMetrics } from "./metrics.js";
import { createAiService } from "./services/aiService.js";

const imagesDir = fileURLToPath(new URL("./public/images", import.meta.url));
const clientDir = fileURLToPath(new URL("../client/dist", import.meta.url));

export function createApp(
  config,
  aiService = createAiService(config.mistralApiKey),
  metrics = createMetrics(),
) {
  const app = express();
  const ai = metrics.wrapAi(aiService);
  const demoLimit = createDailyLimit(config.demoDailyLimit, config.demoDailyTotal);
  metrics.watchDemoUsage(demoLimit.usage);
  app.set("trust proxy", config.trustProxy);

  app.use(metrics.middleware);
  app.use(
    helmet({
      contentSecurityPolicy: {
        // Local use is plain http, so only force https in production.
        directives: { upgradeInsecureRequests: config.production ? [] : null },
      },
    }),
  );

  // The login cookie needs https, so visitors on plain http are sent there.
  app.use((req, res, next) => {
    if (config.production && req.get("X-Forwarded-Proto") === "http") {
      return res.redirect(308, `https://${req.hostname}${req.originalUrl}`);
    }
    next();
  });

  app.use("/images", express.static(imagesDir));
  app.use(express.static(clientDir));

  const api = express.Router();
  api.use(createGeneralLimiter());
  api.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  api.use(express.json({ limit: "10kb" }));
  api.use(createSessionMiddleware(config));
  api.use("/auth", createAuthRoutes(config));
  api.use("/tarot", createTarotRoutes(demoLimit, ai));
  api.use("/horoscope", createHoroscopeRoutes(ai));
  api.use((req, res) => res.status(404).send({ error: "Not found" }));
  app.use("/api", api);

  app.get("/{*splat}", (req, res) => {
    res.sendFile("index.html", { root: clientDir });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error("Request failed:", error.name);
    res.status(status).send({ error: status === 500 ? "Something went wrong" : "Invalid request" });
  });

  return app;
}
