"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { WantedCard } from "@/components/WantedCard";
import { CATEGORIES, SRI_LANKA_TOWNS } from "@/data/mockData";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useSearchUi } from "@/context/SearchUiContext";
import { getCategoryLabel } from "@/i18n/translations";
import {
  validateWantedInput,
  type WantedValidationField,
} from "@/lib/validation/schemas";
import type { CategoryId, ListingCategory } from "@/types/marketplace";

export interface WantedPageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function resolveValidTown(candidate: string): string {
  return SRI_LANKA_TOWNS.includes(candidate) ? candidate : SRI_LANKA_TOWNS[0];
}

function WantedBoardContent() {
  const searchParams = useSearchParams();
  const { language } = usePreferences();
  const { selectedCity } = useSearchUi();
  const { wantedRequests, addWantedRequest, error, reloadData } =
    useMarketplaceData();

  const [showForm, setShowForm] = useState<boolean>(false);
  const [filterTown, setFilterTown] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<CategoryId>("all");

  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<ListingCategory>("furniture");
  const [description, setDescription] = useState<string>("");
  const [town, setTown] = useState<string>(() => resolveValidTown(selectedCity));
  const [radiusKm, setRadiusKm] = useState<number>(15);
  const [neededByLabel, setNeededByLabel] = useState<string>("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<WantedValidationField, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [justPosted, setJustPosted] = useState<boolean>(false);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setShowForm(true);
    }
  }, [searchParams]);

  const selectableCategories = CATEGORIES.filter(
    (c): c is { readonly id: ListingCategory; readonly icon: string } =>
      c.id !== "all"
  );

  const filteredRequests = wantedRequests.filter((req) => {
    if (req.status === "REMOVED") return false;
    if (filterTown !== "all" && req.town !== filterTown) return false;
    if (filterCategory !== "all" && req.category !== filterCategory) {
      return false;
    }
    return true;
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const input = {
      title,
      category,
      description,
      town,
      radiusKm,
      neededByLabel: neededByLabel.trim() || "Flexible timing",
    };

    const validation = validateWantedInput(input, SRI_LANKA_TOWNS);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await addWantedRequest(input);
      setTitle("");
      setDescription("");
      setNeededByLabel("");
      setShowForm(false);
      setJustPosted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not publish request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-10 pb-24 md:pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-urgent-container dark:bg-dark-secondary-container/40 text-on-urgent-container dark:text-dark-secondary font-body text-label-md mb-3">
            <span className="material-symbols-outlined text-[15px]">
              campaign
            </span>
            <span>Community Wanted Board</span>
          </span>
          <h1 className="font-display text-headline-lg md:text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Wanted Requests
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 max-w-2xl">
            Ask neighbours for items you genuinely need, or offer something from
            home directly—always 100% free.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((prev) => !prev);
            setJustPosted(false);
            setFieldErrors({});
            setSubmitError(null);
          }}
          className="inline-flex items-center justify-center gap-1.5 h-11 px-6 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-body text-label-lg whitespace-nowrap shrink-0 hover:opacity-95 transition-opacity"
        >
          <span className="material-symbols-outlined text-[19px]">
            {showForm ? "close" : "add_circle"}
          </span>
          <span>
            {showForm ? "Close request form" : "Post a Wanted Request"}
          </span>
        </button>
      </div>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => void reloadData()}
          className="mb-6"
        />
      )}

      {justPosted && (
        <div className="mb-6 rounded-lg bg-success-container dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container px-4 py-3 flex items-center gap-2 font-body text-body-md">
          <span className="material-symbols-outlined text-[20px]">
            check_circle
          </span>
          <span>
            Your wanted request is now live at the top of the board.
          </span>
        </div>
      )}

      {showForm && (
        <section
          aria-label="Post a new wanted request"
          className="mb-8 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm"
        >
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-4">
            Create a Wanted Request
          </h2>
          {submitError && (
            <p
              role="alert"
              className="mb-4 rounded-lg bg-urgent-container/50 dark:bg-dark-secondary-container/30 px-3.5 py-2.5 font-body text-body-md text-urgent dark:text-dark-secondary"
            >
              {submitError}
            </p>
          )}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2">
              <label
                htmlFor="wanted-title"
                className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                What are you looking for?
              </label>
              <input
                id="wanted-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (fieldErrors.title) {
                    setFieldErrors((prev) => ({ ...prev, title: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.title)}
                placeholder="e.g., Scientific calculator for A/L Maths"
                className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
              />
              {fieldErrors.title && (
                <p className="mt-1 font-body text-[12px] text-urgent dark:text-dark-secondary">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="wanted-category"
                className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Category
              </label>
              <select
                id="wanted-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ListingCategory)}
                className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
              >
                {selectableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getCategoryLabel(c.id, language)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="wanted-town"
                  className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
                >
                  Town
                </label>
                <select
                  id="wanted-town"
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                >
                  {SRI_LANKA_TOWNS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="wanted-radius"
                  className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
                >
                  Max distance
                </label>
                <select
                  id="wanted-radius"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                >
                  <option value={5}>Within 5 km</option>
                  <option value={10}>Within 10 km</option>
                  <option value={15}>Within 15 km</option>
                  <option value={30}>Within 30 km</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="wanted-description"
                className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Why you need it & how you can collect
              </label>
              <textarea
                id="wanted-description"
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (fieldErrors.description) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      description: undefined,
                    }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.description)}
                placeholder="Share a brief note about condition flexibility and pickup timing."
                className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
              />
              {fieldErrors.description && (
                <p className="mt-1 font-body text-[12px] text-urgent dark:text-dark-secondary">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="wanted-needed-by"
                className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Needed by (optional)
              </label>
              <input
                id="wanted-needed-by"
                type="text"
                value={neededByLabel}
                onChange={(e) => setNeededByLabel(e.target.value)}
                placeholder="e.g., Needed within 2 weeks or Flexible timing"
                className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
              />
            </div>

            <div className="flex items-end justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="h-10 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-10 px-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg disabled:opacity-60"
              >
                {isSubmitting ? "Publishing..." : "Publish Request"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value as CategoryId)}
          aria-label="Filter by category"
          className="h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container pl-3.5 pr-8 font-body text-label-md text-light-on-surface dark:text-dark-on-surface"
        >
          <option value="all">All categories</option>
          {selectableCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {getCategoryLabel(c.id, language)}
            </option>
          ))}
        </select>

        <select
          value={filterTown}
          onChange={(e) => setFilterTown(e.target.value)}
          aria-label="Filter by town"
          className="h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container pl-3.5 pr-8 font-body text-label-md text-light-on-surface dark:text-dark-on-surface"
        >
          <option value="all">All towns</option>
          {SRI_LANKA_TOWNS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums ml-auto">
          {filteredRequests.length} request
          {filteredRequests.length === 1 ? "" : "s"}
        </span>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-10 text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-4">
            No wanted requests match these filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterTown("all");
              setFilterCategory("all");
            }}
            className="h-9 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-md text-light-primary dark:text-dark-primary"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRequests.map((req) => (
            <WantedCard key={req.id} request={req} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WantedPage(_props: WantedPageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading wanted requests...
        </div>
      }
    >
      <WantedBoardContent />
    </Suspense>
  );
}
