/**
 * Centralized frontend runtime configuration.
 * Reads only NEXT_PUBLIC_* environment variables safe to expose to the browser.
 * Never store client secrets, private API keys, or production tokens here.
 */

export type AppEnvironment = "development" | "staging" | "production";
export type DataMode = "mock" | "api";

export interface RuntimeConfig {
  readonly appEnv: AppEnvironment;
  readonly dataMode: DataMode;
  readonly apiBaseUrl: string;
  readonly demoAuthFlag: boolean;
  readonly requestTimeoutMs: number;
}

function parseAppEnv(raw: string | undefined): AppEnvironment {
  if (raw === "production" || raw === "staging") {
    return raw;
  }
  return "development";
}

function parseDataMode(raw: string | undefined): DataMode {
  return raw === "api" ? "api" : "mock";
}

function normalizeBaseUrl(raw: string | undefined): string {
  const fallback = "http://localhost:8080/api/v1";
  const value = (raw ?? fallback).trim();
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

export function getRuntimeConfig(): RuntimeConfig {
  const nodeEnv = process.env.NODE_ENV;
  const appEnv = parseAppEnv(process.env.NEXT_PUBLIC_APP_ENV ?? (nodeEnv === "production" ? "production" : "development"));
  const dataMode = parseDataMode(process.env.NEXT_PUBLIC_DATA_MODE);
  const apiBaseUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
  const demoAuthRaw = process.env.NEXT_PUBLIC_DEMO_AUTH_ENABLED;
  const demoAuthFlag = demoAuthRaw === undefined ? appEnv !== "production" : demoAuthRaw === "true";

  return {
    appEnv,
    dataMode,
    apiBaseUrl,
    demoAuthFlag,
    requestTimeoutMs: 12_000,
  };
}

export const APP_CONFIG: RuntimeConfig = getRuntimeConfig();

/**
 * Derives the backend origin (e.g. `http://localhost:8080`) from `apiBaseUrl`
 * for OAuth2 / OIDC navigation endpoints outside `/api/v1`.
 */
export function getBackendOrigin(config: RuntimeConfig = getRuntimeConfig()): string {
  return config.apiBaseUrl.replace(/\/api\/v\d+\/?$/, "");
}

/**
 * Security guard: demo identity switching must NEVER be allowed in production
 * or when connected to the real backend API (`dataMode === "api"`).
 */
export function isDemoAuthAllowed(config: RuntimeConfig = getRuntimeConfig()): boolean {
  return (
    config.dataMode !== "api" &&
    config.appEnv !== "production" &&
    config.demoAuthFlag
  );
}
