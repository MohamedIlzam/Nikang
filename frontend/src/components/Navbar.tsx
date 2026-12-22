"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { BRAND, LANGUAGE_OPTIONS } from "@/data/mockData";
import { useAuth } from "@/context/AuthContext";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useSearchUi } from "@/context/SearchUiContext";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import type { LanguageCode } from "@/types/marketplace";

export interface NavbarProps {
  readonly className?: string;
}

export function Navbar({ className = "" }: NavbarProps) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [langMenuOpen, setLangMenuOpen] = useState<boolean>(false);
  const [searchPopoverOpen, setSearchPopoverOpen] = useState<boolean>(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const searchPopoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { copy, language, setLanguage, theme, toggleTheme } = usePreferences();
  const { savedIds } = useMarketplaceData();
  const { searchQuery, setSearchQuery, heroSearchOutOfView } = useSearchUi();
  const { currentUser, openSignIn, signOutDemo } = useAuth();

  const showFloatingSearch = pathname === "/" && heroSearchOutOfView;

  useEffect(() => {
    if (!showFloatingSearch) {
      setSearchPopoverOpen(false);
    }
  }, [showFloatingSearch]);

  useEffect(() => {
    if (searchPopoverOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchPopoverOpen]);

  const handleFloatingSearchSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setSearchPopoverOpen(false);
    const target = document.getElementById("all-items");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
      if (
        searchPopoverRef.current &&
        !searchPopoverRef.current.contains(event.target as Node)
      ) {
        setSearchPopoverOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLangMenuOpen(false);
        setSearchPopoverOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const currentLang =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ??
    LANGUAGE_OPTIONS[0];

  const handleCycleLanguage = () => {
    const idx = LANGUAGE_OPTIONS.findIndex((opt) => opt.code === language);
    const next = LANGUAGE_OPTIONS[(idx + 1) % LANGUAGE_OPTIONS.length];
    setLanguage(next.code);
  };

  const handleThemeChange = (next: "light" | "dark") => {
    if (next !== theme) toggleTheme();
  };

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
    {
      href: "/guidelines",
      label: copy.safetyNav,
      isActive: pathname.startsWith("/guidelines"),
    },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 pointer-events-none md:pt-3 md:px-4 transition-all duration-300 ease-out ${className}`}
    >
      {/* Desktop Floating Glass Pill + Round Search Button */}
      <div className="hidden md:flex items-center justify-center gap-2.5 mx-auto w-full max-w-7xl">
        <div
          className={`flex flex-1 pointer-events-auto items-center justify-between gap-4 rounded-full transition-[max-width,background-color,box-shadow,height,padding,border-color] duration-300 ease-out backdrop-blur-xl ${
            scrolled
              ? "max-w-5xl h-[56px] px-4 bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/55 backdrop-saturate-150 border border-light-surface-container-lowest/60 dark:border-dark-outline-variant/60 ring-1 ring-light-primary/10 dark:ring-white/10 shadow-[0_12px_36px_rgba(0,68,76,0.10)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
              : "max-w-7xl h-16 px-6 bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-low/85 border border-light-outline-variant/60 dark:border-dark-outline-variant/70 shadow-sm"
          }`}
        >
          {/* Left: Refined Brand Mark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-full pr-1"
          >
            <img
              src="/icons/nikang.svg"
              alt=""
              aria-hidden="true"
              className="h-9 w-9 rounded-xl shadow-sm transition-transform duration-state-change group-hover:scale-105 group-active:scale-95"
            />
            <span className="font-display text-[17px] font-bold tracking-[-0.02em] text-light-on-surface dark:text-dark-on-surface">
              {BRAND.name}
            </span>
          </Link>

          {/* Center: Clean Nav Links with Spring Sliding Indicator */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-1.5 rounded-full font-body text-label-lg whitespace-nowrap transition-colors duration-state-change ${
                  link.isActive
                    ? "text-light-primary dark:text-dark-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                }`}
              >
                {link.isActive && (
                  <motion.span
                    layoutId="desktop-nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant shadow-sm"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            ))}
          </nav>

          {/* Right: Decluttered Precision Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Trilingual Popover */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                aria-label="Change language"
                className="inline-flex items-center gap-1 h-9 px-2.5 rounded-full border border-light-outline-variant/60 dark:border-dark-outline-variant bg-light-surface-container-lowest/90 dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-light-primary/40 dark:hover:border-dark-primary/40 active:scale-[0.97] transition-all duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  aria-hidden="true"
                >
                  translate
                </span>
                <span className="font-body text-label-md">
                  {currentLang.shortLabel}
                </span>
                <span
                  className={`material-symbols-outlined text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform duration-200 ${
                    langMenuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              <AnimatePresence>
                {langMenuOpen && (
                  <motion.div
                    role="listbox"
                    aria-label="Language options"
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 mt-2 w-36 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant shadow-lg p-1.5 z-50"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => {
                      const active = language === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setLanguage(opt.code as LanguageCode);
                            setLangMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-body text-label-md transition-colors duration-state-change ${
                            active
                              ? "bg-light-surface-variant/70 dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary"
                              : "text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                          }`}
                        >
                          <span>{opt.fullLabel}</span>
                          {active && (
                            <span
                              className="material-symbols-outlined text-[15px]"
                              aria-hidden="true"
                            >
                              check
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Magic UI Animated Theme Toggler */}
            <AnimatedThemeToggler
              theme={theme}
              onThemeChange={handleThemeChange}
              className="h-9 w-9"
            />

            {/* Saved Bookmarks */}
            <Link
              href="/activity?tab=saved"
              aria-label={`Saved items (${savedIds.length})`}
              className="relative h-9 w-9 flex items-center justify-center rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface-container-lowest/90 dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-light-primary/40 dark:hover:border-dark-primary/40 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.94] transition-all duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[19px]"
                aria-hidden="true"
              >
                bookmark_border
              </span>
              {savedIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-mono text-[10px] font-medium tabular-nums shadow-sm">
                  {savedIds.length}
                </span>
              )}
            </Link>

            {/* Interactive Primary CTA */}
            <Link
              href="/give-away"
              className="group relative inline-flex items-center justify-center h-9 px-4 overflow-hidden rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md whitespace-nowrap shadow-sm active:scale-[0.97] transition-all duration-state-change"
            >
              <span className="inline-flex items-center gap-1.5 transition-all duration-300 group-hover:-translate-y-7 group-hover:opacity-0">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-light-secondary-container dark:bg-dark-on-primary shrink-0"
                  aria-hidden="true"
                />
                <span>{copy.giveAwayCta}</span>
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 inline-flex items-center justify-center gap-1 translate-y-7 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container"
              >
                <span>Share Free</span>
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </span>
            </Link>

            {/* Sign in / Demo User */}
            {currentUser ? (
              <button
                type="button"
                onClick={() => void signOutDemo()}
                title="Click to sign out of demo account"
                className="inline-flex items-center gap-1.5 h-9 pl-1 pr-3 rounded-full border border-light-outline-variant/80 dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.97] transition-all"
              >
                <span className="h-7 w-7 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center font-display text-[12px] font-bold">
                  {currentUser.name.charAt(0)}
                </span>
                <span className="max-w-[72px] truncate">
                  {currentUser.name.split(" ")[0]}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openSignIn}
                className="inline-flex items-center h-9 px-3.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-body text-label-md whitespace-nowrap active:scale-[0.97] transition-all duration-state-change"
              >
                {copy.signIn}
              </button>
            )}
          </div>
        </div>

        {/* Separate Round Floating Glass Search Button (outside the main nav pill) */}
        <AnimatePresence>
          {showFloatingSearch && (
            <motion.div
              ref={searchPopoverRef}
              initial={{ opacity: 0, x: 12, scale: 0.85 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 10, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="relative pointer-events-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setSearchPopoverOpen((prev) => !prev)}
                aria-label={
                  searchPopoverOpen ? "Close quick search" : "Open quick search"
                }
                aria-expanded={searchPopoverOpen}
                className="relative h-[56px] w-[56px] rounded-full flex items-center justify-center bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/55 backdrop-blur-xl backdrop-saturate-150 border border-light-surface-container-lowest/60 dark:border-dark-outline-variant/60 ring-1 ring-light-primary/10 dark:ring-white/10 shadow-[0_12px_36px_rgba(0,68,76,0.10)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary hover:border-light-primary/40 dark:hover:border-dark-primary/40 active:scale-95 transition-all duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  aria-hidden="true"
                >
                  {searchPopoverOpen ? "close" : "search"}
                </span>
                {searchQuery && !searchPopoverOpen && (
                  <span
                    className="absolute top-3 right-3 h-2 w-2 rounded-full bg-light-primary dark:bg-dark-primary"
                    aria-hidden="true"
                  />
                )}
              </button>

              <AnimatePresence>
                {searchPopoverOpen && (
                  <motion.form
                    onSubmit={handleFloatingSearchSubmit}
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    aria-label="Quick search free items"
                    className="absolute right-0 mt-2.5 w-[320px] h-[52px] flex items-center gap-2 pl-4 pr-2 rounded-full bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-low/90 backdrop-blur-xl backdrop-saturate-150 border border-light-outline-variant/70 dark:border-dark-outline-variant ring-1 ring-light-primary/10 dark:ring-white/10 shadow-[0_14px_38px_rgba(0,68,76,0.14)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.5)] z-50"
                  >
                    <span
                      className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                      aria-hidden="true"
                    >
                      search
                    </span>
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search free items..."
                      aria-label="Search free items"
                      className="flex-1 min-w-0 border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/80 dark:placeholder:text-dark-on-surface-variant/80 focus:ring-0"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                        className="h-7 w-7 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface shrink-0"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          close
                        </span>
                      </button>
                    )}
                    <button
                      type="submit"
                      aria-label="Go to search results"
                      className="h-9 w-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 active:scale-[0.94] transition-transform"
                    >
                      <span
                        className="material-symbols-outlined text-[18px]"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Frosted Sticky Top Bar */}
      <div className="flex md:hidden pointer-events-auto px-3 h-14 items-center justify-between gap-2 bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-low/85 backdrop-blur-xl border-b border-light-outline-variant/60 dark:border-dark-outline-variant">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <img
            src="/icons/nikang.svg"
            alt=""
            aria-hidden="true"
            className="h-8 w-8 rounded-xl shrink-0 shadow-sm"
          />
          <span className="font-display text-[16px] font-bold tracking-[-0.02em] text-light-on-surface dark:text-dark-on-surface truncate">
            {BRAND.name}
          </span>
        </Link>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCycleLanguage}
            aria-label={`Switch language (current: ${currentLang.fullLabel})`}
            className="h-11 min-w-[44px] px-2 rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface-container-lowest/90 dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-[11px] font-semibold active:scale-[0.95] transition-transform"
          >
            {currentLang.shortLabel}
          </button>

          <AnimatedThemeToggler
            theme={theme}
            onThemeChange={handleThemeChange}
            className="h-11 w-11"
          />
        </div>
      </div>
    </header>
  );
}
