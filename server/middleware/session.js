import session from "express-session";

const HOUR = 60 * 60 * 1000;

// Sessions live in memory only: a restart logs everyone out, nothing is stored.
export function createSessionMiddleware(config) {
  const store = new session.MemoryStore();
  // Reading all sessions makes the store drop the expired ones.
  setInterval(() => store.all(() => {}), HOUR).unref();

  return session({
    name: "portal.sid",
    store,
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: config.production,
      httpOnly: true,
      sameSite: "lax",
      maxAge: 12 * HOUR,
    },
  });
}
