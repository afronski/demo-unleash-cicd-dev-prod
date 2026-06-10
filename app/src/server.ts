import { fileURLToPath } from "node:url";
import path from "node:path";
import express from "express";
import { pino } from "pino";
import { pinoHttp } from "pino-http";
import { initialize } from "unleash-client";
import { loadConfig } from "./config.js";
import { createMetadataHandler, type FlagSource } from "./metadata.js";

const config = loadConfig();
const logger = pino({ level: config.environment === "production" ? "info" : "debug" });

// Unleash is optional: when no API URL is configured, flags fall back to "off".
let unleash: FlagSource = { isEnabled: () => false };
if (config.unleash.apiUrl) {
  const client = initialize({
    url: config.unleash.apiUrl,
    appName: config.appName,
    environment: config.environment,
    customHeaders: { Authorization: config.unleash.apiToken },
  });
  client.on("synchronized", () => logger.info("unleash synchronized"));
  client.on("error", (err) => logger.warn({ err }, "unleash error"));
  unleash = client;
} else {
  logger.warn("UNLEASH_API_URL not set — feature flags disabled (default off)");
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "..", "public");

const app = express();
app.use(pinoHttp({ logger }));

// Runtime front-end config — token is injected here, never baked into the image.
app.get("/config.js", (_req, res) => {
  const frontend = {
    url: config.unleash.frontendApiUrl,
    clientKey: config.unleash.frontendToken,
    appName: config.appName,
    environment: config.environment,
  };
  res.type("application/javascript");
  res.send(`window.__UNLEASH__ = ${JSON.stringify(frontend)};`);
});

app.get("/metadata", createMetadataHandler({ unleash, logger, config }));

app.use(express.static(publicDir));

app.listen(config.port, () => {
  logger.info({ port: config.port, environment: config.environment }, "server listening");
});
