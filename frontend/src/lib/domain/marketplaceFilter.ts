import { getHoursUntilDeadline } from "@/lib/date";
import {
  CONDITION_LABELS,
  getEffectiveListingStatus,
} from "@/lib/domain/listingTransitions";
import type {
  CategoryId,
  MarketplaceItem,
  RadiusOption,
  SortOption,
  WantedRequest,
} from "@/types/marketplace";

/**
 * Approximate inter-town distances (km) in Sri Lanka used ONLY in mock mode.
 * In production, distance filtering and calculation are executed via PostgreSQL + PostGIS.
 */
const TOWN_COORDINATES: Readonly<Record<string, { readonly lat: number; readonly lng: number }>> = {
  Kandy: { lat: 7.2906, lng: 80.6337 },
  Colombo: { lat: 6.9271, lng: 79.8612 },
  Peradeniya: { lat: 7.2699, lng: 80.5938 },
  Malabe: { lat: 6.9061, lng: 79.9696 },
  Wattegama: { lat: 7.35, lng: 80.6833 },
  Gampaha: { lat: 7.0873, lng: 80.0144 },
  Galle: { lat: 6.0535, lng: 80.221 },
  Jaffna: { lat: 9.6615, lng: 80.0255 },
  Kurunegala: { lat: 7.4863, lng: 80.3623 },
};

