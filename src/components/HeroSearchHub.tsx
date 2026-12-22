"use client";

import Link from "next/link";
import {
  POPULAR_SEARCHES,
  RADIUS_OPTIONS,
  RECENT_SEARCHES,
  SRI_LANKA_TOWNS,
} from "@/data/mockData";
import { useMarketplace } from "@/context/MarketplaceContext";
import { useSearchSuggestions } from "@/hooks/useSearchSuggestions";
import type { HubTab, RadiusOption } from "@/types/marketplace";

export interface HeroSearchHubProps {
  readonly searchQuery: string;
  readonly onSearchQueryChange: (value: string) => void;
  readonly onSearchSubmit: () => void;
  readonly selectedCity: string;
  readonly onCityChange: (city: string) => void;
  readonly selectedRadius: RadiusOption;
  readonly onRadiusChange: (radius: RadiusOption) => void;
  readonly activeTab: HubTab;
  readonly onTabChange: (tab: HubTab) => void;
  readonly totalAvailableCount: number;
  readonly totalWantedCount: number;
}

export function HeroSearchHub({
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  selectedCity,
  onCityChange,
  selectedRadius,
  onRadiusChange,
  activeTab,
  onTabChange,
  totalAvailableCount,
  totalWantedCount,
}: HeroSearchHubProps) {
  const { copy } = useMarketplace();
  const {
    isOpen,
    containerRef,
    openSuggestions,
    handleSelectSuggestion,
  } = useSearchSuggestions((query) => {
    onSearchQueryChange(query);
    onSearchSubmit();
  });

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearchSubmit();
  }

  return (
    <section
      id="hero-search"
      className="bg-light-surface-container-low/80 dark:bg-dark-surface-container-low/60 border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50"
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 pt-6 pb-7 md:pt-10 md:pb-10 text-left md:text-center">
        {/* Zero-cost trust badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container font-body text-label-md mb-4 md:mb-5">
          <span
            className="material-symbols-outlined text-[15px]"
            aria-hidden="true"
          >
            verified
          </span>
          <span className="hidden md:inline">{copy.badgeDesktop}</span>
          <span className="md:hidden">{copy.badgeMobile}</span>
        </div>

        {/* Hero Headline */}
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface max-w-3xl md:mx-auto mb-3 md:mb-4">
          {copy.heroTitle}
        </h1>

        {/* Desktop Subtitle */}
        <p className="hidden md:block font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl mx-auto mb-6">
          {copy.heroSubtitle}
        </p>

        {/* Mobile Compact Search Bar */}
        <form
          onSubmit={handleFormSubmit}
          className="md:hidden flex items-center gap-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant pl-4 pr-1.5 py-1.5 shadow-sm mb-4"
        >
          <span
            className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder={copy.searchPlaceholderMobile}
            aria-label="Search free items"
            className="flex-1 min-w-0 border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/80 dark:placeholder:text-dark-on-surface-variant/80 focus:ring-0"
          />
          <button
            type="submit"
            aria-label="Search"
            className="h-9 w-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </button>
        </form>

        {/* Segmented Discovery Tabs */}
        <div
          role="tablist"
          aria-label="Discovery mode"
          className="grid grid-cols-2 md:inline-flex items-center p-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant mb-4 md:mb-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "available"}
            onClick={() => onTabChange("available")}
            className={`px-4 md:px-5 py-2 rounded-full font-body text-label-lg transition-all duration-state-change whitespace-nowrap ${
              activeTab === "available"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            }`}
          >
            <span className="hidden md:inline">Available Items </span>
            <span className="md:hidden">Available </span>
            <span className="font-mono tabular-nums">
              ({totalAvailableCount})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "wanted"}
            onClick={() => onTabChange("wanted")}
            className={`px-4 md:px-5 py-2 rounded-full font-body text-label-lg transition-all duration-state-change whitespace-nowrap ${
              activeTab === "wanted"
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            }`}
          >
            <span className="hidden md:inline">Wanted Requests </span>
            <span className="md:hidden">Wanted </span>
            <span className="font-mono tabular-nums">({totalWantedCount})</span>
          </button>
        </div>

        {/* Desktop Unified Search Bar */}
        <div
          ref={containerRef}
          className="hidden md:block relative max-w-4xl mx-auto mb-5"
        >
          <form
            onSubmit={handleFormSubmit}
            className="flex items-center rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant pl-5 pr-2 py-2 shadow-sm focus-within:ring-2 focus-within:ring-light-primary/30 dark:focus-within:ring-dark-primary/30 transition-shadow duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant mr-3 shrink-0"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onFocus={openSuggestions}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder={copy.searchPlaceholderDesktop}
              aria-label="Search free items and wanted requests"
              aria-expanded={isOpen}
              className="flex-1 min-w-0 border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/80 dark:placeholder:text-dark-on-surface-variant/80 focus:ring-0"
            />

            <div className="h-6 w-px bg-light-outline-variant/70 dark:bg-dark-outline-variant mx-3 shrink-0" />

            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                location_on
              </span>
              <label htmlFor="desktop-city" className="sr-only">
                Location
              </label>
              <select
                id="desktop-city"
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value)}
                className="border-0 bg-transparent py-1 pl-0 pr-7 font-body text-label-lg text-light-on-surface dark:text-dark-on-surface focus:ring-0 cursor-pointer"
              >
                {SRI_LANKA_TOWNS.map((town) => (
                  <option
                    key={town}
                    value={town}
                    className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                  >
                    {town}
                  </option>
                ))}
              </select>
            </div>

            <div className="h-6 w-px bg-light-outline-variant/70 dark:bg-dark-outline-variant mx-2 shrink-0" />

            <div className="shrink-0 mr-2">
              <label htmlFor="desktop-radius" className="sr-only">
                Search radius
              </label>
              <select
                id="desktop-radius"
                value={selectedRadius}
                onChange={(e) => onRadiusChange(e.target.value as RadiusOption)}
                className="border-0 bg-transparent py-1 pl-1 pr-7 font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant focus:ring-0 cursor-pointer"
              >
                {RADIUS_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="h-10 px-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors duration-state-change shrink-0"
            >
              {copy.searchButton}
            </button>
          </form>

          {isOpen && (
            <div className="absolute left-0 right-0 mt-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container shadow-lg p-4 text-left z-20">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
                    Recent searches
                  </p>
                  <ul className="flex flex-col gap-1">
                    {RECENT_SEARCHES.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectSuggestion(item.query)}
                          className="w-full text-left px-3 py-2 rounded-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high flex items-center gap-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change"
                        >
                          <span
                            className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                            aria-hidden="true"
                          >
                            {item.icon}
                          </span>
                          <span>{item.query}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
                    Popular in Sri Lanka
                  </p>
                  <ul className="flex flex-col gap-1">
                    {POPULAR_SEARCHES.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectSuggestion(item.query)}
                          className="w-full text-left px-3 py-2 rounded-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high flex items-center gap-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change"
                        >
                          <span
                            className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                            aria-hidden="true"
                          >
                            {item.icon}
                          </span>
                          <span>{item.query}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Secondary Prompt */}
        <div className="hidden md:flex items-center justify-center gap-2.5 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>{copy.cantFind}</span>
          <Link
            href="/wanted?new=1"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-urgent-container/60 dark:bg-dark-secondary-container/30 border border-light-secondary-container/50 dark:border-dark-secondary/40 text-light-secondary dark:text-dark-secondary font-body text-label-md hover:bg-urgent-container dark:hover:bg-dark-secondary-container/50 transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              campaign
            </span>
            <span>{copy.createWantedCta}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
