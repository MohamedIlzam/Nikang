"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getRuntimeConfig } from "@/config/env";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { useSearchUi } from "@/context/SearchUiContext";
import {
  filterBrowseListings,
  filterUrgentListings,
  filterWantedRequests,
} from "@/lib/domain/marketplaceFilter";
import { listingService } from "@/services/listingService";
import type {
  CategoryId,
  MarketplaceItem,
  SortOption,
} from "@/types/marketplace";

const PAGE_SIZE = 20;

export function useMarketplaceFilters() {
  const isApiMode = getRuntimeConfig().dataMode === "api";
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

  // Server-side search/pagination state used strictly in API mode.
  const [apiItems, setApiItems] = useState<readonly MarketplaceItem[]>([]);
  const [apiPage, setApiPage] = useState<number>(0);
  const [apiHasNext, setApiHasNext] = useState<boolean>(false);
  const [apiTotalItems, setApiTotalItems] = useState<number>(0);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const normalizedQuery = searchQuery.trim();
  const radiusNumber =
    selectedRadius === "all" ? null : Number.parseInt(selectedRadius, 10);

  useEffect(() => {
    if (!isApiMode) return;
    let active = true;
    const timer = setTimeout(() => {
      setIsSearching(true);
      listingService
        .search({
          q: normalizedQuery,
          category: selectedCategory,
          town: selectedCity,
          radiusKm: Number.isFinite(radiusNumber) ? radiusNumber : null,
          urgentOnly,
          sort: sortBy,
          page: 0,
          size: PAGE_SIZE,
        })
        .then((page) => {
          if (!active) return;
          setApiItems(page.items);
          setApiPage(page.page);
          setApiHasNext(page.hasNext);
          setApiTotalItems(page.totalItems);
        })
        .catch(() => {
          // Keep previous results on transient search errors; MarketplaceDataContext displays fatal errors.
        })
        .finally(() => {
          if (active) setIsSearching(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    isApiMode,
    normalizedQuery,
    selectedCategory,
    selectedCity,
    radiusNumber,
    urgentOnly,
    sortBy,
    items.length,
  ]);

  const loadMoreItems = useCallback(async () => {
    if (!isApiMode || !apiHasNext || isSearching) return;
    setIsSearching(true);
    try {
      const next = await listingService.search({
        q: normalizedQuery,
        category: selectedCategory,
        town: selectedCity,
        radiusKm: Number.isFinite(radiusNumber) ? radiusNumber : null,
        urgentOnly,
        sort: sortBy,
        page: apiPage + 1,
        size: PAGE_SIZE,
      });
      setApiItems((prev) => {
        const seen = new Set(prev.map((i) => i.id));
        return [...prev, ...next.items.filter((i) => !seen.has(i.id))];
      });
      setApiPage(next.page);
      setApiHasNext(next.hasNext);
      setApiTotalItems(next.totalItems);
    } finally {
      setIsSearching(false);
    }
  }, [
    isApiMode,
    apiHasNext,
    isSearching,
    normalizedQuery,
    selectedCategory,
    selectedCity,
    radiusNumber,
    urgentOnly,
    sortBy,
    apiPage,
  ]);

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

  const mockUrgentItems = useMemo(
    () =>
      filterUrgentListings(items, {
        query: normalizedQuery,
        selectedCity,
        selectedRadius,
        selectedCategory,
      }),
    [items, normalizedQuery, selectedCity, selectedRadius, selectedCategory]
  );

  const mockFilteredItems = useMemo(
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

  const filteredItems = isApiMode ? apiItems : mockFilteredItems;
  const urgentItems = isApiMode
    ? apiItems.filter((item) => item.isUrgent && item.status === "AVAILABLE")
    : mockUrgentItems;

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
    hasMoreItems: isApiMode && apiHasNext,
    totalItemsCount: isApiMode ? apiTotalItems : mockFilteredItems.length,
    isSearching,
    loadMoreItems,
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
