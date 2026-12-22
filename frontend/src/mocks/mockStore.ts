import {
  INITIAL_SAVED_IDS,
  createInitialChatThreads,
  createInitialItems,
  createInitialMessages,
  createInitialWantedRequests,
} from "@/data/mockData";
import { ApiError } from "@/lib/api/httpClient";
import type {
  ActivityMessage,
  ChatBubble,
  ItemRequestSubmission,
  MarketplaceItem,
  OfferSubmission,
  Reservation,
  WantedRequest,
} from "@/types/marketplace";

export const MOCK_STORE_KEY = "nikang_mock_store_v1";
export const MOCK_STORE_SCHEMA_VERSION = 1;

export interface MockStoreSnapshot {
  readonly schemaVersion: number;
  readonly items: readonly MarketplaceItem[];
  readonly wantedRequests: readonly WantedRequest[];
  readonly savedIds: readonly string[];
  readonly requestedItems: readonly ItemRequestSubmission[];
  readonly offers: readonly OfferSubmission[];
  readonly reservations: readonly Reservation[];
  readonly messages: readonly ActivityMessage[];
  readonly chatThreads: Readonly<Record<string, readonly ChatBubble[]>>;
}

export type MockPersistenceError = "QUOTA_EXCEEDED" | "STORAGE_UNAVAILABLE" | null;

let inMemoryFallback: MockStoreSnapshot | null = null;
let simulatedFailure: Error | null = null;
let lastPersistenceError: MockPersistenceError = null;

export function getLastPersistenceError(): MockPersistenceError {
  return lastPersistenceError;
}

export function clearPersistenceError(): void {
  lastPersistenceError = null;
}

function isQuotaExceededError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { name?: string; code?: number };
  return (
    err.name === "QuotaExceededError" ||
    err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    err.code === 22 ||
    err.code === 1014
  );
}

function createSeedSnapshot(nowMs: number = Date.now()): MockStoreSnapshot {
  const messages = createInitialMessages(nowMs);
  return {
    schemaVersion: MOCK_STORE_SCHEMA_VERSION,
    items: createInitialItems(nowMs),
    wantedRequests: createInitialWantedRequests(nowMs),
    savedIds: [...INITIAL_SAVED_IDS],
    requestedItems: [],
    offers: [],
    reservations: [],
    messages,
    chatThreads: createInitialChatThreads(messages),
  };
}

function isValidSnapshot(value: unknown): value is MockStoreSnapshot {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<MockStoreSnapshot>;
  return (
    candidate.schemaVersion === MOCK_STORE_SCHEMA_VERSION &&
    Array.isArray(candidate.items) &&
    Array.isArray(candidate.wantedRequests) &&
    Array.isArray(candidate.savedIds) &&
    Array.isArray(candidate.requestedItems) &&
    Array.isArray(candidate.offers) &&
    Array.isArray(candidate.reservations) &&
    Array.isArray(candidate.messages) &&
    typeof candidate.chatThreads === "object" &&
    candidate.chatThreads !== null
  );
}

function hasBrowserStorage(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
  } catch {
    return false;
  }
}

/**
 * Allows automated tests and dev diagnostics to simulate backend/network failures cleanly.
 */
export function setMockFailureMode(error: Error | null): void {
  simulatedFailure = error;
}

export function assertMockHealthy(): void {
  if (simulatedFailure) {
    throw simulatedFailure instanceof ApiError
      ? simulatedFailure
      : new ApiError(simulatedFailure.message, 503, "MOCK_FAILURE");
  }
}

/**
 * Loads the persisted versioned mock store snapshot.
 * Safely migrates or falls back to seed data if storage is unavailable or corrupted.
 */
export function loadMockStore(): MockStoreSnapshot {
  if (hasBrowserStorage()) {
    try {
      const raw = window.localStorage.getItem(MOCK_STORE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValidSnapshot(parsed)) {
          inMemoryFallback = parsed;
          return parsed;
        }
        // Invalid or outdated schema — re-seed cleanly rather than crashing.
        const fresh = createSeedSnapshot();
        persistMockStore(fresh);
        return fresh;
      }
    } catch {
      // Fall through to memory/seed snapshot if storage is disabled or JSON is malformed.
    }
  }

  if (!inMemoryFallback) {
    inMemoryFallback = createSeedSnapshot();
  }
  return inMemoryFallback;
}

export function persistMockStore(snapshot: MockStoreSnapshot): MockStoreSnapshot {
  inMemoryFallback = snapshot;
  if (hasBrowserStorage()) {
    try {
      window.localStorage.setItem(MOCK_STORE_KEY, JSON.stringify(snapshot));
      lastPersistenceError = null;
    } catch (error) {
      // Never delete or overwrite previously valid persisted data on storage quota failure.
      lastPersistenceError = isQuotaExceededError(error)
        ? "QUOTA_EXCEEDED"
        : "STORAGE_UNAVAILABLE";
    }
  }
  return snapshot;
}

export function updateMockStore(
  updater: (current: MockStoreSnapshot) => MockStoreSnapshot
): MockStoreSnapshot {
  assertMockHealthy();
  const current = loadMockStore();
  const next = updater(current);
  return persistMockStore(next);
}

export function resetMockStore(): MockStoreSnapshot {
  simulatedFailure = null;
  lastPersistenceError = null;
  const fresh = createSeedSnapshot();
  inMemoryFallback = fresh;
  if (hasBrowserStorage()) {
    try {
      window.localStorage.removeItem(MOCK_STORE_KEY);
    } catch {
      // Ignore storage removal errors.
    }
  }
  return fresh;
}
