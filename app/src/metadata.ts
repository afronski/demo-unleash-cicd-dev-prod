import { createRequire } from "node:module";
import type { RequestHandler } from "express";
import type { Logger } from "pino";
import type { Config } from "./config.js";

const require = createRequire(import.meta.url);
const appPkg = require("../package.json") as { version: string };
const unleashPkg = require("unleash-client/package.json") as { version: string };

const UNLEASH_VERSION_FLAG = "metadata-unleash-version";

/** Minimal flag source — satisfied by the unleash-client `Unleash` instance. */
export interface FlagSource {
  isEnabled(name: string): boolean;
}

interface Deps {
  unleash: FlagSource;
  logger: Logger;
  config: Config;
}

export function createMetadataHandler({ unleash, logger, config }: Deps): RequestHandler {
  return (_req, res) => {
    const payload: Record<string, string> = {
      version: appPkg.version,
      environment: config.environment,
    };

    if (unleash.isEnabled(UNLEASH_VERSION_FLAG)) {
      payload.unleashVersion = unleashPkg.version;
      logger.debug({ flag: UNLEASH_VERSION_FLAG }, "unleash version field enabled");
    }

    res.json(payload);
  };
}
