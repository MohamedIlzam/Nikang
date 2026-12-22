import { beforeEach, describe, expect, it } from "vitest";
import { DEMO_USERS, GUEST_PARTICIPANT_ID } from "@/data/mockData";
import {
  MOCK_STORE_KEY,
  clearPersistenceError,
  getLastPersistenceError,
  loadMockStore,
  persistMockStore,
  resetMockStore,
  setMockFailureMode,
} from "@/mocks/mockStore";
import { bookmarkService } from "@/services/bookmarkService";
import { listingService } from "@/services/listingService";
import {
  isConversationUnreadFor,
  messagingService,
} from "@/services/messagingService";
import { requestService } from "@/services/requestService";

describe("mock store persistence and async services", () => {
  beforeEach(() => {
    resetMockStore();
  });

  it("creates listings and enforces status transitions", async () => {
    const created = await listingService.create(
      {
        title: "USB Keyboard",
        description: "Fully working wired USB keyboard in clean condition.",
        category: "computers",
        condition: "GOOD",
        town: "Kandy",
        isUrgent: false,
        deadlineAt: null,
        pickupNotes: "Evening pickup",
        handoverSpot: "Kandy clock tower",
        images: [{ url: "/images/item_monitor.jpg", alt: "Keyboard" }],
      },
      DEMO_USERS[0]
    );

    const fetched = await listingService.getById(created.id);
    expect(fetched?.title).toBe("USB Keyboard");
    expect(fetched?.status).toBe("AVAILABLE");

    const reserved = await listingService.updateStatus(created.id, "RESERVED");
    expect(reserved.status).toBe("RESERVED");

    const collected = await listingService.updateStatus(created.id, "COLLECTED");
    expect(collected.status).toBe("COLLECTED");

    await expect(
      listingService.updateStatus(created.id, "AVAILABLE")
    ).rejects.toThrow(/Invalid listing transition/i);
  });

  it("toggles bookmarks cleanly", async () => {
    const initial = await bookmarkService.list();
    expect(initial).toContain("urgent-table-fan");

    const afterRemove = await bookmarkService.toggle("urgent-table-fan");
    expect(afterRemove).not.toContain("urgent-table-fan");

    const afterAdd = await bookmarkService.toggle("urgent-table-fan");
    expect(afterAdd).toContain("urgent-table-fan");
  });

  it("prevents duplicate requests and blocks requests on reserved listings", async () => {
    const first = await requestService.submitItemRequest(
      "item-casio-calculator",
      "I can pick up today.",
      DEMO_USERS[0]
    );
    const second = await requestService.submitItemRequest(
      "item-casio-calculator",
      "Duplicate attempt",
      DEMO_USERS[0]
    );
    expect(second.submission.id).toBe(first.submission.id);
    expect(second.message).toBeNull();

    await listingService.updateStatus("item-dell-monitor", "RESERVED");
    await expect(
      requestService.submitItemRequest(
        "item-dell-monitor",
        "Is this still free?",
        DEMO_USERS[0]
      )
    ).rejects.toThrow(/no longer available/i);
  });

  it("tracks message read state per participant and propagates simulated failures", async () => {
    const initial = await messagingService.listConversations();
    const msg1 = initial.messages.find((m) => m.id === "msg-1");
    expect(msg1).toBeDefined();
    expect(isConversationUnreadFor(msg1!, GUEST_PARTICIPANT_ID)).toBe(true);
    expect(isConversationUnreadFor(msg1!, DEMO_USERS[0].id)).toBe(true);

    await messagingService.markRead("msg-1", DEMO_USERS[0]);
    const updated = await messagingService.listConversations();
    const afterMsg1 = updated.messages.find((m) => m.id === "msg-1")!;
    expect(isConversationUnreadFor(afterMsg1, DEMO_USERS[0].id)).toBe(false);
    expect(isConversationUnreadFor(afterMsg1, GUEST_PARTICIPANT_ID)).toBe(true);

    setMockFailureMode(new Error("Simulated outage"));
    await expect(listingService.list()).rejects.toThrow(/Simulated outage/);
    setMockFailureMode(null);
  });

  it("preserves existing persisted localStorage data on QuotaExceededError", () => {
    const storageMap = new Map<string, string>();
    let throwQuota = false;

    const fakeLocalStorage = {
      getItem: (key: string) => storageMap.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (throwQuota) {
          const quotaErr = new Error("Storage quota exceeded");
          quotaErr.name = "QuotaExceededError";
          throw quotaErr;
        }
        storageMap.set(key, value);
      },
      removeItem: (key: string) => {
        storageMap.delete(key);
      },
    };

    const originalWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {
      localStorage: fakeLocalStorage,
    };

    try {
      clearPersistenceError();
      const seed = loadMockStore();
      persistMockStore(seed);
      const savedBefore = storageMap.get(MOCK_STORE_KEY);
      expect(savedBefore).toBeDefined();
      expect(getLastPersistenceError()).toBeNull();

      throwQuota = true;
      const modified = {
        ...seed,
        savedIds: [...seed.savedIds, "extra-in-memory-id"],
      };
      persistMockStore(modified);

      // Existing persisted snapshot must remain untouched and valid JSON.
      expect(storageMap.get(MOCK_STORE_KEY)).toBe(savedBefore);
      expect(() => JSON.parse(storageMap.get(MOCK_STORE_KEY)!)).not.toThrow();
      expect(getLastPersistenceError()).toBe("QUOTA_EXCEEDED");
    } finally {
      (globalThis as { window?: unknown }).window = originalWindow;
      resetMockStore();
    }
  });
});
