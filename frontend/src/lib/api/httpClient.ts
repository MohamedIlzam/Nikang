import { getRuntimeConfig } from "@/config/env";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    message: string,
    status = 500,
    code = "API_ERROR",
    details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiRequestOptions {
  readonly method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  readonly body?: unknown;
  readonly headers?: Readonly<Record<string, string>>;
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
}

export interface PageResponse<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly size: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly hasNext: boolean;
}

function readCsrfCookie(): string | null {
  if (typeof document === "undefined" || !document.cookie) {
    return null;
  }
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Centralized HTTP client targeting the Spring Boot REST API (`/api/v1/*`).
 * Uses cookies (`credentials: "include"`) for BFF/session auth and sends the
 * `X-XSRF-TOKEN` double-submit header on mutating requests.
 */
export async function apiRequest<TResponse>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<TResponse> {
  const config = getRuntimeConfig();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${config.apiBaseUrl}${normalizedPath}`;
  const timeoutMs = options.timeoutMs ?? config.requestTimeoutMs;
  const method = options.method ?? "GET";
  const isMutating = method !== "GET";
  const csrfToken = isMutating ? readCsrfCookie() : null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const forwardAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiError("Request was cancelled.", 0, "ABORTED");
    }
    options.signal.addEventListener("abort", forwardAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
        ...(csrfToken ? { "X-XSRF-TOKEN": csrfToken } : {}),
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      let code = `HTTP_${response.status}`;
      let details: unknown;

      try {
        const errorJson = (await response.json()) as {
          message?: string;
          code?: string;
          error?: string;
          details?: unknown;
        };
        message = errorJson.message ?? errorJson.error ?? message;
        code = errorJson.code ?? code;
        details = errorJson.details;
      } catch {
        // Ignore non-JSON error body
      }

      throw new ApiError(message, response.status, code, details);
    }

    if (response.status === 204) {
      return undefined as TResponse;
    }

    return (await response.json()) as TResponse;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError(
        "The request timed out. Please check your connection and try again.",
        408,
        "TIMEOUT"
      );
    }
    throw new ApiError(
      error instanceof Error
        ? error.message
        : "Unable to reach the server. Please try again.",
      0,
      "NETWORK_ERROR"
    );
  } finally {
    clearTimeout(timeoutId);
    options.signal?.removeEventListener("abort", forwardAbort);
  }
}
