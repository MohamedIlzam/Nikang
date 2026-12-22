"use client";

import { useEffect, useState } from "react";
import { SRI_LANKA_TOWNS } from "@/data/mockData";
import { useMarketplace } from "@/context/MarketplaceContext";

export interface OfferItemModalProps {
  readonly className?: string;
}

export function OfferItemModal({ className = "" }: OfferItemModalProps) {
  const {
    activeOfferRequest,
    closeOfferModal,
    submitOffer,
    selectedCity,
  } = useMarketplace();

  const [itemSummary, setItemSummary] = useState<string>("");
  const [town, setTown] = useState<string>(selectedCity);
  const [availability, setAvailability] = useState<string>(
    "Available weekends or evenings"
  );
  const [submitted, setSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (activeOfferRequest) {
      setItemSummary("");
      setTown(activeOfferRequest.town || selectedCity);
      setAvailability("Available weekends or evenings");
      setSubmitted(false);
    }
  }, [activeOfferRequest, selectedCity]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && activeOfferRequest) {
        closeOfferModal();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeOfferRequest, closeOfferModal]);

  if (!activeOfferRequest) return null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeOfferRequest || !itemSummary.trim()) return;
    submitOffer(activeOfferRequest, {
      itemSummary,
      town,
      availability,
    });
    setSubmitted(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/50 dark:bg-dark-surface-container-lowest/75 backdrop-blur-sm ${className}`}
      onClick={closeOfferModal}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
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
              Requested by {activeOfferRequest.requesterName} ·{" "}
              {activeOfferRequest.town}
            </p>
          </div>
          <button
            type="button"
            onClick={closeOfferModal}
            aria-label="Close offer modal"
            className="h-8 w-8 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {submitted ? (
          <div className="rounded-lg bg-success-container dark:bg-dark-primary-container p-5 text-on-success-container dark:text-dark-on-primary-container">
            <div className="flex items-center gap-2 font-title text-title-md mb-1">
              <span className="material-symbols-outlined text-[20px]">
                check_circle
              </span>
              <span>Offer sent to {activeOfferRequest.requesterName}</span>
            </div>
            <p className="font-body text-body-md mb-4">
              Your frontend-only offer is now visible in My Activity and
              Messages so you can review handover details.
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
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="offer-item-summary"
                className="block font-body text-label-md text-light-on-surface dark:text-dark-on-surface mb-1.5"
              >
                Describe the item you can give away
              </label>
              <textarea
                id="offer-item-summary"
                required
                rows={3}
                value={itemSummary}
                onChange={(e) => setItemSummary(e.target.value)}
                placeholder="e.g., Sturdy teak study table in good condition, no drawers missing."
                className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
              />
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
                  required
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary/30"
                />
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
                className="h-10 px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container"
              >
                Send Free Offer
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
