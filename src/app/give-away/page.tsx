"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CATEGORIES,
  SAMPLE_ITEM_IMAGES,
  SRI_LANKA_TOWNS,
} from "@/data/mockData";
import { useMarketplace } from "@/context/MarketplaceContext";
import type { CategoryId, ItemCondition } from "@/types/marketplace";

export interface GiveAwayPageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

const CONDITIONS: readonly ItemCondition[] = [
  "Like New",
  "Good",
  "Fair",
  "Repairable",
];

export default function GiveAwayPage(_props: GiveAwayPageProps) {
  const router = useRouter();
  const { addItem, selectedCity } = useMarketplace();

  const [title, setTitle] = useState<string>("");
  const [category, setCategory] =
    useState<Exclude<CategoryId, "all">>("electronics");
  const [condition, setCondition] = useState<ItemCondition>("Good");
  const [town, setTown] = useState<string>(selectedCity);
  const [isUrgent, setIsUrgent] = useState<boolean>(false);
  const [deadlineLabel, setDeadlineLabel] = useState<string>("Collect Today");
  const [description, setDescription] = useState<string>("");
  const [pickupNotes, setPickupNotes] = useState<string>("");
  const [handoverSpot, setHandoverSpot] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState<string>(
    SAMPLE_ITEM_IMAGES[0].url
  );
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (uploadedPreview) {
        URL.revokeObjectURL(uploadedPreview);
      }
    };
  }, [uploadedPreview]);

  const selectableCategories = CATEGORIES.filter(
    (c): c is { id: Exclude<CategoryId, "all">; label: string; icon: string } =>
      c.id !== "all"
  );

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (uploadedPreview) {
      URL.revokeObjectURL(uploadedPreview);
    }
    const url = URL.createObjectURL(file);
    setUploadedPreview(url);
    setSelectedImage(url);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const created = addItem({
      title,
      description,
      category,
      condition,
      town,
      isUrgent,
      deadlineLabel: isUrgent ? deadlineLabel : undefined,
      pickupNotes,
      handoverSpot,
      imageUrl: selectedImage,
    });
    router.push(`/items/${created.id}`);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-10">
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
        className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant p-6 md:p-8 shadow-sm flex flex-col gap-6"
      >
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
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder='e.g., 12" Table Fan or A/L Physics Past Papers'
              className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
            />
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
              onChange={(e) =>
                setCategory(e.target.value as Exclude<CategoryId, "all">)
              }
              className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
            >
              {selectableCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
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
                  {cond}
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
                Ideal when moving out of a hostel, clearing a room, or leaving
                town.
              </span>
            </div>
          </label>
          {isUrgent && (
            <input
              type="text"
              value={deadlineLabel}
              onChange={(e) => setDeadlineLabel(e.target.value)}
              placeholder="e.g., Collect Today or Collect by Dec 24"
              aria-label="Collection deadline"
              className="w-full sm:max-w-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
            />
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
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what is included, any minor wear or repairs needed, and why you're sharing it."
            className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="give-handover"
              className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
            >
              Suggested public handover spot (optional)
            </label>
            <input
              id="give-handover"
              type="text"
              value={handoverSpot}
              onChange={(e) => setHandoverSpot(e.target.value)}
              placeholder="e.g., Peradeniya bus stand or junction"
              className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
            />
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
          </div>
        </div>

        {/* Photo selection */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
              Item photo (upload your own or pick a sample)
            </span>
            <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high font-body text-label-md text-light-primary dark:text-dark-primary cursor-pointer">
              <span className="material-symbols-outlined text-[16px]">
                upload
              </span>
              <span>Upload photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {uploadedPreview && (
              <button
                type="button"
                onClick={() => setSelectedImage(uploadedPreview)}
                className={`relative aspect-square rounded-md overflow-hidden border-2 ${
                  selectedImage === uploadedPreview
                    ? "border-light-primary dark:border-dark-primary"
                    : "border-transparent"
                }`}
              >
                <img
                  src={uploadedPreview}
                  alt="Uploaded preview"
                  className="w-full h-full object-cover"
                />
              </button>
            )}
            {SAMPLE_ITEM_IMAGES.map((sample) => (
              <button
                key={sample.url}
                type="button"
                onClick={() => setSelectedImage(sample.url)}
                aria-label={`Use sample photo: ${sample.label}`}
                className={`relative aspect-square rounded-md overflow-hidden border-2 transition-transform ${
                  selectedImage === sample.url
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
            ))}
          </div>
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
              className="h-11 px-7 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors"
            >
              Publish Free Item
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
