"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CATEGORIES,
  SAMPLE_ITEM_IMAGES,
  SRI_LANKA_TOWNS,
} from "@/data/mockData";
import { getRuntimeConfig } from "@/config/env";
import { useAuth } from "@/context/AuthContext";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useSearchUi } from "@/context/SearchUiContext";
import { mediaService } from "@/services/mediaService";
import { getCategoryLabel } from "@/i18n/translations";
import { buildDeadlineIsoFromPreset } from "@/lib/date";
import { CONDITION_LABELS } from "@/lib/domain/listingTransitions";
import { getLastPersistenceError } from "@/mocks/mockStore";
import {
  VALIDATION_LIMITS,
  validateImageFile,
  validateListingInput,
  type ListingValidationField,
} from "@/lib/validation/schemas";
import type {
  CreateListingImageInput,
  DeadlinePreset,
  ListingCategory,
  ListingCondition,
} from "@/types/marketplace";

export interface GiveAwayPageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

const CONDITIONS: readonly ListingCondition[] = [
  "LIKE_NEW",
  "GOOD",
  "FAIR",
  "REPAIRABLE",
];

const URGENT_PRESETS: readonly {
  readonly value: Exclude<DeadlinePreset, "none">;
  readonly label: string;
}[] = [
  { value: "8h", label: "Within 8 hours (Today)" },
  { value: "24h", label: "Within 24 hours (Tomorrow)" },
  { value: "48h", label: "Within 48 hours" },
];

function resolveValidTown(candidate: string): string {
  return SRI_LANKA_TOWNS.includes(candidate) ? candidate : SRI_LANKA_TOWNS[0];
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image preview."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read selected image."));
    reader.readAsDataURL(file);
  });
}

const IMAGE_COMPRESSION_THRESHOLD_BYTES = 350 * 1024;
const IMAGE_MAX_DIMENSION_PX = 1280;

/**
 * Downscales large uploaded photos in mock mode so they fit reliably inside browser
 * localStorage quotas. Falls back cleanly to the raw Data URL if Canvas is unavailable.
 */
async function prepareImageDataUrl(file: File): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (
    file.size <= IMAGE_COMPRESSION_THRESHOLD_BYTES ||
    typeof document === "undefined"
  ) {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      try {
        const largestSide = Math.max(image.width, image.height);
        const scale =
          largestSide > IMAGE_MAX_DIMENSION_PX
            ? IMAGE_MAX_DIMENSION_PX / largestSide
            : 1;
        const targetWidth = Math.max(1, Math.round(image.width * scale));
        const targetHeight = Math.max(1, Math.round(image.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const context = canvas.getContext("2d");
        if (!context) {
          resolve(rawDataUrl);
          return;
        }
        context.drawImage(image, 0, 0, targetWidth, targetHeight);
        const compressed = canvas.toDataURL("image/jpeg", 0.82);
        resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
      } catch {
        resolve(rawDataUrl);
      }
    };
    image.onerror = () => resolve(rawDataUrl);
    image.src = rawDataUrl;
  });
}

