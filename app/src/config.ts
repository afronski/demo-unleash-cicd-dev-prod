export type Environment = "development" | "production";

export interface Config {
  port: number;
  environment: Environment;
  appName: string;
  unleash: {
    apiUrl: string;
    apiToken: string;
    frontendApiUrl: string;
    frontendToken: string;
  };
}

export function loadConfig(): Config {
  const environment: Environment =
    process.env.NODE_ENV === "production" ? "production" : "development";

  return {
    port: Number(process.env.PORT ?? 8080),
    environment,
    appName: process.env.APP_NAME ?? "demo-cicd",
    unleash: {
      apiUrl: process.env.UNLEASH_API_URL ?? "",
      apiToken: process.env.UNLEASH_API_TOKEN ?? "",
      frontendApiUrl: process.env.UNLEASH_FRONTEND_API_URL ?? "",
      frontendToken: process.env.UNLEASH_FRONTEND_TOKEN ?? "",
    },
  };
}
