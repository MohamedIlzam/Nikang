"use client";

import { useMarketplace } from "@/context/MarketplaceContext";
import type { WantedRequest } from "@/types/marketplace";

export interface WantedCardProps {
  readonly request: WantedRequest;
}

export function WantedCard({ request }: WantedCardProps) {
  const { copy, openOfferModal, offers } = useMarketplace();
  const hasOffered = offers.some((offer) => offer.requestId === request.id);

  return (
    <article className="flex flex-col rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-4 md:p-5 gap-2.5 hover:border-light-secondary/50 dark:hover:border-dark-secondary/50 hover:shadow-md transition-all duration-state-change">
      <div className="flex items-center justify-between gap-2 text-label-md">
        <span className="font-body text-light-secondary dark:text-dark-secondary truncate">
          Wanted · {request.categoryLabel}
        </span>
        <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
          {request.town} ·{" "}
          <span className="font-mono tabular-nums">
            Within {request.radiusKm} km
          </span>
        </span>
      </div>

      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
        {request.title}
      </h3>

      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
        {request.description}
      </p>

      <div className="mt-auto pt-3 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col leading-snug">
          <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
            {request.requesterName}
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {request.neededBy}
          </span>
        </div>

        <button
          type="button"
          onClick={() => openOfferModal(request)}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full font-body text-label-md whitespace-nowrap transition-colors duration-state-change ${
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
  );
}
