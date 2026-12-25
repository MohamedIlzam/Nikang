"use client";

import Link from "next/link";
import { HeroSearchHub } from "@/components/HeroSearchHub";
import { CategoryStrip } from "@/components/CategoryStrip";
import { ItemCard } from "@/components/ItemCard";
import { WantedCard } from "@/components/WantedCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { ListingCardSkeleton } from "@/components/shared/ListingCardSkeleton";
import { BlurFade } from "@/components/ui/blur-fade";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useMarketplaceFilters } from "@/hooks/useMarketplaceFilters";
import type { SortOption } from "@/types/marketplace";

export interface MarketplaceHomeViewProps {
  readonly className?: string;
}

export function MarketplaceHomeView({
  className = "",
}: MarketplaceHomeViewProps) {
  const { copy } = usePreferences();
  const { isLoading, error, reloadData } = useMarketplaceData();
  const {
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
    hasMoreItems,
    isSearching,
    loadMoreItems,
    handleSearchSubmit,
    handleResetFilters,
    hasActiveFilter,
  } = useMarketplaceFilters();

  const displayedWanted = filteredWantedRequests.slice(0, 4);
  const showAsymmetricRecent = !hasActiveFilter && filteredItems.length >= 5;

  return (
    <div className={className}>
      <HeroSearchHub
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        selectedRadius={selectedRadius}
        onRadiusChange={setSelectedRadius}
      />

      <CategoryStrip
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-14 md:pb-20 flex flex-col gap-12 md:gap-16 pt-5">
        {error && (
          <ErrorBanner
            message={error}
            onRetry={() => void reloadData()}
            retryLabel={copy.retryAction}
          />
        )}

        {isLoading ? (
          <section aria-label={copy.loadingLabel}>
            <ListingCardSkeleton count={4} />
          </section>
        ) : (
          <>
            {/* Urgent Pickups — Asymmetric 12-Col Editorial Bento Split */}
            {urgentItems.length > 0 && !urgentOnly && (
              <section aria-labelledby="urgent-pickups-heading">
                <div className="flex items-start sm:items-center justify-between gap-3 mb-5">
                  <div className="flex items-start sm:items-center gap-2.5">
                    <span
                      className="hidden sm:flex h-9 w-9 rounded-full bg-urgent-container dark:bg-dark-secondary-container/40 text-urgent dark:text-dark-secondary items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        schedule
                      </span>
                    </span>
                    <div>
                      <h2
                        id="urgent-pickups-heading"
                        className="font-headline text-title-lg md:text-headline-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        <span className="hidden md:inline">
                          {selectedCity === "All"
                            ? "Urgent pickups across Sri Lanka"
                            : `${copy.urgentHeadingPrefix} ${selectedCity}`}
                        </span>
                        <span className="md:hidden">Urgent pickups</span>
                      </h2>
                      <p className="hidden md:block font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {copy.urgentSubtitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUrgentOnly(true);
                      setSortBy("urgent");
                    }}
                    className="font-body text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-0 flex items-center"
                  >
                    <span className="hidden md:inline">
                      {copy.viewAllUrgent}
                    </span>
                    <span className="md:hidden">See all</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <BlurFade
                    inView
                    className={
                      urgentItems.length > 1 ? "lg:col-span-7" : "lg:col-span-12"
                    }
                  >
                    <ItemCard item={urgentItems[0]} variant="featured" />
                  </BlurFade>

                  {urgentItems.length > 1 && (
                    <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
                      {urgentItems.slice(1, 3).map((item, idx) => (
                        <BlurFade
                          key={item.id}
                          inView
                          delay={0.08 * (idx + 1)}
                          className="flex-1"
                        >
                          <ItemCard item={item} variant="compact" />
                        </BlurFade>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Recently Added & Nearby Section */}
            <section id="all-items" aria-labelledby="recent-items-heading">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h2
                    id="recent-items-heading"
                    className="font-headline text-title-lg md:text-headline-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    {urgentOnly ? "All urgent pickups" : copy.recentHeading}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {copy.recentSubtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1 min-h-[40px] px-3.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:translate-y-[1px] transition-all"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        close
                      </span>
                      <span>{copy.resetFilters}</span>
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="sort-select"
                      className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
                    >
                      Sort by:
                    </label>
                    <select
                      id="sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container pl-3.5 pr-8 font-body text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/20 cursor-pointer"
                    >
                      <option value="newest">Newest first</option>
                      <option value="nearest">Nearest first (km)</option>
                      <option value="urgent">Collection deadline</option>
                    </select>
                  </div>
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container/50 p-10 text-center">
                  <span
                    className="material-symbols-outlined text-[36px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2"
                    aria-hidden="true"
                  >
                    inventory_2
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mb-1">
                    {copy.emptyListingsTitle}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-5 max-w-md mx-auto">
                    {copy.emptyListingsBody}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="min-h-[44px] px-5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Show all items
                    </button>
                    <Link
                      href="/wanted?new=1"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-body text-label-lg"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        campaign
                      </span>
                      <span>{copy.postWantedCta}</span>
                    </Link>
                  </div>
                </div>
              ) : showAsymmetricRecent ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <BlurFade inView className="sm:col-span-2 lg:col-span-2">
                    <ItemCard item={filteredItems[0]} variant="featured" />
                  </BlurFade>
                  {filteredItems.slice(1).map((item, idx) => (
                    <BlurFade
                      key={item.id}
                      inView
                      delay={Math.min((idx + 1) * 0.04, 0.24)}
                    >
                      <ItemCard item={item} variant="standard" />
                    </BlurFade>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredItems.map((item, idx) => (
                    <BlurFade
                      key={item.id}
                      inView
                      delay={Math.min(idx * 0.04, 0.24)}
                    >
                      <ItemCard item={item} variant="standard" />
                    </BlurFade>
                  ))}
                </div>
              )}

              {hasMoreItems && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    disabled={isSearching}
                    onClick={() => void loadMoreItems()}
                    className="min-h-[44px] px-7 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:border-light-primary/50 dark:hover:border-dark-primary/50 transition-colors disabled:opacity-60"
                  >
                    {isSearching ? "Loading..." : "Load more items"}
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {/* Community Wanted Requests — Asymmetric 12-Col Editorial List */}
        <section
          id="wanted-requests"
          aria-labelledby="wanted-requests-heading"
          className="border-t border-light-outline-variant/70 dark:border-dark-outline-variant pt-10 md:pt-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <p className="font-body text-label-md text-light-secondary dark:text-dark-secondary uppercase tracking-wide mb-2">
                Community Board
              </p>
              <h2
                id="wanted-requests-heading"
                className="font-headline text-headline-md md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
              >
                <span className="hidden md:inline">{copy.wantedHeading}</span>
                <span className="md:hidden">Community wanted requests</span>
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 mb-5 max-w-[42ch]">
                {copy.wantedSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row lg:flex-col items-start gap-3">
                <Link
                  href="/wanted?new=1"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] px-6 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-body text-label-lg whitespace-nowrap hover:opacity-95 active:translate-y-[1px] transition-all"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    campaign
                  </span>
                  <span>{copy.postWantedCta}</span>
                </Link>

                {filteredWantedRequests.length > 4 && (
                  <Link
                    href="/wanted"
                    className="inline-flex items-center gap-1 font-body text-label-lg text-light-primary dark:text-dark-primary hover:underline min-h-[44px]"
                  >
                    <span>
                      View all {filteredWantedRequests.length} wanted requests
                    </span>
                    <span className="material-symbols-outlined text-[18px]">
                      arrow_forward
                    </span>
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-8">
              {displayedWanted.length === 0 ? (
                <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-8 text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-3">
                    No wanted requests match your current search.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="min-h-[44px] px-5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-md text-light-primary dark:text-dark-primary"
                  >
                    {copy.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant border-y border-light-outline-variant/60 dark:border-dark-outline-variant">
                  {displayedWanted.map((req, idx) => (
                    <BlurFade
                      key={req.id}
                      inView
                      delay={Math.min(idx * 0.05, 0.2)}
                    >
                      <WantedCard request={req} layout="row" />
                    </BlurFade>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
