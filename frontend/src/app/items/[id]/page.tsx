"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ItemCard } from "@/components/ItemCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { useAuth } from "@/context/AuthContext";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { usePreferences } from "@/context/PreferencesContext";
import { listingService } from "@/services/listingService";
import { formatColomboDate, formatRelativeTime } from "@/lib/date";
import {
  CONDITION_LABELS,
  LISTING_STATUS_LABELS,
  canRequestListing,
  canTransitionListingStatus,
  getEffectiveListingStatus,
  getListingBadgeInfo,
} from "@/lib/domain/listingTransitions";
import { validateItemRequestNote } from "@/lib/validation/schemas";
import type { ListingStatus, MarketplaceItem } from "@/types/marketplace";

export interface ItemDetailPageProps {
  readonly params?: Promise<{ id: string }>;
}

export default function ItemDetailPage(_props: ItemDetailPageProps) {
  const params = useParams<{ id: string }>();
  const { copy } = usePreferences();
  const { currentUser, openSignIn, isApiMode } = useAuth();
  const {
    items,
    myItems,
    requestedItems,
    isLoading,
    isSaved,
    toggleSave,
    requestItem,
    hasRequestedItem,
    updateListingStatus,
    removeListing,
  } = useMarketplaceData();

  const [note, setNote] = useState<string>("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [fetchedItem, setFetchedItem] = useState<MarketplaceItem | null>(null);
  const [isFetchingDetail, setIsFetchingDetail] = useState<boolean>(false);

  const cachedItem =
    items.find((entry) => entry.id === params.id) ??
    myItems.find((entry) => entry.id === params.id);
  const item = fetchedItem?.id === params.id ? fetchedItem : cachedItem;

  useEffect(() => {
    setActiveImageIndex(0);
    setNoteError(null);
    setSubmitError(null);
  }, [params.id]);

  useEffect(() => {
    if (!isApiMode || !params.id) return;
    let active = true;
    setIsFetchingDetail(true);
    listingService
      .getById(params.id)
      .then((detail) => {
        if (active && detail) {
          setFetchedItem(detail);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setIsFetchingDetail(false);
      });
    return () => {
      active = false;
    };
  }, [isApiMode, params.id, currentUser?.id]);

  if (isLoading || (isFetchingDetail && !item)) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 animate-pulse">
        <div className="h-5 w-36 rounded-full bg-light-surface-container-high/80 dark:bg-dark-surface-container-high/80 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 aspect-[4/3] rounded-xl bg-light-surface-container-high/80 dark:bg-dark-surface-container-high/80" />
          <div className="lg:col-span-5 h-80 rounded-xl bg-light-surface-container-high/80 dark:bg-dark-surface-container-high/80" />
        </div>
      </div>
    );
  }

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
  const isAcceptedRequester = requestedItems.some(
    (entry) => entry.itemId === item.id && entry.status === "ACCEPTED"
  );
  const effectiveStatus = getEffectiveListingStatus(item);
  const badge = getListingBadgeInfo(item);
  const canRequest = canRequestListing(item);
  const sortedImages = [...item.images].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
  const activeImage =
    sortedImages[activeImageIndex] ??
    sortedImages[0] ?? {
      id: "fallback",
      url: "/images/item_table_fan.jpg",
      alt: item.title,
      sortOrder: 0,
    };

  const related = items
    .filter((entry) => entry.id !== item.id && entry.category === item.category)
    .slice(0, 3);

  async function handleRequestSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item || isSubmitting || !canRequest) return;
    if (isApiMode && !currentUser) {
      openSignIn();
      return;
    }

    const validationError = validateItemRequestNote(note);
    if (validationError) {
      setNoteError(validationError);
      return;
    }

    setNoteError(null);
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await requestItem(item.id, note);
      setNote("");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not send request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleOwnerStatusChange(nextStatus: ListingStatus) {
    if (!item || isSubmitting) return;
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const updated = await updateListingStatus(item.id, nextStatus);
      setFetchedItem(updated);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not update status."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRemoveListing() {
    if (!item || isSubmitting) return;
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await removeListing(item.id);
      setFetchedItem({ ...item, status: "REMOVED" });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not remove listing."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const badgeClasses =
    badge.tone === "urgent"
      ? "bg-urgent-container dark:bg-dark-secondary-container text-on-urgent-container dark:text-dark-on-secondary-container"
      : badge.tone === "repairable" || badge.tone === "muted"
        ? "bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface"
        : "bg-success-container dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container";

  const ownerStatusOptions: readonly ListingStatus[] = (
    ["AVAILABLE", "RESERVED", "COLLECTED"] as const
  ).filter((status) => canTransitionListingStatus(item.status, status));

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 pb-24 md:pb-12">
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
        {/* Image Gallery & Safe Handover */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
            <img
              src={activeImage.url}
              alt={activeImage.alt || item.title}
              className="w-full h-full object-cover"
            />
            <span
              className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-body text-label-md shadow-sm ${badgeClasses}`}
            >
              <span className="material-symbols-outlined text-[15px]">
                {badge.icon}
              </span>
              <span>{badge.label}</span>
            </span>
          </div>

          {sortedImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {sortedImages.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  aria-pressed={idx === activeImageIndex}
                  className={`h-16 w-20 rounded-lg overflow-hidden shrink-0 border-2 transition-opacity ${
                    idx === activeImageIndex
                      ? "border-light-primary dark:border-dark-primary opacity-100"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt || `${item.title} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-5 flex items-start gap-3">
            <span className="material-symbols-outlined text-[22px] text-light-primary dark:text-dark-primary shrink-0 mt-0.5">
              verified_user
            </span>
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Public handover guideline
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Public area: <strong>{item.location.town}</strong>
                {item.location.district !== item.location.town
                  ? `, ${item.location.district}`
                  : ""}
                . Meet in daylight where possible, and remember all items on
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
                  100% Free · {CONDITION_LABELS[item.condition]}
                </p>
                <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                  {item.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => void toggleSave(item.id)}
                aria-label={saved ? copy.removeSaved : copy.saveItem}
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
                  {item.location.town}
                  {item.location.distanceKm != null && (
                    <>
                      {" · "}
                      <span className="font-mono text-mono-md tabular-nums">
                        {item.location.distanceKm.toFixed(1)} km
                      </span>
                    </>
                  )}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">
                  schedule
                </span>
                <span>Posted {formatRelativeTime(item.createdAt)}</span>
              </span>
              {item.deadlineAt && (
                <span className="inline-flex items-center gap-1.5 text-urgent dark:text-dark-secondary">
                  <span className="material-symbols-outlined text-[18px]">
                    timer
                  </span>
                  <span>
                    Due {formatColomboDate(item.deadlineAt, true)} (IST)
                  </span>
                </span>
              )}
            </div>

            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface leading-relaxed">
              {item.description}
            </p>

            {/* Private handover block (server-gated to owner/accepted requester in production) */}
            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="material-symbols-outlined text-[15px]">
                  lock
                </span>
                <span>
                  Handover notes from {item.giver.displayName} (
                  {item.giver.role})
                </span>
              </span>
              {isAcceptedRequester || item.isMine ? (
                <>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {item.privateHandover.pickupNotes}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Suggested landmark:{" "}
                    <strong>{item.privateHandover.handoverSpot}</strong>
                  </p>
                </>
              ) : (
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Exact handover spot and pickup window are revealed once{" "}
                  {item.giver.displayName} accepts your request.
                </p>
              )}
            </div>

            {submitError && <ErrorBanner message={submitError} />}

            {item.isMine ? (
              <div className="rounded-lg border border-light-outline-variant/70 dark:border-dark-outline-variant p-4 flex flex-col gap-2.5">
                <p className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Your listing status:{" "}
                  <strong>{LISTING_STATUS_LABELS[effectiveStatus]}</strong>
                </p>
                <div className="flex flex-wrap gap-2">
                  {ownerStatusOptions.map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={isSubmitting || item.status === status}
                      onClick={() => void handleOwnerStatusChange(status)}
                      className={`h-9 px-4 rounded-full font-body text-label-md transition-colors ${
                        item.status === status
                          ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                          : "border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                      }`}
                    >
                      {LISTING_STATUS_LABELS[status]}
                    </button>
                  ))}
                  {canTransitionListingStatus(item.status, "REMOVED") && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleRemoveListing()}
                      className="h-9 px-4 rounded-full border border-urgent/40 text-urgent dark:text-dark-secondary font-body text-label-md hover:bg-urgent-container/40"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ) : requested ? (
              <div className="rounded-lg bg-success-container dark:bg-dark-primary-container p-4 text-on-success-container dark:text-dark-on-primary-container">
                <div className="flex items-center gap-2 font-title text-title-md mb-1">
                  <span className="material-symbols-outlined text-[20px]">
                    check_circle
                  </span>
                  <span>Request sent</span>
                </div>
                <p className="font-body text-body-md mb-3">
                  Your message to {item.giver.displayName} is saved in Messages.
                </p>
                <Link
                  href="/messages"
                  className="inline-flex items-center gap-1.5 font-body text-label-lg underline"
                >
                  <span>View in Messages</span>
                  <span className="material-symbols-outlined text-[16px]">
                    arrow_forward
                  </span>
                </Link>
              </div>
            ) : !canRequest ? (
              <div className="rounded-lg bg-light-surface-container-high/80 dark:bg-dark-surface-container-high p-4 text-light-on-surface dark:text-dark-on-surface">
                <div className="flex items-center gap-2 font-title text-title-md mb-1">
                  <span className="material-symbols-outlined text-[20px]">
                    {badge.icon}
                  </span>
                  <span>
                    This item is {LISTING_STATUS_LABELS[effectiveStatus].toLowerCase()}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  New requests are paused for this listing. Browse similar free
                  items below.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleRequestSubmit}
                noValidate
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
                  onChange={(e) => {
                    setNote(e.target.value);
                    if (noteError) setNoteError(null);
                  }}
                  aria-invalid={Boolean(noteError)}
                  placeholder="Hi! I live nearby and can collect this after 5:00 PM today."
                  className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                />
                {noteError && (
                  <p
                    role="alert"
                    className="font-body text-[12px] text-urgent dark:text-dark-secondary"
                  >
                    {noteError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors duration-state-change disabled:opacity-60"
                >
                  {isSubmitting ? "Sending request..." : "Request This Free Item"}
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
