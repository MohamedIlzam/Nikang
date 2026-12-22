"use client";

import Link from "next/link";
import { BRAND, LANGUAGE_OPTIONS } from "@/data/mockData";
import { useMarketplace } from "@/context/MarketplaceContext";

export interface FooterProps {
  readonly className?: string;
}

export function Footer({ className = "" }: FooterProps) {
  const { copy, language, setLanguage } = useMarketplace();

  return (
    <footer
      className={`border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low/70 dark:bg-dark-surface-container-low/80 pb-20 md:pb-0 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <p className="font-display text-title-md text-light-on-surface dark:text-dark-on-surface">
            {BRAND.footerTitle}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {copy.footerTagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <Link
            href="/guidelines#safety"
            className="hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-state-change"
          >
            Collection Safety
          </Link>
          <Link
            href="/guidelines"
            className="hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-state-change"
          >
            Community Guidelines
          </Link>
          <div className="flex items-center gap-2">
            {LANGUAGE_OPTIONS.map((opt, idx) => (
              <span key={opt.code} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span aria-hidden="true" className="opacity-50">
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`transition-colors duration-state-change ${
                    language === opt.code
                      ? "text-light-primary dark:text-dark-primary font-semibold"
                      : "hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  }`}
                >
                  {opt.fullLabel}
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
