import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "../app.js";
import { loadConfig } from "../config.js";
import { tarotCards } from "../data/tarotCards.js";
import { createMetrics, createMetricsServer } from "../metrics.js";
import { createDailyLimit } from "../services/dailyLimit.js";

const env = {
  OWNER_USERNAME: "master",
  OWNER_PASSWORD: "a-long-master-password",
  SESSION_SECRET: "x".repeat(32),
  DEMO_USERNAME: "demo",
  DEMO_PASSWORD: "demo-password",
  DEMO_DAILY_LIMIT: "2",
};

async function start(t, extraEnv = {}, ai, metrics) {
  const server = createApp(loadConfig({ ...env, ...extraEnv }), ai, metrics).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;

  const call = (method, path, body, cookie) =>
    fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  const login = async (username, password) => {
    const res = await call("POST", "/api/auth/login", { username, password });
    return { res, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  };
  return { call, login };
}

test("both logins work and wrong passwords do not", async (t) => {
  const { login } = await start(t);
  assert.deepEqual(await (await login("master", env.OWNER_PASSWORD)).res.json(), {
    user: { username: "master", role: "master" },
  });
  assert.equal((await (await login("demo", env.DEMO_PASSWORD)).res.json()).user.role, "demo");
  assert.equal((await login("master", env.DEMO_PASSWORD)).res.status, 401);
  assert.equal((await login("master", "password123")).res.status, 401);
  assert.equal((await login({ a: 1 }, ["x"])).res.status, 400);
});

test("the demo button logs in as the demo user only, with the same limit", async (t) => {
  const { call } = await start(t);
  const res = await call("POST", "/api/auth/demo", { username: "master", role: "master" });
  assert.deepEqual(await res.json(), { user: { username: "demo", role: "demo" } });

  const cookie = res.headers.get("set-cookie").split(";")[0];
  const draw = async () => (await call("POST", "/api/tarot/draw", { question: "Why?" }, cookie)).status;
  assert.deepEqual([await draw(), await draw(), await draw()], [200, 200, 429]);

  const closed = await start(t, { DEMO_PASSWORD: "" });
  assert.equal((await closed.call("POST", "/api/auth/demo")).status, 404);
});

test("plain http is sent to https in production, but not the health check", async (t) => {
  const { call } = await start(t, { NODE_ENV: "production", TRUST_PROXY: "1" });
  const { url } = await call("GET", "/");
  const get = (headers) => fetch(`${url}privacy`, { redirect: "manual", headers });
  const res = await get({ "X-Forwarded-Proto": "http", "X-Forwarded-Host": "example.com" });
  assert.equal(res.status, 308);
  assert.equal(res.headers.get("location"), "https://example.com/privacy");
  assert.notEqual((await get({ "X-Forwarded-Proto": "https" })).status, 308);
  assert.notEqual((await get({})).status, 308);
});

test("signup, profile and history are gone", async (t) => {
  const { call, login } = await start(t);
  const { cookie } = await login("master", env.OWNER_PASSWORD);
  assert.equal((await call("POST", "/api/auth/signup", {}, cookie)).status, 404);
  assert.equal((await call("PUT", "/api/profile/update", {}, cookie)).status, 404);
  assert.equal((await call("GET", "/api/tarot/history", undefined, cookie)).status, 404);
  assert.equal((await call("GET", "/api/tarot/latest", undefined, cookie)).status, 404);
});

test("tarot and horoscopes require login, also after logout", async (t) => {
  const { call, login } = await start(t);
  assert.equal((await call("POST", "/api/tarot/draw", { question: "?" })).status, 401);
  assert.equal((await call("GET", "/api/horoscope/Leo")).status, 401);

  const { cookie } = await login("master", env.OWNER_PASSWORD);
  assert.equal((await call("GET", "/api/horoscope/Leo", undefined, cookie)).status, 200);
  await call("POST", "/api/auth/logout", {}, cookie);
  assert.equal((await call("GET", "/api/horoscope/Leo", undefined, cookie)).status, 401);
});

test("the demo login has a daily limit that parallel requests cannot pass", async (t) => {
  const { call, login } = await start(t);
  const demo = await login("demo", env.DEMO_PASSWORD);
  const draw = (cookie) => call("POST", "/api/tarot/draw", { question: "Why?" }, cookie);

  const statuses = (await Promise.all([1, 2, 3, 4, 5].map(() => draw(demo.cookie)))).map((r) => r.status);
  assert.deepEqual(statuses.sort(), [200, 200, 429, 429, 429]);

  // Logging in again does not reset the limit.
  assert.equal((await draw((await login("demo", env.DEMO_PASSWORD)).cookie)).status, 429);

  const master = await login("master", env.OWNER_PASSWORD);
  for (let i = 0; i < 4; i++) assert.equal((await draw(master.cookie)).status, 200);
});

test("bad questions are rejected", async (t) => {
  const { call, login } = await start(t);
  const { cookie } = await login("master", env.OWNER_PASSWORD);
  for (const body of [undefined, {}, { question: " " }, { question: 5 }, { question: "a".repeat(301) }]) {
    assert.equal((await call("POST", "/api/tarot/draw", body, cookie)).status, 400);
  }
});

test("each sign costs one AI call a day", async (t) => {
  let calls = 0;
  const ai = { generateCosmicFortune: async () => `fortune ${++calls}` };
  const { call, login } = await start(t, {}, ai);
  const { cookie } = await login("demo", env.DEMO_PASSWORD);
  await Promise.all([1, 2, 3].map(() => call("GET", "/api/horoscope/Leo", undefined, cookie)));
  assert.equal(calls, 1);
  assert.equal((await call("GET", "/api/horoscope/Dog", undefined, cookie)).status, 404);
});

test("repeated wrong passwords are blocked", async (t) => {
  const { login } = await start(t);
  for (let i = 0; i < 10; i++) assert.equal((await login("master", "wrong")).res.status, 401);
  assert.equal((await login("master", "wrong")).res.status, 429);
});

test("the total limit covers all visitors and resets the next day", () => {
  let day = "2026-01-01";
  const limit = createDailyLimit(5, 2, () => day);
  assert.equal(limit.tryUse("a"), true);
  assert.equal(limit.tryUse("b"), true);
  assert.equal(limit.tryUse("c"), false);
  day = "2026-01-02";
  assert.equal(limit.tryUse("c"), true);
});

test("unsafe settings stop the server from starting", () => {
  assert.throws(() => loadConfig({ ...env, OWNER_PASSWORD: "" }));
  assert.throws(() => loadConfig({ ...env, DEMO_DAILY_LIMIT: "many" }));
  assert.throws(() => loadConfig({ ...env, NODE_ENV: "production", OWNER_PASSWORD: "password123" }));
  assert.throws(() => loadConfig({ ...env, NODE_ENV: "production", SESSION_SECRET: "" }));
  assert.equal(loadConfig({ ...env, DEMO_PASSWORD: "" }).users.length, 1);
});

test("the deck has 78 different cards, each with an image and a meaning", async (t) => {
  assert.equal(tarotCards.length, 78);
  assert.equal(new Set(tarotCards.map((card) => card.name)).size, 78);
  assert.equal(new Set(tarotCards.map((card) => card.imageUrl)).size, 78);

  const { call } = await start(t);
  for (const card of tarotCards) {
    assert.ok(card.baseMeaning, card.name);
    const res = await call("GET", card.imageUrl);
    assert.match(res.headers.get("content-type"), /^image\//, card.name);
    await res.arrayBuffer();
  }
});

test("metrics count events without personal data and are not on the public site", async (t) => {
  const metrics = createMetrics();
  const ai = {
    interpretTarotCard: async () => "answer",
    generateCosmicFortune: async () => {
      throw new Error("down");
    },
  };
  const { call, login } = await start(t, {}, ai, metrics);
  await login("secret-name", "wrong");
  const { cookie } = await login("demo", env.DEMO_PASSWORD);
  const draw = () => call("POST", "/api/tarot/draw", { question: "secret-question" }, cookie);
  for (let i = 0; i < 3; i++) await draw();
  assert.equal((await call("GET", "/api/horoscope/Leo", undefined, cookie)).status, 502);
  await call("GET", "/secret-path");

  const text = metrics.text();
  for (const line of [
    'portal_logins_total{result="failed"} 1',
    'portal_logins_total{result="demo"} 1',
    'portal_tarot_draws_total{result="demo"} 2',
    'portal_tarot_draws_total{result="limit_reached"} 1',
    'portal_ai_calls_total{kind="tarot",result="ok"} 2',
    'portal_ai_calls_total{kind="horoscope",result="error"} 1',
    'portal_http_requests_total{route="tarot",status="429"} 1',
    "portal_demo_draws_today 2",
    "portal_demo_draws_limit 50",
  ]) {
    assert.ok(text.includes(`${line}\n`), line);
  }
  assert.doesNotMatch(text, /secret|127\.0\.0\.1/);

  const publicAnswer = await (await call("GET", "/metrics")).text();
  assert.doesNotMatch(publicAnswer, /portal_logins_total/);

  const server = createMetricsServer(metrics).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.match(await (await fetch(`${base}/metrics`)).text(), /portal_logins_total/);
  assert.equal((await fetch(`${base}/`)).status, 404);
});

test("IP addresses are cleared at midnight without any visits", (t) => {
  t.mock.timers.enable({ apis: ["setInterval"] });
  let day = "2026-01-01";
  const limit = createDailyLimit(1, 5, () => day);
  limit.tryUse("203.0.113.5");
  assert.equal(limit.isReached("203.0.113.5"), true);

  day = "2026-01-02";
  t.mock.timers.tick(60_000);
  // Back on the first day, only the timer can have removed the visitor.
  day = "2026-01-01";
  assert.equal(limit.isReached("203.0.113.5"), false);
});

test("each IP address has its own number of cards with the shared demo login", async (t) => {
  const app = createApp(loadConfig({ ...env, TRUST_PROXY: "1" }));
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const post = (path, body, headers) =>
    fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });

  const res = await post("/auth/login", { username: "demo", password: env.DEMO_PASSWORD });
  const Cookie = res.headers.get("set-cookie").split(";")[0];
  const draw = async (ip) =>
    (await post("/tarot/draw", { question: "Why?" }, { Cookie, "X-Forwarded-For": ip })).status;

  for (const ip of ["203.0.113.1", "203.0.113.2"]) {
    assert.deepEqual([await draw(ip), await draw(ip), await draw(ip)], [200, 200, 429]);
  }
  // A visitor cannot get more cards by sending a made-up address.
  assert.equal(await draw("9.9.9.9, 203.0.113.1"), 429);
});

test("the standard limits are 5 cards per visitor and 50 in total", () => {
  const config = loadConfig({ ...env, DEMO_DAILY_LIMIT: "" });
  assert.equal(config.demoDailyLimit, 5);
  assert.equal(config.demoDailyTotal, 50);
});
