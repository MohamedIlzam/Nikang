"use client";

import Link from "next/link";
import { useMarketplace } from "@/context/MarketplaceContext";
import type { MarketplaceItem } from "@/types/marketplace";

export interface ItemCardProps {
  readonly item: MarketplaceItem;
  readonly variant?: "urgent" | "standard";
}

export function ItemCard({ item, variant = "standard" }: ItemCardProps) {
  const { isSaved, toggleSave } = useMarketplace();
  const saved = isSaved(item.id);

  const badgeClasses =
    item.status === "urgent"
      ? "bg-urgent-container/95 dark:bg-dark-secondary-container text-on-urgent-container dark:text-dark-on-secondary-container"
      : item.status === "repairable"
        ? "bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/60 dark:border-dark-outline-variant"
        : "bg-success-container/95 dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container";

  function handleBookmarkClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    toggleSave(item.id);
  }

  return (
    <article className="group relative flex flex-col rounded-lg overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant hover:border-light-primary/50 dark:hover:border-dark-primary/50 hover:shadow-md transition-all duration-state-change">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container-high">
        <Link href={`/items/${item.id}`} className="block w-full h-full">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
          />
        </Link>

        {/* Status badge */}
        <span
          className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-body text-label-md shadow-sm ${badgeClasses}`}
        >
          {item.status === "urgent" && (
            <span
              className="material-symbols-outlined text-[14px]"
              aria-hidden="true"
            >
              timer
            </span>
          )}
          <span>{item.badgeLabel}</span>
        </span>

        {/* Bookmark button */}
        <button
          type="button"
          onClick={handleBookmarkClick}
          aria-label={saved ? "Remove from saved items" : "Save item"}
          aria-pressed={saved}
          className={`absolute top-2.5 right-2.5 h-8 w-8 rounded-full flex items-center justify-center bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 shadow-sm border border-light-outline-variant/40 dark:border-dark-outline-variant transition-colors duration-state-change ${
            saved
              ? "text-light-primary dark:text-dark-primary"
              : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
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
        </button>
      </div>

      <Link
        href={`/items/${item.id}`}
        className="flex flex-col flex-1 p-3.5 md:p-4 gap-1.5"
      >
        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface line-clamp-2 group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors duration-state-change">
          {item.title}
        </h3>

        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-1">
          {item.summary}
        </p>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2 text-label-sm">
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {item.town} ·{" "}
            <span className="font-mono text-mono-md tabular-nums">
              {item.distanceKm.toFixed(1)} km
            </span>
          </span>
          {variant === "urgent" && (
            <span className="font-body text-label-md text-light-primary dark:text-dark-primary shrink-0">
              Free
            </span>
          )}
        </div>
      </Link>
    </article>
  );
}
