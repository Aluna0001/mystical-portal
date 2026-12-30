import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const envFile = fileURLToPath(new URL(".env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const config = loadConfig();

createApp(config).listen(config.port, config.host, (error) => {
  if (error) throw error;
  console.log(`Server running on http://${config.host}:${config.port}`);
});
