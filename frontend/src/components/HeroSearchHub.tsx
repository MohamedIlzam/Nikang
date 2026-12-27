"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  POPULAR_SEARCHES,
  RADIUS_OPTIONS,
  RECENT_SEARCHES,
  SRI_LANKA_TOWNS,
} from "@/data/mockData";
import { usePreferences } from "@/context/PreferencesContext";
import { useSearchUi } from "@/context/SearchUiContext";
import { useSearchSuggestions } from "@/hooks/useSearchSuggestions";
import { Highlighter } from "@/components/ui/highlighter";
import { Marquee } from "@/components/ui/marquee";
import { BlurFade } from "@/components/ui/blur-fade";
import type { RadiusOption } from "@/types/marketplace";

const HERO_SLIDES: readonly {
  readonly src: string;
  readonly alt: string;
  readonly label: string;
}[] = [
  {
    src: "/images/books.png",
    alt: "Books and study materials shared free across Sri Lanka",
    label: "Books & education",
  },
  {
    src: "/images/hero_giveaway_box.jpg",
    alt: "Open box of everyday household items ready to give away for free in Sri Lanka",
    label: "Everyday sharing",
  },
  {
    src: "/images/hero_repairable_diy.jpg",
    alt: "Weathered bicycle wheel, brass tool, and wooden stool ready for repair",
    label: "Repairable & DIY",
  },
];

export interface HeroSearchHubProps {
  readonly searchQuery: string;
  readonly onSearchQueryChange: (value: string) => void;
  readonly onSearchSubmit: () => void;
  readonly selectedCity: string;
  readonly onCityChange: (city: string) => void;
  readonly selectedRadius: RadiusOption;
  readonly onRadiusChange: (radius: RadiusOption) => void;
}

