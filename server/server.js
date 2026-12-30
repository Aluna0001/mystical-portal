import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { createMetrics, createMetricsServer } from "./metrics.js";

const envFile = fileURLToPath(new URL(".env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const config = loadConfig();
const metrics = createMetrics();

createMetricsServer(metrics).listen(config.metricsPort, config.host);
createApp(config, undefined, metrics).listen(config.port, config.host, (error) => {
  if (error) throw error;
  console.log(`Server running on http://${config.host}:${config.port}`);
});
