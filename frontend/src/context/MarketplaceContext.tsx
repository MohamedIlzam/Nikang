"use client";

import { useCallback, type ReactNode } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import {
  MarketplaceDataProvider,
  useMarketplaceData,
} from "@/context/MarketplaceDataContext";
import {
  PreferencesProvider,
  usePreferences,
} from "@/context/PreferencesContext";
import { SearchUiProvider, useSearchUi } from "@/context/SearchUiContext";
import type { UserProfile } from "@/types/marketplace";

export { useAuth, useMarketplaceData, usePreferences, useSearchUi };

export interface MarketplaceProviderProps {
  readonly children: ReactNode;
}

function AuthWithCitySync({ children }: { readonly children: ReactNode }) {
  const { setSelectedCity } = useSearchUi();
  const handleSignedIn = useCallback(
    (user: UserProfile) => {
      setSelectedCity(user.town);
    },
    [setSelectedCity]
  );

  return (
    <AuthProvider onSignedIn={handleSignedIn}>
      <MarketplaceDataProvider>{children}</MarketplaceDataProvider>
    </AuthProvider>
  );
}

/**
 * Composes focused application providers so components can subscribe only to
 * the state slice they actually need (preferences, search UI, auth, or data).
 */
export function MarketplaceProvider({ children }: MarketplaceProviderProps) {
  return (
    <PreferencesProvider>
      <SearchUiProvider>
        <AuthWithCitySync>{children}</AuthWithCitySync>
      </SearchUiProvider>
    </PreferencesProvider>
  );
}

/**
 * Backward-compatible facade combining the four focused contexts.
 * Prefer `usePreferences`, `useAuth`, `useSearchUi`, or `useMarketplaceData`
 * directly in new or refactored components to minimize unnecessary re-renders.
 */
export function useMarketplace() {
  const prefs = usePreferences();
  const auth = useAuth();
  const searchUi = useSearchUi();
  const data = useMarketplaceData();

  return {
    ...prefs,
    ...auth,
    ...searchUi,
    ...data,
  };
}