function haversineKm(
  a: { readonly lat: number; readonly lng: number },
  b: { readonly lat: number; readonly lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * r * Math.asin(Math.sqrt(h));
}

export function getApproxTownDistanceKm(
  originTown: string,
  targetTown: string
): number | null {
  if (originTown.toLowerCase() === targetTown.toLowerCase()) return 0;
  const origin = TOWN_COORDINATES[originTown];
  const target = TOWN_COORDINATES[targetTown];
  if (!origin || !target) return null;
  return Math.round(haversineKm(origin, target) * 10) / 10;
}

/**
 * Checks whether an item/request town matches the selected town and radius filter.
 * - If selectedCity is "All" (or empty), all towns match regardless of radius.
 * - If selectedCity is specific and selectedRadius is "all", only that town matches.
 * - If selectedCity is specific and selectedRadius is numeric (5/15/30), matches towns within radius.
 */
export function matchesTownAndRadius(
  itemTown: string,
  selectedCity: string,
  selectedRadius: RadiusOption
): boolean {
  const normalizedCity = selectedCity.trim();
  if (!normalizedCity || normalizedCity.toLowerCase() === "all") {
    return true;
  }

  if (itemTown.toLowerCase() === normalizedCity.toLowerCase()) {
    return true;
  }

  if (selectedRadius === "all") {
    return false;
  }

  const maxKm = Number(selectedRadius);
  if (!Number.isFinite(maxKm) || maxKm <= 0) {
    return false;
  }

  const approxDistance = getApproxTownDistanceKm(normalizedCity, itemTown);
  if (approxDistance === null) {
    return false;
  }
  return approxDistance <= maxKm;
}

export interface MarketplaceFilterCriteria {
  readonly query: string;
  readonly selectedCity: string;
  readonly selectedRadius: RadiusOption;
  readonly selectedCategory: CategoryId;
  readonly sortBy: SortOption;
  readonly urgentOnly: boolean;
  readonly nowMs?: number;
}

function itemMatchesQuery(item: MarketplaceItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystack = [
    item.title,
    item.summary,
    item.description,
    item.location.town,
    item.location.district,
    item.category,
    CONDITION_LABELS[item.condition],
    item.giver.displayName,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(normalizedQuery);
}

export function filterUrgentListings(
  items: readonly MarketplaceItem[],
  criteria: Pick<
    MarketplaceFilterCriteria,
    "query" | "selectedCity" | "selectedRadius" | "selectedCategory" | "nowMs"
  >
): readonly MarketplaceItem[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();
  const nowMs = criteria.nowMs ?? Date.now();

  return items
    .filter((item) => {
      if (!item.isUrgent) return false;
      const effectiveStatus = getEffectiveListingStatus(item, nowMs);
      if (effectiveStatus !== "AVAILABLE") return false;
      if (
        criteria.selectedCategory !== "all" &&
        item.category !== criteria.selectedCategory
      ) {
        return false;
      }
      if (
        !matchesTownAndRadius(
          item.location.town,
          criteria.selectedCity,
          criteria.selectedRadius
        )
      ) {
        return false;
      }
      return itemMatchesQuery(item, normalizedQuery);
    })
    .sort((a, b) => {
      const aHours = getHoursUntilDeadline(a.deadlineAt, nowMs) ?? Number.POSITIVE_INFINITY;
      const bHours = getHoursUntilDeadline(b.deadlineAt, nowMs) ?? Number.POSITIVE_INFINITY;
      return aHours - bHours;
    });
}

export function filterBrowseListings(
  items: readonly MarketplaceItem[],
  criteria: MarketplaceFilterCriteria
): readonly MarketplaceItem[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();
  const nowMs = criteria.nowMs ?? Date.now();
  const isDefaultUnfilteredBrowse =
    !criteria.urgentOnly &&
    criteria.selectedCategory === "all" &&
    !normalizedQuery;

  const filtered = items.filter((item) => {
    const effectiveStatus = getEffectiveListingStatus(item, nowMs);
    if (effectiveStatus === "REMOVED" || effectiveStatus === "DRAFT") {
      return false;
    }
    if (criteria.urgentOnly && (!item.isUrgent || effectiveStatus !== "AVAILABLE")) {
      return false;
    }
    if (isDefaultUnfilteredBrowse && item.isUrgent && effectiveStatus === "AVAILABLE") {
      // Urgent available items are showcased in the dedicated Urgent section on default browse.
      return false;
    }
    if (
      criteria.selectedCategory !== "all" &&
      item.category !== criteria.selectedCategory
    ) {
      return false;
    }
    if (
      !matchesTownAndRadius(
        item.location.town,
        criteria.selectedCity,
        criteria.selectedRadius
      )
    ) {
      return false;
    }
    return itemMatchesQuery(item, normalizedQuery);
  });

  const sorted = [...filtered];
  if (criteria.sortBy === "nearest") {
    sorted.sort((a, b) => {
      const aDist =
        criteria.selectedCity !== "All"
          ? getApproxTownDistanceKm(criteria.selectedCity, a.location.town) ??
            a.location.distanceKm ??
            Number.POSITIVE_INFINITY
          : a.location.distanceKm ?? Number.POSITIVE_INFINITY;
      const bDist =
        criteria.selectedCity !== "All"
          ? getApproxTownDistanceKm(criteria.selectedCity, b.location.town) ??
            b.location.distanceKm ??
            Number.POSITIVE_INFINITY
          : b.location.distanceKm ?? Number.POSITIVE_INFINITY;
      return aDist - bDist;
    });
  } else if (criteria.sortBy === "urgent") {
    sorted.sort((a, b) => {
      if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
      const aHours = getHoursUntilDeadline(a.deadlineAt, nowMs) ?? Number.POSITIVE_INFINITY;
      const bHours = getHoursUntilDeadline(b.deadlineAt, nowMs) ?? Number.POSITIVE_INFINITY;
      return aHours - bHours;
    });
  } else {
    sorted.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  return sorted;
}

export function filterWantedRequests(
  requests: readonly WantedRequest[],
  criteria: Pick<
    MarketplaceFilterCriteria,
    "query" | "selectedCity" | "selectedRadius" | "selectedCategory"
  >
): readonly WantedRequest[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  return requests.filter((req) => {
    if (req.status === "REMOVED") return false;
    if (
      criteria.selectedCategory !== "all" &&
      req.category !== criteria.selectedCategory
    ) {
      return false;
    }
    if (
      !matchesTownAndRadius(
        req.town,
        criteria.selectedCity,
        criteria.selectedRadius
      )
    ) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        req.title,
        req.description,
        req.town,
        req.district,
        req.category,
        req.requester.displayName,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });
}
