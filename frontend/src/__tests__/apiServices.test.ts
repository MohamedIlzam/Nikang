import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "@/lib/api/httpClient";
import { listingService } from "@/services/listingService";
import { requestService } from "@/services/requestService";
import { wantedService } from "@/services/wantedService";

describe("API mode service adapters & CSRF client", () => {
  const originalDataMode = process.env.NEXT_PUBLIC_DATA_MODE;
  const originalApiBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  const originalDocument = globalThis.document;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_DATA_MODE = "api";
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:8080/api/v1";
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_DATA_MODE = originalDataMode;
    process.env.NEXT_PUBLIC_API_BASE_URL = originalApiBase;
    if (originalDocument === undefined) {
      delete (globalThis as { document?: Document }).document;
    } else {
      Object.defineProperty(globalThis, "document", {
        value: originalDocument,
        configurable: true,
      });
    }
    vi.restoreAllMocks();
  });

  it("attaches X-XSRF-TOKEN header on mutating requests when cookie exists", async () => {
    Object.defineProperty(globalThis, "document", {
      value: { cookie: "OTHER=1; XSRF-TOKEN=abc-csrf-123" },
      configurable: true,
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/bookmarks/item-1/toggle", { method: "POST" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe("include");
    expect((init.headers as Record<string, string>)["X-XSRF-TOKEN"]).toBe(
      "abc-csrf-123"
    );
  });

  it("unwraps PageResponse and normalizes redacted privateHandover for listings", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        items: [
          {
            id: "uuid-1",
            title: "Table Fan",
            summary: "Good condition",
            description: "Working table fan in Kandy.",
            category: "electronics",
            condition: "GOOD",
            status: "AVAILABLE",
            isUrgent: false,
            deadlineAt: null,
            images: [],
            location: { town: "Kandy", district: "Kandy", distanceKm: 1.2 },
            giver: {
              id: "g-1",
              displayName: "Nimal",
              role: "Community member",
              isVerified: false,
            },
            createdAt: "2026-12-24T00:00:00Z",
            updatedAt: "2026-12-24T00:00:00Z",
            isMine: false,
          },
        ],
        page: 0,
        size: 20,
        totalItems: 1,
        totalPages: 1,
        hasNext: false,
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const items = await listingService.list();
    expect(items).toHaveLength(1);
    expect(items[0].privateHandover).toEqual({
      pickupNotes: "",
      handoverSpot: "",
    });
  });

  it("unwraps PageResponse for wanted requests", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          items: [
            {
              id: "w-1",
              title: "Desk Chair",
              category: "furniture",
              description: "Need a chair for study.",
              town: "Colombo",
              district: "Colombo",
              radiusKm: 15,
              requester: {
                id: "u-1",
                displayName: "Amaya",
                role: "Student",
                isVerified: false,
              },
              status: "OPEN",
              neededByAt: null,
              neededByLabel: "Flexible timing",
              createdAt: "2026-12-24T00:00:00Z",
              isMine: false,
            },
          ],
          page: 0,
          size: 20,
          totalItems: 1,
          totalPages: 1,
          hasNext: false,
        }),
      })
    );

    const wanted = await wantedService.list();
    expect(wanted).toHaveLength(1);
    expect(wanted[0].title).toBe("Desk Chair");
  });

  it("surfaces real ApiError instead of falling back to mock data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({
          code: "INTERNAL_ERROR",
          message: "Database unavailable.",
        }),
      })
    );

    await expect(listingService.list()).rejects.toThrow(ApiError);
    await expect(listingService.list()).rejects.toMatchObject({
      status: 500,
      code: "INTERNAL_ERROR",
    });
  });

  it("adapts ItemRequestResponse and opens conversation in API mode", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          id: "req-1",
          itemId: "uuid-1",
          requesterId: "u-2",
          note: "Can collect tomorrow",
          status: "PENDING",
          createdAt: "2026-12-24T00:00:00Z",
          updatedAt: "2026-12-24T00:00:00Z",
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          id: "conv-1",
          listingId: "uuid-1",
          wantedRequestId: null,
          counterpartName: "Nimal",
          itemTitle: "Table Fan",
          town: "Kandy",
          lastMessage: "Can collect tomorrow",
          lastMessageAt: "2026-12-24T00:00:00Z",
          participantIds: ["u-1", "u-2"],
          unreadByParticipantIds: ["u-1"],
          type: "request",
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    const result = await requestService.submitItemRequest(
      "uuid-1",
      "Can collect tomorrow",
      null
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.submission.id).toBe("req-1");
    expect(result.message?.id).toBe("conv-1");
    expect(result.bubble).toBeNull();
  });

  it("forwards server-side filter, radius, sort, and pagination params in listingService.search", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        items: [],
        page: 1,
        size: 20,
        totalItems: 25,
        totalPages: 2,
        hasNext: false,
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const page = await listingService.search({
      q: "book",
      category: "books",
      town: "Kandy",
      radiusKm: 15,
      urgentOnly: true,
      sort: "nearest",
      page: 1,
      size: 20,
    });

    expect(page.totalItems).toBe(25);
    const [calledUrl] = fetchMock.mock.calls[0] as [string];
    expect(calledUrl).toContain("q=book");
    expect(calledUrl).toContain("category=books");
    expect(calledUrl).toContain("town=Kandy");
    expect(calledUrl).toContain("radiusKm=15");
    expect(calledUrl).toContain("urgentOnly=true");
    expect(calledUrl).toContain("sort=nearest");
    expect(calledUrl).toContain("page=1");
  });
});
