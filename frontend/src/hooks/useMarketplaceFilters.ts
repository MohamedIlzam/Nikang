"use client";

import { useCallback, useMemo, useState } from "react";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { useSearchUi } from "@/context/SearchUiContext";
import {
  filterBrowseListings,
  filterUrgentListings,
  filterWantedRequests,
} from "@/lib/domain/marketplaceFilter";
import type { CategoryId, SortOption } from "@/types/marketplace";

export function useMarketplaceFilters() {
  const { items, wantedRequests } = useMarketplaceData();
  const {
    selectedCity,
    selectedRadius,
    setSelectedCity,
    setSelectedRadius,
    searchQuery,
    setSearchQuery,
  } = useSearchUi();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [urgentOnly, setUrgentOnly] = useState<boolean>(false);

  const normalizedQuery = searchQuery.trim();

  const handleSearchSubmit = useCallback(() => {
    const target = document.getElementById("all-items");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedCity("All");
    setSelectedRadius("all");
    setUrgentOnly(false);
    setSortBy("newest");
  }, [setSearchQuery, setSelectedCity, setSelectedRadius]);

  const urgentItems = useMemo(
    () =>
      filterUrgentListings(items, {
        query: normalizedQuery,
        selectedCity,
        selectedRadius,
        selectedCategory,
      }),
    [items, normalizedQuery, selectedCity, selectedRadius, selectedCategory]
  );

  const filteredItems = useMemo(
    () =>
      filterBrowseListings(items, {
        query: normalizedQuery,
        selectedCity,
        selectedRadius,
        selectedCategory,
        sortBy,
        urgentOnly,
      }),
    [
      items,
      normalizedQuery,
      selectedCity,
      selectedRadius,
      selectedCategory,
      sortBy,
      urgentOnly,
    ]
  );

  const filteredWantedRequests = useMemo(
    () =>
      filterWantedRequests(wantedRequests, {
        query: normalizedQuery,
        selectedCity,
        selectedRadius,
        selectedCategory,
      }),
    [
      wantedRequests,
      normalizedQuery,
      selectedCity,
      selectedRadius,
      selectedCategory,
    ]
  );

  return {
    searchQuery,
    setSearchQuery,
    selectedCity,
    setSelectedCity,
    selectedRadius,
    setSelectedRadius,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    urgentOnly,
    setUrgentOnly,
    urgentItems,
    filteredItems,
    filteredWantedRequests,
    handleSearchSubmit,
    handleResetFilters,
    hasActiveFilter:
      Boolean(normalizedQuery) ||
      selectedCategory !== "all" ||
      selectedCity !== "All" ||
      selectedRadius !== "all" ||
      urgentOnly,
  };
}
