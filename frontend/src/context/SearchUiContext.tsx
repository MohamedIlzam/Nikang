"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { RadiusOption, WantedRequest } from "@/types/marketplace";

export interface SearchUiContextValue {
  readonly selectedCity: string;
  readonly selectedRadius: RadiusOption;
  readonly searchQuery: string;
  readonly heroSearchOutOfView: boolean;
  readonly activeOfferRequest: WantedRequest | null;
  readonly setSelectedCity: (city: string) => void;
  readonly setSelectedRadius: (radius: RadiusOption) => void;
  readonly setSearchQuery: (value: string) => void;
  readonly setHeroSearchOutOfView: (outOfView: boolean) => void;
  readonly openOfferModal: (request: WantedRequest) => void;
  readonly closeOfferModal: () => void;
}

const SearchUiContext = createContext<SearchUiContextValue | null>(null);

export interface SearchUiProviderProps {
  readonly children: ReactNode;
}

export function SearchUiProvider({ children }: SearchUiProviderProps) {
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [selectedRadius, setSelectedRadius] = useState<RadiusOption>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [heroSearchOutOfView, setHeroSearchOutOfView] =
    useState<boolean>(false);
  const [activeOfferRequest, setActiveOfferRequest] =
    useState<WantedRequest | null>(null);

  const openOfferModal = useCallback((request: WantedRequest) => {
    setActiveOfferRequest(request);
  }, []);

  const closeOfferModal = useCallback(() => {
    setActiveOfferRequest(null);
  }, []);

  const value = useMemo<SearchUiContextValue>(
    () => ({
      selectedCity,
      selectedRadius,
      searchQuery,
      heroSearchOutOfView,
      activeOfferRequest,
      setSelectedCity,
      setSelectedRadius,
      setSearchQuery,
      setHeroSearchOutOfView,
      openOfferModal,
      closeOfferModal,
    }),
    [
      selectedCity,
      selectedRadius,
      searchQuery,
      heroSearchOutOfView,
      activeOfferRequest,
      openOfferModal,
      closeOfferModal,
    ]
  );

  return (
    <SearchUiContext.Provider value={value}>
      {children}
    </SearchUiContext.Provider>
  );
}

export function useSearchUi(): SearchUiContextValue {
  const ctx = useContext(SearchUiContext);
  if (!ctx) {
    throw new Error("useSearchUi must be used within SearchUiProvider");
  }
  return ctx;
}
