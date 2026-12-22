"use client";

import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useSearchUi } from "@/context/SearchUiContext";
import { MagicCard } from "@/components/ui/magic-card";
import { getCategoryLabel } from "@/i18n/translations";
import type { WantedRequest } from "@/types/marketplace";

export interface WantedCardProps {
  readonly request: WantedRequest;
  readonly layout?: "row" | "card";
}

export function WantedCard({ request, layout = "card" }: WantedCardProps) {
  const { copy, language } = usePreferences();
  const { openOfferModal } = useSearchUi();
  const { offers } = useMarketplaceData();
  const hasOffered = offers.some((offer) => offer.requestId === request.id);
  const categoryLabel = getCategoryLabel(request.category, language);

  if (layout === "row") {
    return (
      <article className="py-5 px-3 -mx-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-light-surface-container-low/65 dark:hover:bg-dark-surface-container/45 transition-colors duration-200">
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label-md">
            <span className="inline-flex items-center gap-1.5 font-body text-light-secondary dark:text-dark-secondary">
              <span
                className="h-1.5 w-1.5 rounded-full bg-light-secondary dark:bg-dark-secondary shrink-0"
                aria-hidden="true"
              />
              <span>Wanted · {categoryLabel}</span>
            </span>
            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {request.town} · Within {request.radiusKm} km
            </span>
          </div>

          <h3 className="font-title text-[18px] font-semibold tracking-[-0.015em] text-light-on-surface dark:text-dark-on-surface">
            {request.title}
          </h3>

          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-[65ch]">
            {request.description}
          </p>

          <div className="pt-1 inline-flex items-center gap-2 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="h-6 w-6 rounded-full bg-urgent-container dark:bg-dark-secondary-container/50 text-on-urgent-container dark:text-dark-secondary flex items-center justify-center font-display text-[11px] font-bold shrink-0">
              {request.requester.displayName.charAt(0)}
            </span>
            <span>
              {request.requester.displayName} · {request.neededByLabel}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openOfferModal(request)}
          className={`w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-5 rounded-full font-body text-label-md whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 active:translate-y-[1px] transition-all duration-state-change ${
            hasOffered
              ? "bg-success-container dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container"
              : "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container"
          }`}
        >
          {hasOffered && (
            <span
              className="material-symbols-outlined text-[15px]"
              aria-hidden="true"
            >
              check
            </span>
          )}
          <span>{hasOffered ? "Offered" : copy.offerItemCta}</span>
        </button>
      </article>
    );
  }

  return (
    <MagicCard
      className="h-full rounded-[20px]"
      borderColor="rgba(140, 80, 0, 0.35)"
      spotlightColor="rgba(255, 160, 56, 0.06)"
    >
      <article className="flex flex-col h-full p-4 md:p-5 gap-2.5">
        <div className="flex items-center justify-between gap-2 text-label-md">
          <span className="inline-flex items-center gap-1.5 font-body text-light-secondary dark:text-dark-secondary truncate">
            <span
              className="h-1.5 w-1.5 rounded-full bg-light-secondary dark:bg-dark-secondary shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">Wanted · {categoryLabel}</span>
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
            {request.town} ·{" "}
            <span className="font-mono tabular-nums">
              Within {request.radiusKm} km
            </span>
          </span>
        </div>

        <h3 className="font-title text-[16px] font-semibold tracking-[-0.015em] text-light-on-surface dark:text-dark-on-surface">
          {request.title}
        </h3>

        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
          {request.description}
        </p>

        <div className="mt-auto pt-3 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-7 w-7 rounded-full bg-urgent-container dark:bg-dark-secondary-container/50 text-on-urgent-container dark:text-dark-secondary flex items-center justify-center font-display text-[11px] font-bold shrink-0">
              {request.requester.displayName.charAt(0)}
            </span>
            <div className="flex flex-col leading-snug min-w-0">
              <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                {request.requester.displayName}
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {request.neededByLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openOfferModal(request)}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 rounded-full font-body text-label-md whitespace-nowrap active:translate-y-[1px] transition-all duration-state-change ${
              hasOffered
                ? "bg-success-container dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container"
                : "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container"
            }`}
          >
            {hasOffered && (
              <span
                className="material-symbols-outlined text-[15px]"
                aria-hidden="true"
              >
                check
              </span>
            )}
            <span>{hasOffered ? "Offered" : copy.offerItemCta}</span>
          </button>
        </div>
      </article>
    </MagicCard>
  );
}