export function HeroSearchHub({
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  selectedCity,
  onCityChange,
  selectedRadius,
  onRadiusChange,
}: HeroSearchHubProps) {
  const { copy, language } = usePreferences();
  const { setHeroSearchOutOfView } = useSearchUi();
  const searchBarObserverRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const {
    isOpen,
    containerRef,
    openSuggestions,
    handleSelectSuggestion,
  } = useSearchSuggestions((query) => {
    onSearchQueryChange(query);
    onSearchSubmit();
  });

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  useEffect(() => {
    const el = searchBarObserverRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroSearchOutOfView(!entry.isIntersecting);
      },
      {
        threshold: 0,
        rootMargin: "-76px 0px 0px 0px",
      }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      setHeroSearchOutOfView(false);
    };
  }, [setHeroSearchOutOfView]);

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearchSubmit();
  }

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <div className="-mt-14 md:-mt-20">
      {/* Full-Bleed Crossfading Background Hero (sits behind navbar, headline, and search bar) */}
      <section
        id="hero-search"
        className="relative overflow-hidden bg-dark-background"
      >
        {/* Crossfading background photo layer */}
        <div className="absolute inset-0">
          <AnimatePresence mode="sync">
            <motion.img
              key={currentSlide.src}
              src={currentSlide.src}
              alt={currentSlide.alt}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </AnimatePresence>

          {/* Calibrated deep-teal & charcoal readability scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-light-primary/75 via-dark-background/55 to-dark-background/80"
          />
        </div>

        {/* Foreground Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 pt-24 pb-10 md:pt-36 md:pb-14">
          {/* Quiet Zero-cost Eyebrow */}
          <BlurFade duration={0.32} offset={6}>
            <div className="inline-flex items-center gap-2 font-body text-label-md text-white/95 mb-5">
              <span
                className="h-2 w-2 rounded-full bg-dark-primary shrink-0"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{copy.badgeDesktop}</span>
              <span className="sm:hidden">{copy.badgeMobile}</span>
            </div>
          </BlurFade>

          {/* Full-Width Display Headline */}
          <BlurFade duration={0.42} delay={0.05} offset={8}>
            {language === "en" ? (
              <h1 className="font-display text-[clamp(2.25rem,5vw,4.25rem)] font-bold leading-[1.06] tracking-[-0.035em] text-white mb-5 drop-shadow-sm">
                Share what you don&apos;t need.
                <br className="hidden md:block" /> Find what{" "}
                <Highlighter
                  action="underline"
                  color="#FFA038"
                  strokeWidth={3.5}
                  iterations={2}
                  padding={3}
                >
                  helps today.
                </Highlighter>
              </h1>
            ) : (
              <h1 className="font-display text-[clamp(1.9rem,4vw,3.35rem)] font-bold leading-[1.2] tracking-[-0.025em] text-white mb-5 max-w-5xl drop-shadow-sm">
                <Highlighter
                  action="underline"
                  color="#FFA038"
                  strokeWidth={3}
                  iterations={1}
                  padding={3}
                >
                  {copy.heroTitle}
                </Highlighter>
              </h1>
            )}
          </BlurFade>

          {/* Asymmetric Sub-Row: Subtitle + Quiet Wanted Prompt */}
          <BlurFade duration={0.42} delay={0.1} offset={8}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-end mb-7 md:mb-8">
              <p className="lg:col-span-7 font-body text-body-md md:text-body-lg text-white/85 max-w-[60ch] leading-relaxed">
                {copy.heroSubtitle}
              </p>

              <div className="lg:col-span-5 flex flex-wrap items-center gap-2 lg:justify-end font-body text-body-md text-white/85">
                <span>{copy.cantFind}</span>
                <Link
                  href="/wanted?new=1"
                  className="inline-flex items-center gap-1.5 font-body text-label-lg text-dark-secondary hover:underline whitespace-nowrap"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    aria-hidden="true"
                  >
                    campaign
                  </span>
                  <span>{copy.createWantedCta}</span>
                </Link>
              </div>
            </div>
          </BlurFade>

          {/* Mobile Compact Search Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="md:hidden flex items-center gap-2 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface-container/95 backdrop-blur-md border border-white/40 dark:border-dark-outline-variant pl-4 pr-1.5 py-1.5 shadow-xl"
          >
            <span
              className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder={copy.searchPlaceholderMobile}
              aria-label="Search free items"
              className="flex-1 min-w-0 border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/80 dark:placeholder:text-dark-on-surface-variant/80 focus:ring-0"
            />
            <button
              type="submit"
              aria-label="Search"
              className="h-11 w-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 active:translate-y-[1px] transition-transform duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
          </form>

          {/* Desktop Full-Width Architectural Search Bar */}
          <div ref={searchBarObserverRef}>
            <BlurFade duration={0.45} delay={0.14} offset={8}>
              <div ref={containerRef} className="hidden md:block relative">
                <form
                  onSubmit={handleFormSubmit}
                  className="flex items-center h-14 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface-container/95 backdrop-blur-md border border-white/40 dark:border-dark-outline-variant pl-6 pr-2.5 shadow-xl focus-within:ring-2 focus-within:ring-dark-primary/50 transition-all duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-[21px] text-light-on-surface-variant dark:text-dark-on-surface-variant mr-3.5 shrink-0"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="text"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-controls="desktop-search-suggestions"
                    value={searchQuery}
                    onFocus={openSuggestions}
                    onChange={(e) => onSearchQueryChange(e.target.value)}
                    placeholder={copy.searchPlaceholderDesktop}
                    aria-label="Search free items and wanted requests"
                    aria-expanded={isOpen}
                    className="flex-1 min-w-0 border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/80 dark:placeholder:text-dark-on-surface-variant/80 focus:ring-0"
                  />

                  <div className="h-7 w-px bg-light-outline-variant/70 dark:bg-dark-outline-variant mx-4 shrink-0" />

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                    <label htmlFor="desktop-city" className="sr-only">
                      Location
                    </label>
                    <select
                      id="desktop-city"
                      value={selectedCity}
                      onChange={(e) => onCityChange(e.target.value)}
                      className="border-0 bg-transparent py-1 pl-0 pr-7 font-body text-label-lg text-light-on-surface dark:text-dark-on-surface focus:ring-0 cursor-pointer"
                    >
                      <option
                        value="All"
                        className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                      >
                        All
                      </option>
                      {SRI_LANKA_TOWNS.map((town) => (
                        <option
                          key={town}
                          value={town}
                          className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                        >
                          {town}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="h-7 w-px bg-light-outline-variant/70 dark:bg-dark-outline-variant mx-3 shrink-0" />

                  <div className="shrink-0 mr-3">
                    <label htmlFor="desktop-radius" className="sr-only">
                      Search radius
                    </label>
                    <select
                      id="desktop-radius"
                      value={selectedRadius}
                      onChange={(e) =>
                        onRadiusChange(e.target.value as RadiusOption)
                      }
                      className="border-0 bg-transparent py-1 pl-1 pr-7 font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant focus:ring-0 cursor-pointer"
                    >
                      {RADIUS_OPTIONS.map((opt) => (
                        <option
                          key={opt.value}
                          value={opt.value}
                          className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                        >
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="h-10 px-7 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container active:translate-y-[1px] transition-all duration-state-change shrink-0"
                  >
                    {copy.searchButton}
                  </button>
                </form>

                {isOpen && (
                  <div
                    id="desktop-search-suggestions"
                    role="region"
                    aria-label="Search suggestions"
                    className="absolute left-0 right-0 mt-2 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container shadow-xl p-4 text-left z-20"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
                          Recent searches
                        </p>
                        <ul className="flex flex-col gap-1">
                          {RECENT_SEARCHES.map((item) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectSuggestion(item.query)
                                }
                                className="w-full text-left px-3 py-2 rounded-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high flex items-center gap-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change"
                              >
                                <span
                                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                                  aria-hidden="true"
                                >
                                  {item.icon}
                                </span>
                                <span>{item.query}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
                          Popular in Sri Lanka
                        </p>
                        <ul className="flex flex-col gap-1">
                          {POPULAR_SEARCHES.map((item) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectSuggestion(item.query)
                                }
                                className="w-full text-left px-3 py-2 rounded-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high flex items-center gap-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change"
                              >
                                <span
                                  className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                                  aria-hidden="true"
                                >
                                  {item.icon}
                                </span>
                                <span>{item.query}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </BlurFade>
          </div>

          {/* Minimal Slide Indicators */}
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="mt-6 md:mt-8 flex items-center justify-end gap-2"
            aria-label="Hero background slide controls"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show slide ${idx + 1}: ${slide.label}`}
                  aria-pressed={isActive}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-8 bg-light-secondary-container"
                      : "w-3 bg-white/45 hover:bg-white/75"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Mobile Location & Radius Bar (replaces rotating town marquee on mobile) */}
      <div className="flex md:hidden items-center justify-between gap-2 px-4 py-2 border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50 bg-light-surface-container-lowest/85 dark:bg-dark-surface-container/70">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <span
            className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0"
            aria-hidden="true"
          >
            location_on
          </span>
          <label htmlFor="mobile-city" className="sr-only">
            Location
          </label>
          <select
            id="mobile-city"
            value={selectedCity}
            onChange={(e) => onCityChange(e.target.value)}
            className="w-full min-w-0 border-0 bg-transparent py-1 pl-0 pr-7 font-body text-label-lg text-light-on-surface dark:text-dark-on-surface focus:ring-0 cursor-pointer"
          >
            <option
              value="All"
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
            >
              All Sri Lanka
            </option>
            {SRI_LANKA_TOWNS.map((town) => (
              <option
                key={town}
                value={town}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
              >
                {town}
              </option>
            ))}
          </select>
        </div>

        <div className="h-5 w-px bg-light-outline-variant/70 dark:bg-dark-outline-variant shrink-0" />

        <div className="shrink-0">
          <label htmlFor="mobile-radius" className="sr-only">
            Search radius
          </label>
          <select
            id="mobile-radius"
            value={selectedRadius}
            onChange={(e) => onRadiusChange(e.target.value as RadiusOption)}
            className="border-0 bg-transparent py-1 pl-1 pr-7 font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant focus:ring-0 cursor-pointer"
          >
            {RADIUS_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop Perpetual Town Marquee */}
      <div className="hidden md:block relative border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50 bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/50 py-1.5">
        <Marquee
          pauseOnHover
          repeat={3}
          className="[--duration:40s] [--gap:1.5rem] p-1"
        >
          {SRI_LANKA_TOWNS.map((town) => {
            const active = selectedCity === town;
            return (
              <button
                key={town}
                type="button"
                onClick={() => onCityChange(town)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-body text-label-md whitespace-nowrap transition-colors duration-state-change ${
                  active
                    ? "bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-light-secondary dark:bg-dark-secondary shrink-0"
                  aria-hidden="true"
                />
                <span>{town}</span>
              </button>
            );
          })}
        </Marquee>
      </div>
    </div>
  );
}