export default function GiveAwayPage(_props: GiveAwayPageProps) {
  const router = useRouter();
  const { language } = usePreferences();
  const { selectedCity } = useSearchUi();
  const { addItem } = useMarketplaceData();
  const { currentUser, openSignIn } = useAuth();
  const isApiMode = getRuntimeConfig().dataMode === "api";

  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<ListingCategory>("electronics");
  const [condition, setCondition] = useState<ListingCondition>("GOOD");
  const [town, setTown] = useState<string>(() => resolveValidTown(selectedCity));
  const [isUrgent, setIsUrgent] = useState<boolean>(false);
  const [deadlinePreset, setDeadlinePreset] =
    useState<Exclude<DeadlinePreset, "none">>("24h");
  const [description, setDescription] = useState<string>("");
  const [pickupNotes, setPickupNotes] = useState<string>("");
  const [handoverSpot, setHandoverSpot] = useState<string>("");
  const [images, setImages] = useState<readonly CreateListingImageInput[]>(() =>
    isApiMode
      ? []
      : [{ url: SAMPLE_ITEM_IMAGES[0].url, alt: SAMPLE_ITEM_IMAGES[0].label }]
  );
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<ListingValidationField, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const selectableCategories = CATEGORIES.filter(
    (c): c is { readonly id: ListingCategory; readonly icon: string } =>
      c.id !== "all"
  );

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file, images.length);
    if (validationError) {
      setImageError(validationError);
      return;
    }

    setImageError(null);
    setIsUploadingImage(true);
    try {
      if (isApiMode) {
        if (!currentUser) {
          openSignIn();
          setImageError("Please sign in before uploading photos.");
          return;
        }
        const uploaded = await mediaService.uploadListingImage(file);
        setImages((prev) => [...prev, uploaded]);
      } else {
        const dataUrl = await prepareImageDataUrl(file);
        setImages((prev) => [
          { url: dataUrl, alt: file.name.replace(/\.[^.]+$/, "") },
          ...prev,
        ]);
      }
      setFieldErrors((prev) => ({ ...prev, images: undefined }));
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : "Could not load selected image."
      );
    } finally {
      setIsUploadingImage(false);
    }
  }

  function handleSelectSample(url: string, label: string) {
    setImageError(null);
    setImages((prev) => {
      if (prev.some((img) => img.url === url)) return prev;
      if (prev.length >= VALIDATION_LIMITS.maxImages) {
        return [{ url, alt: label }, ...prev.slice(0, VALIDATION_LIMITS.maxImages - 1)];
      }
      return [{ url, alt: label }, ...prev];
    });
    setFieldErrors((prev) => ({ ...prev, images: undefined }));
  }

  function handleRemoveImage(url: string) {
    setImages((prev) => prev.filter((img) => img.url !== url));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const deadlineAt = isUrgent
      ? buildDeadlineIsoFromPreset(deadlinePreset)
      : null;

    const input = {
      title,
      description,
      category,
      condition,
      town,
      isUrgent,
      deadlineAt,
      pickupNotes,
      handoverSpot,
      images,
    };

    const validation = validateListingInput(input, SRI_LANKA_TOWNS);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const created = await addItem(input);
      if (getLastPersistenceError() === "QUOTA_EXCEEDED") {
        setImageError(
          "Listing published for this session, but browser storage is full so large photos may not persist after reloading."
        );
      }
      router.push(`/items/${created.id}`);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to publish listing right now. Please try again."
      );
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-10 pb-24 md:pb-12">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container font-body text-label-md mb-3">
          <span className="material-symbols-outlined text-[15px]">
            volunteer_activism
          </span>
          <span>100% Free Listing · No money allowed</span>
        </span>
        <h1 className="font-display text-headline-lg md:text-display-lg text-light-on-surface dark:text-dark-on-surface">
          Give Away an Item
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Pass something useful to a neighbour, student, or family in Sri Lanka.
          Listings stay live in this frontend-first preview immediately after
          publishing.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant p-6 md:p-8 shadow-sm flex flex-col gap-6"
      >
        {submitError && (
          <p
            role="alert"
            className="rounded-lg bg-urgent-container/50 dark:bg-dark-secondary-container/30 px-4 py-3 font-body text-body-md text-urgent dark:text-dark-secondary"
          >
            {submitError}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label
              htmlFor="give-title"
              className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
            >
              Item title
            </label>
            <input
              id="give-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.title)}
              placeholder='e.g., 12" Table Fan or A/L Physics Past Papers'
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
              htmlFor="give-category"
              className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
            >
              Category
            </label>
            <select
              id="give-category"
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

          <div>
            <label
              htmlFor="give-town"
              className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
            >
              Pickup town
            </label>
            <select
              id="give-town"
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
            {fieldErrors.town && (
              <p className="mt-1 font-body text-[12px] text-urgent dark:text-dark-secondary">
                {fieldErrors.town}
              </p>
            )}
          </div>
        </div>

        {/* Condition selector */}
        <div>
          <span className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-2">
            Condition
          </span>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map((cond) => {
              const active = condition === cond;
              return (
                <button
                  key={cond}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCondition(cond)}
                  className={`h-9 px-4 rounded-full font-body text-label-md transition-colors duration-state-change ${
                    active
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                  }`}
                >
                  {CONDITION_LABELS[cond]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Urgent pickup toggle */}
        <div className="rounded-lg bg-urgent-container/45 dark:bg-dark-secondary-container/25 border border-light-secondary-container/40 dark:border-dark-secondary/40 p-4 flex flex-col gap-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isUrgent}
              onChange={(e) => setIsUrgent(e.target.checked)}
              className="mt-0.5 rounded border-light-outline-variant text-light-secondary focus:ring-light-secondary/40"
            />
            <div>
              <span className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Mark as urgent pickup (needs collection within 48 hours)
              </span>
              <span className="block font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Deadlines are displayed in Sri Lanka Standard Time (Asia/Colombo).
              </span>
            </div>
          </label>
          {isUrgent && (
            <div className="flex flex-col gap-1.5 sm:max-w-xs">
              <label
                htmlFor="give-deadline-preset"
                className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Pickup deadline window
              </label>
              <select
                id="give-deadline-preset"
                value={deadlinePreset}
                onChange={(e) =>
                  setDeadlinePreset(
                    e.target.value as Exclude<DeadlinePreset, "none">
                  )
                }
                className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
              >
                {URGENT_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
              {fieldErrors.deadlineAt && (
                <p className="font-body text-[12px] text-urgent dark:text-dark-secondary">
                  {fieldErrors.deadlineAt}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Description & Pickup details */}
        <div>
          <label
            htmlFor="give-description"
            className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
          >
            Description
          </label>
          <textarea
            id="give-description"
            rows={4}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (fieldErrors.description) {
                setFieldErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            aria-invalid={Boolean(fieldErrors.description)}
            placeholder="Describe what is included, any minor wear or repairs needed, and why you're sharing it."
            className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
          />
          {fieldErrors.description && (
            <p className="mt-1 font-body text-[12px] text-urgent dark:text-dark-secondary">
              {fieldErrors.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="give-handover"
              className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
            >
              Suggested public handover spot (private until accepted)
            </label>
            <input
              id="give-handover"
              type="text"
              value={handoverSpot}
              onChange={(e) => setHandoverSpot(e.target.value)}
              placeholder="e.g., Peradeniya bus stand or junction"
              className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
            />
            {fieldErrors.handoverSpot && (
              <p className="mt-1 font-body text-[12px] text-urgent dark:text-dark-secondary">
                {fieldErrors.handoverSpot}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="give-pickup-notes"
              className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
            >
              Preferred pickup time (optional)
            </label>
            <input
              id="give-pickup-notes"
              type="text"
              value={pickupNotes}
              onChange={(e) => setPickupNotes(e.target.value)}
              placeholder="e.g., Weekday evenings after 5:00 PM"
              className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
            />
            {fieldErrors.pickupNotes && (
              <p className="mt-1 font-body text-[12px] text-urgent dark:text-dark-secondary">
                {fieldErrors.pickupNotes}
              </p>
            )}
          </div>
        </div>

        {/* Multi-photo selection (persisted as Data URLs in mock mode) */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                Item photos ({images.length}/{VALIDATION_LIMITS.maxImages})
              </span>
              <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                JPEG, PNG, or WebP · Max 5 MB per photo. First photo is the cover.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high font-body text-label-md text-light-primary dark:text-dark-primary cursor-pointer">
              <span className="material-symbols-outlined text-[16px]">
                upload
              </span>
              <span>{isUploadingImage ? "Uploading..." : "Add photo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isUploadingImage}
                onChange={(e) => void handleFileChange(e)}
                className="sr-only"
              />
            </label>
          </div>

          {(imageError || fieldErrors.images) && (
            <p
              role="alert"
              className="font-body text-[12px] text-urgent dark:text-dark-secondary"
            >
              {imageError ?? fieldErrors.images}
            </p>
          )}

          {images.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              {images.map((img, idx) => (
                <div
                  key={`${img.url.slice(0, 32)}-${idx}`}
                  className="relative h-20 w-20 rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container"
                >
                  <img
                    src={img.url}
                    alt={img.alt || `Listing photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.url)}
                    aria-label={`Remove photo ${idx + 1}`}
                    className="absolute top-1 right-1 h-5 w-5 rounded-full bg-dark-background/80 text-white flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[13px]">
                      close
                    </span>
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-0 inset-x-0 bg-dark-background/70 text-white font-body text-[9px] text-center py-0.5">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {!isApiMode && (
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {SAMPLE_ITEM_IMAGES.map((sample) => {
                const selected = images.some((img) => img.url === sample.url);
                return (
                  <button
                    key={sample.url}
                    type="button"
                    onClick={() => handleSelectSample(sample.url, sample.label)}
                    aria-label={`Use sample photo: ${sample.label}`}
                    className={`relative aspect-square rounded-md overflow-hidden border-2 transition-transform ${
                      selected
                        ? "border-light-primary dark:border-dark-primary scale-[1.03]"
                        : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={sample.url}
                      alt={sample.label}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            href="/guidelines"
            className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
          >
            Review Community Guidelines
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center h-11 px-5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-lg"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 px-7 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors disabled:opacity-60"
            >
              {isSubmitting ? "Publishing..." : "Publish Free Item"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
