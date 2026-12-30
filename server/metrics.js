import { createServer } from "node:http";

const BUCKETS = [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 20];

const labelText = (labels) => {
  const pairs = Object.entries(labels).map(([key, value]) => `${key}="${value}"`);
  return pairs.length ? `{${pairs.join(",")}}` : "";
};

// Label values must come from fixed lists, never from a visitor's input.
function createCounter(name, help, startAtZero = []) {
  const values = new Map(startAtZero.map((labels) => [labelText(labels), 0]));
  return {
    inc(labels) {
      const key = labelText(labels);
      values.set(key, (values.get(key) ?? 0) + 1);
    },
    lines: () => [
      `# HELP ${name} ${help}`,
      `# TYPE ${name} counter`,
      ...[...values].map(([key, value]) => `${name}${key} ${value}`),
    ],
  };
}

function createHistogram(name, help) {
  const series = new Map();
  return {
    observe(labels, seconds) {
      const key = labelText(labels);
      if (!series.has(key)) {
        series.set(key, { labels, counts: BUCKETS.map(() => 0), sum: 0, count: 0 });
      }
      const entry = series.get(key);
      BUCKETS.forEach((limit, i) => {
        if (seconds <= limit) entry.counts[i] += 1;
      });
      entry.sum += seconds;
      entry.count += 1;
    },
    lines: () => [
      `# HELP ${name} ${help}`,
      `# TYPE ${name} histogram`,
      ...[...series].flatMap(([key, { labels, counts, sum, count }]) => [
        ...BUCKETS.map((le, i) => `${name}_bucket${labelText({ ...labels, le })} ${counts[i]}`),
        `${name}_bucket${labelText({ ...labels, le: "+Inf" })} ${count}`,
        `${name}_sum${key} ${sum}`,
        `${name}_count${key} ${count}`,
      ]),
    ],
  };
}

const gauge = (name, help, value) => [`# HELP ${name} ${help}`, `# TYPE ${name} gauge`, `${name} ${value}`];

function routeOf(path) {
  if (path === "/api/auth/login" || path === "/api/auth/demo") return "login";
  if (path === "/api/tarot/draw") return "tarot";
  if (path.startsWith("/api/horoscope/")) return "horoscope";
  if (path.startsWith("/api/")) return "other_api";
  return "pages";
}

// Counts only: no questions, usernames, IP addresses or paths typed by visitors.
export function createMetrics() {
  const requests = createCounter("portal_http_requests_total", "Answered requests.", [
    { route: "tarot", status: "500" },
  ]);
  const duration = createHistogram("portal_http_request_duration_seconds", "Time to answer a request.");
  const logins = createCounter("portal_logins_total", "Login attempts.", [
    { result: "demo" }, { result: "master" }, { result: "failed" }, { result: "blocked" },
  ]);
  const draws = createCounter("portal_tarot_draws_total", "Tarot card draws.", [
    { result: "demo" }, { result: "master" }, { result: "limit_reached" },
  ]);
  const aiKinds = ["tarot", "horoscope"];
  const aiCalls = createCounter(
    "portal_ai_calls_total",
    "Calls to the AI service.",
    aiKinds.flatMap((kind) => ["ok", "error"].map((result) => ({ kind, result }))),
  );

  let readDemoUsage = () => ({ used: 0, total: 0 });

  function middleware(req, res, next) {
    const start = performance.now();
    const route = routeOf(req.path);

    res.on("finish", () => {
      const status = res.statusCode;
      requests.inc({ route, status });
      duration.observe({ route }, (performance.now() - start) / 1000);

      if (route === "login") {
        if (status === 200) logins.inc({ result: req.session.user.role });
        else if (status === 401) logins.inc({ result: "failed" });
        else if (status === 429) logins.inc({ result: "blocked" });
      }
      if (route === "tarot") {
        if (status === 200) draws.inc({ result: req.session.user.role });
        else if (status === 429 && req.session?.user) draws.inc({ result: "limit_reached" });
      }
    });
    next();
  }

  const counted = (kind, call) => async (...args) => {
    try {
      const answer = await call(...args);
      aiCalls.inc({ kind, result: "ok" });
      return answer;
    } catch (error) {
      aiCalls.inc({ kind, result: "error" });
      throw error;
    }
  };

  function text() {
    const demo = readDemoUsage();
    return [
      ...requests.lines(),
      ...duration.lines(),
      ...logins.lines(),
      ...draws.lines(),
      ...aiCalls.lines(),
      ...gauge("portal_demo_draws_today", "Cards drawn with the demo login today.", demo.used),
      ...gauge("portal_demo_draws_limit", "Cards allowed a day for all demo visitors.", demo.total),
      ...gauge("process_resident_memory_bytes", "Memory used.", process.memoryUsage.rss()),
      ...gauge(
        "process_start_time_seconds",
        "Start time since 1970.",
        Math.round(Date.now() / 1000 - process.uptime()),
      ),
      "",
    ].join("\n");
  }

  return {
    middleware,
    text,
    watchDemoUsage: (read) => (readDemoUsage = read),
    wrapAi: (ai) => ({
      interpretTarotCard: counted("tarot", ai.interpretTarotCard),
      generateCosmicFortune: counted("horoscope", ai.generateCosmicFortune),
    }),
  };
}

// A separate port, so the numbers can never be reached through the public site.
export function createMetricsServer(metrics) {
  return createServer((req, res) => {
    if (req.method !== "GET" || req.url !== "/metrics") return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": "text/plain; version=0.0.4" }).end(metrics.text());
  });
}
