import { formatUrgentDeadline, isDeadlineExpired } from "@/lib/date";
import type {
  ListingCondition,
  ListingStatus,
  MarketplaceItem,
  ReservationStatus,
} from "@/types/marketplace";

export const CONDITION_LABELS: Readonly<Record<ListingCondition, string>> = {
  LIKE_NEW: "Like New",
  GOOD: "Good",
  FAIR: "Fair",
  REPAIRABLE: "Repairable",
};

export const LISTING_STATUS_LABELS: Readonly<Record<ListingStatus, string>> = {
  DRAFT: "Draft",
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  COLLECTED: "Collected",
  EXPIRED: "Expired",
  REMOVED: "Removed",
};

export const RESERVATION_STATUS_LABELS: Readonly<
  Record<ReservationStatus, string>
> = {
  PENDING: "Pending Confirmation",
  CONFIRMED: "Confirmed Pickup",
  COLLECTED: "Collected",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

/**
 * Explicit listing lifecycle transition matrix.
 * Must be mirrored and enforced authoritatively by the future Spring Boot backend.
 */
const ALLOWED_LISTING_TRANSITIONS: Readonly<
  Record<ListingStatus, readonly ListingStatus[]>
> = {
  DRAFT: ["AVAILABLE", "REMOVED"],
  AVAILABLE: ["RESERVED", "EXPIRED", "REMOVED"],
  RESERVED: ["AVAILABLE", "COLLECTED", "EXPIRED", "REMOVED"],
  COLLECTED: ["REMOVED"],
  EXPIRED: ["AVAILABLE", "REMOVED"],
  REMOVED: [],
};

/**
 * Explicit reservation lifecycle transition matrix.
 */
const ALLOWED_RESERVATION_TRANSITIONS: Readonly<
  Record<ReservationStatus, readonly ReservationStatus[]>
> = {
  PENDING: ["CONFIRMED", "CANCELLED", "EXPIRED"],
  CONFIRMED: ["COLLECTED", "CANCELLED", "EXPIRED"],
  COLLECTED: [],
  CANCELLED: [],
  EXPIRED: [],
};

export function canTransitionListingStatus(
  from: ListingStatus,
  to: ListingStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_LISTING_TRANSITIONS[from].includes(to);
}

export function transitionListingStatus(
  from: ListingStatus,
  to: ListingStatus
): ListingStatus {
  if (!canTransitionListingStatus(from, to)) {
    throw new Error(`Invalid listing transition from ${from} to ${to}`);
  }
  return to;
}

export function canTransitionReservationStatus(
  from: ReservationStatus,
  to: ReservationStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_RESERVATION_TRANSITIONS[from].includes(to);
}

export function transitionReservationStatus(
  from: ReservationStatus,
  to: ReservationStatus
): ReservationStatus {
  if (!canTransitionReservationStatus(from, to)) {
    throw new Error(`Invalid reservation transition from ${from} to ${to}`);
  }
  return to;
}

/**
 * Returns the effective status of a listing taking urgency deadline expiry into account.
 */
export function getEffectiveListingStatus(
  item: Pick<MarketplaceItem, "status" | "deadlineAt">,
  nowMs: number = Date.now()
): ListingStatus {
  if (
    item.status === "AVAILABLE" &&
    item.deadlineAt &&
    isDeadlineExpired(item.deadlineAt, nowMs)
  ) {
    return "EXPIRED";
  }
  return item.status;
}

/**
 * Determines whether a user can submit a new request for a listing.
 */
export function canRequestListing(
  item: Pick<MarketplaceItem, "status" | "deadlineAt" | "isMine">,
  nowMs: number = Date.now()
): boolean {
  if (item.isMine) return false;
  return getEffectiveListingStatus(item, nowMs) === "AVAILABLE";
}

/**
 * Resolves the primary display image URL from a listing's sorted image array.
 */
export function getPrimaryImageUrl(
  item: Pick<MarketplaceItem, "images">
): string {
  if (!item.images.length) {
    return "/images/item_table_fan.jpg";
  }
  const sorted = [...item.images].sort((a, b) => a.sortOrder - b.sortOrder);
  return sorted[0].url;
}

export interface ListingBadgeInfo {
  readonly label: string;
  readonly tone: "urgent" | "repairable" | "available" | "muted";
  readonly icon: string;
}

/**
 * Computes consistent UI badge presentation from independent status, condition, and urgency fields.
 */
export function getListingBadgeInfo(
  item: Pick<MarketplaceItem, "status" | "condition" | "isUrgent" | "deadlineAt">,
  nowMs: number = Date.now()
): ListingBadgeInfo {
  const effectiveStatus = getEffectiveListingStatus(item, nowMs);

  if (effectiveStatus === "RESERVED") {
    return { label: "Reserved", tone: "muted", icon: "event_busy" };
  }
  if (effectiveStatus === "COLLECTED") {
    return { label: "Collected", tone: "muted", icon: "task_alt" };
  }
  if (effectiveStatus === "EXPIRED") {
    return { label: "Expired", tone: "muted", icon: "schedule" };
  }
  if (effectiveStatus === "REMOVED") {
    return { label: "Unavailable", tone: "muted", icon: "block" };
  }
  if (effectiveStatus === "DRAFT") {
    return { label: "Draft", tone: "muted", icon: "edit_note" };
  }
  if (item.isUrgent) {
    return {
      label: formatUrgentDeadline(item.deadlineAt, nowMs) ?? "Collect Soon",
      tone: "urgent",
      icon: "timer",
    };
  }
  if (item.condition === "REPAIRABLE") {
    return { label: "Repairable", tone: "repairable", icon: "build" };
  }
  return { label: "Free · Available", tone: "available", icon: "verified" };
}
