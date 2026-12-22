"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { usePreferences } from "@/context/PreferencesContext";
import { MagicCard } from "@/components/ui/magic-card";
import {
  CONDITION_LABELS,
  getListingBadgeInfo,
  getPrimaryImageUrl,
} from "@/lib/domain/listingTransitions";
import type { MarketplaceItem } from "@/types/marketplace";

export interface ItemCardProps {
  readonly item: MarketplaceItem;
  readonly variant?: "urgent" | "standard" | "featured" | "compact";
}

export function ItemCard({ item, variant = "standard" }: ItemCardProps) {
  const { isSaved, toggleSave } = useMarketplaceData();
  const { copy } = usePreferences();
  const saved = isSaved(item.id);
  const badge = getListingBadgeInfo(item);
  const imageUrl = getPrimaryImageUrl(item);
  const conditionLabel = CONDITION_LABELS[item.condition];
  const distanceLabel =
    item.location.distanceKm !== null
      ? `${item.location.distanceKm.toFixed(1)} km`
      : null;

  const dotClass =
    badge.tone === "urgent"
      ? "bg-urgent dark:bg-dark-secondary"
      : badge.tone === "repairable" || badge.tone === "muted"
        ? "bg-light-outline dark:bg-dark-outline"
        : "bg-success dark:bg-dark-primary";

  const statusTextClass =
    badge.tone === "urgent"
      ? "text-urgent dark:text-dark-secondary"
      : badge.tone === "repairable" || badge.tone === "muted"
        ? "text-light-on-surface-variant dark:text-dark-on-surface-variant"
        : "text-on-success-container dark:text-dark-primary";

  function handleBookmarkClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    void toggleSave(item.id);
  }

  if (variant === "compact") {
    return (
      <MagicCard className="h-full rounded-[20px]">
        <article className="flex flex-col sm:flex-row gap-3.5 h-full p-3">
          <Link
            href={`/items/${item.id}`}
            className="sm:w-36 md:w-40 aspect-[4/3] sm:aspect-square shrink-0 overflow-hidden rounded-[14px] bg-light-surface-container dark:bg-dark-surface-container-high ring-1 ring-light-outline-variant/35 dark:ring-dark-outline-variant/50"
          >
            <img
              src={imageUrl}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </Link>

          <div className="flex flex-col flex-1 min-w-0 py-0.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span
                className={`inline-flex items-center gap-1.5 font-body text-label-md ${statusTextClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`}
                  aria-hidden="true"
                />
                <span className="truncate">{badge.label}</span>
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={handleBookmarkClick}
                aria-label={saved ? copy.removeSaved : copy.saveItem}
                aria-pressed={saved}
                className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 transition-colors duration-state-change ${
                  saved
                    ? "text-light-primary dark:text-dark-primary bg-light-surface-variant/70 dark:bg-dark-surface-variant"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-primary dark:hover:text-dark-primary"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    saved ? "material-symbols-filled" : ""
                  }`}
                  aria-hidden="true"
                >
                  {saved ? "bookmark" : "bookmark_border"}
                </span>
              </motion.button>
            </div>

            <Link href={`/items/${item.id}`} className="flex flex-col flex-1">
              <h3 className="font-title text-[15px] font-semibold leading-snug tracking-[-0.015em] text-light-on-surface dark:text-dark-on-surface line-clamp-2 group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors">
                {item.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 mt-0.5">
                {item.summary}
              </p>
              <div className="mt-auto pt-2.5 flex items-center justify-between gap-2 text-label-sm border-t border-light-outline-variant/35 dark:border-dark-outline-variant/50">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {item.location.town}
                  {distanceLabel && (
                    <>
                      {" · "}
                      <span className="font-mono text-mono-md tabular-nums">
                        {distanceLabel}
                      </span>
                    </>
                  )}
                </span>
                <span className="font-body text-label-md text-light-primary dark:text-dark-primary shrink-0">
                  Free
                </span>
              </div>
            </Link>
          </div>
        </article>
      </MagicCard>
    );
  }

  if (variant === "featured") {
    return (
      <MagicCard className="h-full rounded-[24px]">
        <article className="flex flex-col md:flex-row h-full p-3 gap-1 md:gap-2">
          <Link
            href={`/items/${item.id}`}
            className="md:w-[54%] aspect-[4/3] md:aspect-auto md:min-h-[268px] shrink-0 overflow-hidden rounded-[16px] bg-light-surface-container dark:bg-dark-surface-container-high ring-1 ring-light-outline-variant/35 dark:ring-dark-outline-variant/50"
          >
            <img
              src={imageUrl}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </Link>

          <div className="flex flex-col flex-1 px-2.5 py-3 md:px-4 md:py-2.5 gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-body text-label-md min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 ${statusTextClass}`}
                >
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${dotClass}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{badge.label}</span>
                </span>
                <span
                  className="text-light-outline-variant dark:text-dark-outline-variant"
                  aria-hidden="true"
                >
                  ·
                </span>
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {conditionLabel}
                </span>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={handleBookmarkClick}
                aria-label={saved ? copy.removeSaved : copy.saveItem}
                aria-pressed={saved}
                className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 transition-colors duration-state-change ${
                  saved
                    ? "text-light-primary dark:text-dark-primary bg-light-surface-variant/70 dark:bg-dark-surface-variant"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[19px] ${
                    saved ? "material-symbols-filled" : ""
                  }`}
                  aria-hidden="true"
                >
                  {saved ? "bookmark" : "bookmark_border"}
                </span>
              </motion.button>
            </div>

            <Link
              href={`/items/${item.id}`}
              className="flex flex-col flex-1 gap-2"
            >
              <h3 className="font-headline text-headline-md tracking-[-0.02em] text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors">
                {item.title}
              </h3>

              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-3 leading-relaxed">
                {item.description}
              </p>

              {/* Giver identity chip */}
              <div className="mt-1 inline-flex items-center gap-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="h-6 w-6 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center font-display text-[11px] font-bold shrink-0">
                  {item.giver.displayName.charAt(0)}
                </span>
                <span className="truncate">{item.giver.displayName}</span>
              </div>

              <div className="mt-auto pt-3.5 border-t border-light-outline-variant/45 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2 text-label-sm">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {item.location.town}
                  {distanceLabel && (
                    <>
                      {" · "}
                      <span className="font-mono text-mono-md tabular-nums">
                        {distanceLabel}
                      </span>
                    </>
                  )}
                </span>
                <span className="inline-flex items-center gap-1 font-body text-label-md text-light-primary dark:text-dark-primary shrink-0">
                  <span>View item</span>
                  <span className="material-symbols-outlined text-[16px] transition-transform duration-state-change group-hover:translate-x-0.5">
                    arrow_forward
                  </span>
                </span>
              </div>
            </Link>
          </div>
        </article>
      </MagicCard>
    );
  }

  /* Standard / Urgent — Borderless Editorial Gallery Card */
  return (
    <article className="group flex flex-col h-full">
      <Link
        href={`/items/${item.id}`}
        className="block aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-light-surface-container dark:bg-dark-surface-container-high ring-1 ring-light-outline-variant/45 dark:ring-dark-outline-variant/60 transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_30px_rgba(0,68,76,0.10)] dark:group-hover:shadow-[0_14px_30px_rgba(0,0,0,0.45)] group-hover:ring-light-primary/35 dark:group-hover:ring-dark-primary/40"
      >
        <img
          src={imageUrl}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </Link>

      <div className="flex flex-col flex-1 pt-3 px-0.5 gap-1">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 font-body text-label-md min-w-0">
            <span
              className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`}
              aria-hidden="true"
            />
            <span className={`truncate ${statusTextClass}`}>{badge.label}</span>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleBookmarkClick}
            aria-label={saved ? copy.removeSaved : copy.saveItem}
            aria-pressed={saved}
            className={`h-8 w-8 -mr-1 rounded-full flex items-center justify-center shrink-0 transition-colors duration-state-change ${
              saved
                ? "text-light-primary dark:text-dark-primary bg-light-surface-variant/70 dark:bg-dark-surface-variant"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            }`}
          >
            <span
              className={`material-symbols-outlined text-[18px] ${
                saved ? "material-symbols-filled" : ""
              }`}
              aria-hidden="true"
            >
              {saved ? "bookmark" : "bookmark_border"}
            </span>
          </motion.button>
        </div>

        <Link href={`/items/${item.id}`} className="flex flex-col flex-1 gap-1">
          <h3 className="font-title text-[16px] font-semibold leading-snug tracking-[-0.015em] text-light-on-surface dark:text-dark-on-surface line-clamp-2 group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors duration-state-change">
            {item.title}
          </h3>

          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-1">
            {item.summary}
          </p>

          <div className="mt-auto pt-2.5 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/50 flex items-center justify-between gap-2 text-label-sm">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {item.location.town}
              {distanceLabel && (
                <>
                  {" · "}
                  <span className="font-mono text-mono-md tabular-nums">
                    {distanceLabel}
                  </span>
                </>
              )}
            </span>
            <span className="font-body text-label-md text-light-primary dark:text-dark-primary shrink-0">
              {variant === "urgent" ? "Free" : conditionLabel}
            </span>
          </div>
        </Link>
      </div>
    </article>
  );
}
