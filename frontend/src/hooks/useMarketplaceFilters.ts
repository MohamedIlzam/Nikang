"use client";

import { useCallback, useMemo, useState } from "react";
import { BRAND, INITIAL_ITEMS, INITIAL_WANTED_REQUESTS } from "@/data/mockData";
import { useMarketplace } from "@/context/MarketplaceContext";
import type { CategoryId, HubTab, SortOption } from "@/types/marketplace";

export function useMarketplaceFilters() {
  const {
    items,
    wantedRequests,
    selectedCity,
    selectedRadius,
    setSelectedCity,
    setSelectedRadius,
  } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [appliedQuery, setAppliedQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [activeTab, setActiveTab] = useState<HubTab>("available");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [urgentOnly, setUrgentOnly] = useState<boolean>(false);

  const normalizedQuery = (appliedQuery || searchQuery).trim().toLowerCase();

  const handleSearchSubmit = useCallback(() => {
    setAppliedQuery(searchQuery);
  }, [searchQuery]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setAppliedQuery("");
    setSelectedCategory("all");
    setUrgentOnly(false);
    setSortBy("newest");
  }, []);

  const urgentItems = useMemo(() => {
    return items.filter((item) => {
      if (!item.isUrgent) return false;
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (normalizedQuery) {
        const hay =
          `${item.title} ${item.summary} ${item.description} ${item.town} ${item.category}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [items, selectedCategory, normalizedQuery]);

  const filteredItems = useMemo(() => {
    const base = items.filter((item) => {
      if (urgentOnly && !item.isUrgent) return false;
      if (!urgentOnly && item.isUrgent && selectedCategory === "all" && !normalizedQuery) {
        return false;
      }
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (normalizedQuery) {
        const hay =
          `${item.title} ${item.summary} ${item.description} ${item.town} ${item.category}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });

    const sorted = [...base];
    if (sortBy === "nearest") {
      sorted.sort((a, b) => a.distanceKm - b.distanceKm);
    } else if (sortBy === "urgent") {
      sorted.sort((a, b) => {
        if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
        return (a.deadlineHours ?? 9999) - (b.deadlineHours ?? 9999);
      });
    } else {
      sorted.sort((a, b) => a.postedMinutesAgo - b.postedMinutesAgo);
    }
    return sorted;
  }, [items, selectedCategory, normalizedQuery, sortBy, urgentOnly]);

  const filteredWantedRequests = useMemo(() => {
    return wantedRequests.filter((req) => {
      if (selectedCategory !== "all" && req.category !== selectedCategory) {
        return false;
      }
      if (normalizedQuery) {
        const hay =
          `${req.title} ${req.description} ${req.town} ${req.categoryLabel}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [wantedRequests, selectedCategory, normalizedQuery]);

  const totalAvailableCount =
    BRAND.baseAvailableCount + Math.max(0, items.length - INITIAL_ITEMS.length);
  const totalWantedCount =
    BRAND.baseWantedCount +
    Math.max(0, wantedRequests.length - INITIAL_WANTED_REQUESTS.length);

  return {
    searchQuery,
    setSearchQuery,
    selectedCity,
    setSelectedCity,
    selectedRadius,
    setSelectedRadius,
    selectedCategory,
    setSelectedCategory,
    activeTab,
    setActiveTab,
    sortBy,
    setSortBy,
    urgentOnly,
    setUrgentOnly,
    urgentItems,
    filteredItems,
    filteredWantedRequests,
    totalAvailableCount,
    totalWantedCount,
    handleSearchSubmit,
    handleResetFilters,
    hasActiveFilter:
      Boolean(normalizedQuery) || selectedCategory !== "all" || urgentOnly,
  };
}
