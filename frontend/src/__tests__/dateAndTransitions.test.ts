import { describe, expect, it } from "vitest";
import {
  buildDeadlineIsoFromPreset,
  formatRelativeTime,
  formatUrgentDeadline,
  isDeadlineExpired,
} from "@/lib/date";
import {
  canRequestListing,
  canTransitionListingStatus,
  canTransitionReservationStatus,
  getEffectiveListingStatus,
  getListingBadgeInfo,
  transitionListingStatus,
  transitionReservationStatus,
} from "@/lib/domain/listingTransitions";

const FIXED_NOW = Date.parse("2026-12-23T04:00:00.000Z"); // 09:30 IST in Asia/Colombo

describe("Sri Lanka date and deadline helpers", () => {
  it("formats relative timestamps deterministically", () => {
    expect(formatRelativeTime(new Date(FIXED_NOW - 10_000).toISOString(), FIXED_NOW)).toBe("Just now");
    expect(formatRelativeTime(new Date(FIXED_NOW - 18 * 60_000).toISOString(), FIXED_NOW)).toBe("18m ago");
    expect(formatRelativeTime(new Date(FIXED_NOW - 3 * 3_600_000).toISOString(), FIXED_NOW)).toBe("3h ago");
    expect(formatRelativeTime(new Date(FIXED_NOW - 2 * 86_400_000).toISOString(), FIXED_NOW)).toBe("2d ago");
  });

  it("formats urgent deadlines in Asia/Colombo local days", () => {
    const todayIso = buildDeadlineIsoFromPreset("8h", FIXED_NOW);
    const tomorrowIso = buildDeadlineIsoFromPreset("24h", FIXED_NOW);
    const twoDaysIso = buildDeadlineIsoFromPreset("48h", FIXED_NOW);

    expect(formatUrgentDeadline(todayIso, FIXED_NOW)).toBe("Collect Today");
    expect(formatUrgentDeadline(tomorrowIso, FIXED_NOW)).toBe("Collect Tomorrow");
    expect(formatUrgentDeadline(twoDaysIso, FIXED_NOW)).toContain("Collect by");
    expect(isDeadlineExpired(new Date(FIXED_NOW - 60_000).toISOString(), FIXED_NOW)).toBe(true);
    expect(formatUrgentDeadline(new Date(FIXED_NOW - 60_000).toISOString(), FIXED_NOW)).toBe("Deadline passed");
  });
});

describe("listing and reservation state transitions", () => {
  it("enforces allowed listing lifecycle transitions", () => {
    expect(canTransitionListingStatus("AVAILABLE", "RESERVED")).toBe(true);
    expect(canTransitionListingStatus("RESERVED", "COLLECTED")).toBe(true);
    expect(canTransitionListingStatus("COLLECTED", "AVAILABLE")).toBe(false);
    expect(() => transitionListingStatus("REMOVED", "AVAILABLE")).toThrow();
    expect(transitionListingStatus("DRAFT", "AVAILABLE")).toBe("AVAILABLE");
  });

  it("enforces allowed reservation lifecycle transitions", () => {
    expect(canTransitionReservationStatus("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransitionReservationStatus("CONFIRMED", "COLLECTED")).toBe(true);
    expect(canTransitionReservationStatus("CANCELLED", "CONFIRMED")).toBe(false);
    expect(() => transitionReservationStatus("COLLECTED", "CANCELLED")).toThrow();
  });

  it("computes expired effective status and blocks requests on unavailable or own items", () => {
    const expiredDeadline = new Date(FIXED_NOW - 3_600_000).toISOString();
    expect(
      getEffectiveListingStatus({ status: "AVAILABLE", deadlineAt: expiredDeadline }, FIXED_NOW)
    ).toBe("EXPIRED");
    expect(
      canRequestListing({ status: "AVAILABLE", deadlineAt: expiredDeadline }, FIXED_NOW)
    ).toBe(false);
    expect(
      canRequestListing({ status: "RESERVED", deadlineAt: null }, FIXED_NOW)
    ).toBe(false);
    expect(
      canRequestListing({ status: "AVAILABLE", deadlineAt: null, isMine: true }, FIXED_NOW)
    ).toBe(false);
    expect(
      getListingBadgeInfo(
        {
          status: "AVAILABLE",
          condition: "REPAIRABLE",
          isUrgent: false,
          deadlineAt: null,
        },
        FIXED_NOW
      ).label
    ).toBe("Repairable");
  });
});
