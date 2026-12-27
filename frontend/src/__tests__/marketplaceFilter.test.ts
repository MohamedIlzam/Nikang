import { describe, expect, it } from "vitest";
import {
  createInitialItems,
  createInitialWantedRequests,
} from "@/data/mockData";
import {
  filterBrowseListings,
  filterUrgentListings,
  filterWantedRequests,
  matchesTownAndRadius,
} from "@/lib/domain/marketplaceFilter";

const FIXED_NOW = Date.parse("2026-12-23T06:00:00.000Z");

describe("matchesTownAndRadius", () => {
  it("matches every town when selectedCity is All", () => {
    expect(matchesTownAndRadius("Jaffna", "All", "all")).toBe(true);
    expect(matchesTownAndRadius("Galle", "All", "5")).toBe(true);
  });

  it("matches only the exact town when selectedRadius is all", () => {
    expect(matchesTownAndRadius("Kandy", "Kandy", "all")).toBe(true);
    expect(matchesTownAndRadius("Peradeniya", "Kandy", "all")).toBe(false);
  });

  it("includes nearby towns within radius and excludes distant towns", () => {
    // Peradeniya is ~5 km from Kandy; Jaffna is >250 km away
    expect(matchesTownAndRadius("Peradeniya", "Kandy", "15")).toBe(true);
    expect(matchesTownAndRadius("Wattegama", "Kandy", "15")).toBe(true);
    expect(matchesTownAndRadius("Jaffna", "Kandy", "30")).toBe(false);
    expect(matchesTownAndRadius("Colombo", "Kandy", "30")).toBe(false);
  });
});

describe("filterUrgentListings & filterBrowseListings", () => {
  const items = createInitialItems(FIXED_NOW);

  it("separates available urgent items into urgent list on default browse", () => {
    const urgent = filterUrgentListings(items, {
      query: "",
      selectedCity: "All",
      selectedRadius: "all",
      selectedCategory: "all",
      nowMs: FIXED_NOW,
    });
    const browse = filterBrowseListings(items, {
      query: "",
      selectedCity: "All",
      selectedRadius: "all",
      selectedCategory: "all",
      sortBy: "newest",
      urgentOnly: false,
      nowMs: FIXED_NOW,
    });

    expect(urgent.length).toBeGreaterThan(0);
    expect(urgent.every((i) => i.isUrgent)).toBe(true);
    expect(browse.some((i) => urgent.some((u) => u.id === i.id))).toBe(false);
  });

  it("filters items accurately by selected city, radius, and query", () => {
    const kandyNearby = filterUrgentListings(items, {
      query: "",
      selectedCity: "Kandy",
      selectedRadius: "15",
      selectedCategory: "all",
      nowMs: FIXED_NOW,
    });
    expect(
      kandyNearby.every((i) =>
        ["Kandy", "Peradeniya", "Wattegama"].includes(i.location.town)
      )
    ).toBe(true);

    const colomboMonitors = filterBrowseListings(items, {
      query: "dell",
      selectedCity: "Colombo",
      selectedRadius: "5",
      selectedCategory: "computers",
      sortBy: "newest",
      urgentOnly: false,
      nowMs: FIXED_NOW,
    });
    expect(colomboMonitors).toHaveLength(1);
    expect(colomboMonitors[0].id).toBe("item-dell-monitor");
  });

  it("sorts browse listings by nearest distance when sortBy is nearest", () => {
    const sorted = filterBrowseListings(items, {
      query: "",
      selectedCity: "All",
      selectedRadius: "all",
      selectedCategory: "all",
      sortBy: "nearest",
      urgentOnly: false,
      nowMs: FIXED_NOW,
    });
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1].location.distanceKm ?? Infinity;
      const curr = sorted[i].location.distanceKm ?? Infinity;
      expect(prev).toBeLessThanOrEqual(curr);
    }
  });
});

describe("filterWantedRequests", () => {
  const requests = createInitialWantedRequests(FIXED_NOW);

  it("filters wanted requests by town radius and category", () => {
    const kandyBooks = filterWantedRequests(requests, {
      query: "calculator",
      selectedCity: "Kandy",
      selectedRadius: "15",
      selectedCategory: "books",
    });
    expect(kandyBooks).toHaveLength(1);
    expect(kandyBooks[0].id).toBe("wanted-calculator");

    const jaffnaAny = filterWantedRequests(requests, {
      query: "",
      selectedCity: "Jaffna",
      selectedRadius: "15",
      selectedCategory: "all",
    });
    expect(jaffnaAny).toHaveLength(0);
  });
});
