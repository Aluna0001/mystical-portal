import { randomBytes } from "node:crypto";

function readLimit(env, name, fallback) {
  const raw = env[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a whole number of 0 or more`);
  }
  return value;
}

// Reads all settings once. Throws instead of falling back to unsafe defaults.
export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === "production";

  if (!env.OWNER_USERNAME || !env.OWNER_PASSWORD) {
    throw new Error("OWNER_USERNAME and OWNER_PASSWORD must be set");
  }
  if (production && env.OWNER_PASSWORD.length < 16) {
    throw new Error("OWNER_PASSWORD must be at least 16 characters in production");
  }
  if (production && (env.SESSION_SECRET ?? "").length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters in production");
  }

  const users = [
    { username: env.OWNER_USERNAME, password: env.OWNER_PASSWORD, role: "master" },
  ];

  // The demo login is optional: leave either value empty to turn it off.
  if (env.DEMO_USERNAME && env.DEMO_PASSWORD) {
    if (env.DEMO_USERNAME === env.OWNER_USERNAME) {
      throw new Error("DEMO_USERNAME and OWNER_USERNAME must be different");
    }
    users.push({ username: env.DEMO_USERNAME, password: env.DEMO_PASSWORD, role: "demo" });
  }

  return {
    production,
    users,
    host: env.HOST || "127.0.0.1",
    port: Number(env.PORT) || 8080,
    metricsPort: Number(env.METRICS_PORT) || 9464,
    // Number of reverse proxies in front of the app. 0 = none (local use).
    trustProxy: readLimit(env, "TRUST_PROXY", 0),
    sessionSecret: env.SESSION_SECRET || randomBytes(32).toString("hex"),
    mistralApiKey: env.MISTRAL_API_KEY || null,
    demoDailyLimit: readLimit(env, "DEMO_DAILY_LIMIT", 10),
    demoDailyTotal: readLimit(env, "DEMO_DAILY_TOTAL", 100),
  };
}
