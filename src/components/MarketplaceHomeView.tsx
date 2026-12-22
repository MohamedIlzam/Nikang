"use client";

import Link from "next/link";
import { HeroSearchHub } from "@/components/HeroSearchHub";
import { CategoryStrip } from "@/components/CategoryStrip";
import { ItemCard } from "@/components/ItemCard";
import { WantedCard } from "@/components/WantedCard";
import { useMarketplace } from "@/context/MarketplaceContext";
import { useMarketplaceFilters } from "@/hooks/useMarketplaceFilters";
import type { SortOption } from "@/types/marketplace";

export interface MarketplaceHomeViewProps {
  readonly className?: string;
}

export function MarketplaceHomeView({
  className = "",
}: MarketplaceHomeViewProps) {
  const { copy } = useMarketplace();
  const {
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
    hasActiveFilter,
  } = useMarketplaceFilters();

  const displayedWanted =
    activeTab === "wanted"
      ? filteredWantedRequests
      : filteredWantedRequests.slice(0, 3);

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
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalAvailableCount={totalAvailableCount}
        totalWantedCount={totalWantedCount}
      />

      <CategoryStrip
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-12 md:pb-16 flex flex-col gap-10 md:gap-12 pt-4">
        {activeTab === "available" && (
          <>
            {/* Urgent Pickups Section */}
            {urgentItems.length > 0 && !urgentOnly && (
              <section aria-labelledby="urgent-pickups-heading">
                <div className="flex items-start sm:items-center justify-between gap-3 mb-4">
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
                          {copy.urgentHeadingPrefix} {selectedCity}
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
                    className="font-body text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
                  >
                    <span className="hidden md:inline">
                      {copy.viewAllUrgent}
                    </span>
                    <span className="md:hidden">See all</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {urgentItems.slice(0, 3).map((item) => (
                    <ItemCard key={item.id} item={item} variant="urgent" />
                  ))}
                </div>
              </section>
            )}

            {/* Recently Added & Nearby Section */}
            <section id="all-items" aria-labelledby="recent-items-heading">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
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
                      className="inline-flex items-center gap-1 h-9 px-3 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        close
                      </span>
                      <span>Reset filters</span>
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
                      className="h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container pl-3.5 pr-8 font-body text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/20 cursor-pointer"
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
                    No matching free items yet
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-5 max-w-md mx-auto">
                    Try clearing your filters, or post a Wanted Request so
                    neighbours know what you need.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="h-10 px-5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      Show all items
                    </button>
                    <Link
                      href="/wanted?new=1"
                      className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-body text-label-lg"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        campaign
                      </span>
                      <span>{copy.postWantedCta}</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredItems.map((item) => (
                    <ItemCard key={item.id} item={item} variant="standard" />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Community Wanted Requests Section */}
        <section
          id="wanted-requests"
          aria-labelledby="wanted-requests-heading"
          className="rounded-xl bg-light-surface-container-low/80 dark:bg-dark-surface-container-low/70 border border-light-outline-variant/50 dark:border-dark-outline-variant/60 p-5 md:p-7"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2
                id="wanted-requests-heading"
                className="font-headline text-title-lg md:text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                <span className="hidden md:inline">{copy.wantedHeading}</span>
                <span className="md:hidden">Community wanted requests</span>
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                {copy.wantedSubtitle}
              </p>
            </div>

            <Link
              href="/wanted?new=1"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-body text-label-lg whitespace-nowrap hover:opacity-95 transition-opacity shrink-0"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                campaign
              </span>
              <span>{copy.postWantedCta}</span>
            </Link>
          </div>

          {displayedWanted.length === 0 ? (
            <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-8 text-center">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-3">
                No wanted requests match your current search.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="h-9 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-md text-light-primary dark:text-dark-primary"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
              {displayedWanted.map((req) => (
                <WantedCard key={req.id} request={req} />
              ))}
            </div>
          )}

          {activeTab !== "wanted" && filteredWantedRequests.length > 3 && (
            <div className="mt-5 text-center md:text-right">
              <Link
                href="/wanted"
                className="inline-flex items-center gap-1 font-body text-label-lg text-light-primary dark:text-dark-primary hover:underline"
              >
                <span>View all {filteredWantedRequests.length} wanted requests</span>
                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
