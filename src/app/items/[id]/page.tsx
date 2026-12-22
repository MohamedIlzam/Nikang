"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { ItemCard } from "@/components/ItemCard";

export interface ItemDetailPageProps {
  readonly params?: Promise<{ id: string }>;
}

export default function ItemDetailPage(_props: ItemDetailPageProps) {
  const params = useParams<{ id: string }>();
  const {
    items,
    isSaved,
    toggleSave,
    requestItem,
    hasRequestedItem,
  } = useMarketplace();
  const [note, setNote] = useState<string>("");

  const item = items.find((entry) => entry.id === params.id);

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-16 text-center">
        <span className="material-symbols-outlined text-[42px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
          search_off
        </span>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface mb-2">
          Item not found
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-6">
          This listing may have already been collected by a neighbour.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 h-10 px-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
        >
          <span className="material-symbols-outlined text-[18px]">
            arrow_back
          </span>
          <span>Back to Browse</span>
        </Link>
      </div>
    );
  }

  const saved = isSaved(item.id);
  const requested = hasRequestedItem(item.id);
  const related = items
    .filter((entry) => entry.id !== item.id && entry.category === item.category)
    .slice(0, 3);

  function handleRequestSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item) return;
    requestItem(item.id, note);
    setNote("");
  }

  const badgeClasses =
    item.status === "urgent"
      ? "bg-urgent-container dark:bg-dark-secondary-container text-on-urgent-container dark:text-dark-on-secondary-container"
      : item.status === "repairable"
        ? "bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface"
        : "bg-success-container dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container";

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary mb-6"
      >
        <span className="material-symbols-outlined text-[18px]">
          arrow_back
        </span>
        <span>Back to free items</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Image & Safe Handover */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover"
            />
            <span
              className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-body text-label-md shadow-sm ${badgeClasses}`}
            >
              {item.status === "urgent" && (
                <span className="material-symbols-outlined text-[15px]">
                  timer
                </span>
              )}
              <span>{item.badgeLabel}</span>
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-5 flex items-start gap-3">
            <span className="material-symbols-outlined text-[22px] text-light-primary dark:text-dark-primary shrink-0 mt-0.5">
              verified_user
            </span>
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Public handover guideline
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Suggested meeting point: <strong>{item.handoverSpot}</strong>.
                Meet in daylight where possible, and remember all items on
                Nikang are strictly free—never send advance fees or courier
                deposits.
              </p>
              <Link
                href="/guidelines#safety"
                className="inline-block mt-2 font-body text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Read Collection Safety checklist
              </Link>
            </div>
          </div>
        </div>

        {/* Details & Request Panel */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-6 flex flex-col gap-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-body text-label-md text-light-primary dark:text-dark-primary uppercase tracking-wide">
                  100% Free · {item.condition}
                </p>
                <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                  {item.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => toggleSave(item.id)}
                aria-label={saved ? "Remove from saved items" : "Save item"}
                aria-pressed={saved}
                className={`h-10 w-10 rounded-full flex items-center justify-center border shrink-0 transition-colors duration-state-change ${
                  saved
                    ? "border-light-primary dark:border-dark-primary bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary"
                    : "border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    saved ? "material-symbols-filled" : ""
                  }`}
                >
                  {saved ? "bookmark" : "bookmark_border"}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant border-y border-light-outline-variant/40 dark:border-dark-outline-variant/60 py-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary">
                  location_on
                </span>
                <span>
                  {item.town} ·{" "}
                  <span className="font-mono text-mono-md tabular-nums">
                    {item.distanceKm.toFixed(1)} km
                  </span>
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">
                  schedule
                </span>
                <span>{item.postedLabel}</span>
              </span>
            </div>

            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface leading-relaxed">
              {item.description}
            </p>

            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 flex flex-col gap-1">
              <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Pickup notes from {item.giverName} ({item.giverRole})
              </span>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {item.pickupNotes}
              </p>
            </div>

            {requested ? (
              <div className="rounded-lg bg-success-container dark:bg-dark-primary-container p-4 text-on-success-container dark:text-dark-on-primary-container">
                <div className="flex items-center gap-2 font-title text-title-md mb-1">
                  <span className="material-symbols-outlined text-[20px]">
                    check_circle
                  </span>
                  <span>Request sent</span>
                </div>
                <p className="font-body text-body-md mb-3">
                  Your message to {item.giverName} is saved in My Activity
                  (frontend-first demo).
                </p>
                <Link
                  href="/activity?tab=messages"
                  className="inline-flex items-center gap-1.5 font-body text-label-lg underline"
                >
                  <span>View in Messages</span>
                  <span className="material-symbols-outlined text-[16px]">
                    arrow_forward
                  </span>
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleRequestSubmit}
                className="flex flex-col gap-3 pt-1"
              >
                <label
                  htmlFor="request-note"
                  className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface"
                >
                  Add a short note (when can you collect?)
                </label>
                <textarea
                  id="request-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Hi! I live nearby and can collect this after 5:00 PM today."
                  className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                />
                <button
                  type="submit"
                  className="h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors duration-state-change"
                >
                  Request This Free Item
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-4">
            More free items in this category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {related.map((entry) => (
              <ItemCard key={entry.id} item={entry} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
