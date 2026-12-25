"use client";

import { useEffect, useState } from "react";
import { SRI_LANKA_TOWNS } from "@/data/mockData";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { useSearchUi } from "@/context/SearchUiContext";
import {
  validateOfferInput,
  type OfferValidationField,
} from "@/lib/validation/schemas";

export interface OfferItemModalProps {
  readonly className?: string;
}

function resolveValidTown(candidate: string | undefined): string {
  if (candidate && SRI_LANKA_TOWNS.includes(candidate)) {
    return candidate;
  }
  return SRI_LANKA_TOWNS[0];
}

export function OfferItemModal({ className = "" }: OfferItemModalProps) {
  const { activeOfferRequest, closeOfferModal, selectedCity } = useSearchUi();
  const { submitOffer } = useMarketplaceData();

  const [itemSummary, setItemSummary] = useState<string>("");
  const [town, setTown] = useState<string>(resolveValidTown(selectedCity));
  const [availability, setAvailability] = useState<string>(
    "Available weekends or evenings"
  );
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<OfferValidationField, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (activeOfferRequest) {
      setItemSummary("");
      setTown(resolveValidTown(activeOfferRequest.town || selectedCity));
      setAvailability("Available weekends or evenings");
      setFieldErrors({});
      setSubmitError(null);
      setIsSubmitting(false);
      setSubmitted(false);
    }
  }, [activeOfferRequest, selectedCity]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeOfferRequest || isSubmitting) return;

    const input = { itemSummary, town, availability };
    const validation = validateOfferInput(input, SRI_LANKA_TOWNS);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await submitOffer(activeOfferRequest, input);
      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not send offer. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ModalDialog
      open={Boolean(activeOfferRequest)}
      onClose={closeOfferModal}
      labelledBy="offer-modal-title"
      maxWidthClassName="max-w-lg"
      className={className}
    >
      {activeOfferRequest && (
        <>
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="font-body text-label-md text-light-secondary dark:text-dark-secondary mb-1">
                Offer a free item
              </p>
              <h2
                id="offer-modal-title"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                {activeOfferRequest.title}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Requested by {activeOfferRequest.requester.displayName} ·{" "}
                {activeOfferRequest.town}
              </p>
            </div>
            <button
              type="button"
              onClick={closeOfferModal}
              aria-label="Close offer modal"
              className="h-8 w-8 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-[20px]">
                close
              </span>
            </button>
          </div>

          {submitted ? (
            <div className="rounded-lg bg-success-container dark:bg-dark-primary-container p-5 text-on-success-container dark:text-dark-on-primary-container">
              <div className="flex items-center gap-2 font-title text-title-md mb-1">
                <span className="material-symbols-outlined text-[20px]">
                  check_circle
                </span>
                <span>
                  Offer sent to {activeOfferRequest.requester.displayName}
                </span>
              </div>
              <p className="font-body text-body-md mb-4">
                Your offer is now visible in My Activity and Messages so you can
                review handover details.
              </p>
              <button
                type="button"
                onClick={closeOfferModal}
                className="h-10 px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {submitError && (
                <p
                  role="alert"
                  className="rounded-lg bg-urgent-container/50 dark:bg-dark-secondary-container/30 px-3.5 py-2.5 font-body text-body-md text-urgent dark:text-dark-secondary"
                >
                  {submitError}
                </p>
              )}

              <div>
                <label
                  htmlFor="offer-item-summary"
                  className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
                >
                  Describe the item you can give away
                </label>
                <textarea
                  id="offer-item-summary"
                  rows={3}
                  value={itemSummary}
                  onChange={(e) => {
                    setItemSummary(e.target.value);
                    if (fieldErrors.itemSummary) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        itemSummary: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.itemSummary)}
                  placeholder="e.g., Sturdy teak study table in good condition, no drawers missing."
                  className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                />
                {fieldErrors.itemSummary && (
                  <p className="mt-1 font-body text-[12px] text-urgent dark:text-dark-secondary">
                    {fieldErrors.itemSummary}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-town"
                    className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
                  >
                    Pickup town
                  </label>
                  <select
                    id="offer-town"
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
                    htmlFor="offer-availability"
                    className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
                  >
                    Handover window
                  </label>
                  <input
                    id="offer-availability"
                    type="text"
                    value={availability}
                    onChange={(e) => {
                      setAvailability(e.target.value);
                      if (fieldErrors.availability) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          availability: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.availability)}
                    className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                  />
                  {fieldErrors.availability && (
                    <p className="mt-1 font-body text-[12px] text-urgent dark:text-dark-secondary">
                      {fieldErrors.availability}
                    </p>
                  )}
                </div>
              </div>

              <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-success dark:text-dark-primary">
                  verified
                </span>
                Reminder: All offers on Nikang must be 100% free with no fees or
                barter conditions.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeOfferModal}
                  className="h-10 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-10 px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container disabled:opacity-60"
                >
                  {isSubmitting ? "Sending..." : "Send Free Offer"}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </ModalDialog>
  );
}
