"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND, LANGUAGE_OPTIONS } from "@/data/mockData";
import { useMarketplace } from "@/context/MarketplaceContext";

export interface NavbarProps {
  readonly className?: string;
}

export function Navbar({ className = "" }: NavbarProps) {
  const pathname = usePathname();
  const {
    copy,
    language,
    setLanguage,
    savedIds,
    selectedCity,
    selectedRadius,
    theme,
    toggleTheme,
    currentUser,
    openSignIn,
    signOutDemo,
  } = useMarketplace();

  const radiusLabel =
    selectedRadius === "all" ? "Islandwide" : `${selectedRadius} km`;

  const navLinks = [
    { href: "/", label: copy.browseNav, isActive: pathname === "/" },
    {
      href: "/wanted",
      label: copy.wantedNav,
      isActive: pathname.startsWith("/wanted"),
    },
    {
      href: "/activity",
      label: copy.activityNav,
      isActive: pathname.startsWith("/activity"),
    },
  ];

  return (
    <header
      className={`sticky top-0 z-40 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 ${className}`}
    >
      {/* Desktop Navbar */}
      <div className="hidden md:flex max-w-7xl mx-auto px-6 h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-md"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm transition-transform duration-state-change group-hover:scale-105">
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                volunteer_activism
              </span>
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-title-md text-light-on-surface dark:text-dark-on-surface">
                {BRAND.name}
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {BRAND.taglineDesktop}
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-full font-body text-label-lg whitespace-nowrap transition-colors duration-state-change ${
                  link.isActive
                    ? "bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language selector"
            className="flex items-center rounded-full bg-light-surface-container-low dark:bg-dark-surface-container p-1 border border-light-outline-variant/50 dark:border-dark-outline-variant/60"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-full font-body text-label-md transition-all duration-state-change ${
                    active
                      ? "bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
            className="h-9 w-9 flex items-center justify-center rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[19px]"
              aria-hidden="true"
            >
              {theme === "light" ? "dark_mode" : "light_mode"}
            </span>
          </button>

          {/* Saved Bookmarks */}
          <Link
            href="/activity?tab=saved"
            aria-label={`Saved items (${savedIds.length})`}
            className="relative h-9 w-9 flex items-center justify-center rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[19px]"
              aria-hidden="true"
            >
              bookmark_border
            </span>
            {savedIds.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-mono text-[10px] font-medium tabular-nums">
                {savedIds.length}
              </span>
            )}
          </Link>

          {/* Primary CTA */}
          <Link
            href="/give-away"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg whitespace-nowrap hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container transition-colors duration-state-change shadow-sm"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              add_circle
            </span>
            <span>{copy.giveAwayCta}</span>
          </Link>

          {/* Sign in / User menu */}
          {currentUser ? (
            <button
              type="button"
              onClick={signOutDemo}
              title="Click to sign out of demo account"
              className="inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                account_circle
              </span>
              <span className="max-w-[90px] truncate">
                {currentUser.name.split(" ")[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openSignIn}
              className="inline-flex items-center h-10 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg whitespace-nowrap hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
            >
              {copy.signIn}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Top Bar */}
      <div className="flex md:hidden px-4 h-14 items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shrink-0">
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              volunteer_activism
            </span>
          </span>
          <span className="flex flex-col leading-tight min-w-0">
            <span className="font-display text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
              {BRAND.name}
            </span>
            <span className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {BRAND.taglineMobile}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/#hero-search"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md"
          >
            <span
              className="material-symbols-outlined text-[15px] text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              location_on
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {selectedCity} · {radiusLabel}
            </span>
          </Link>

          <Link
            href="/activity?tab=saved"
            aria-label={`Saved items (${savedIds.length})`}
            className="relative h-9 w-9 flex items-center justify-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              bookmark_border
            </span>
            {savedIds.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-mono text-[10px] font-medium tabular-nums">
                {savedIds.length}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
