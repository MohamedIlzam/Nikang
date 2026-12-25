"use client";

import { useCallback, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    ready?: Promise<void>;
    finished?: Promise<void>;
  };
};

export interface AnimatedThemeTogglerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  readonly theme: "light" | "dark";
  readonly onThemeChange: (next: "light" | "dark") => void;
  readonly duration?: number;
  readonly className?: string;
}

export function AnimatedThemeToggler({
  theme,
  onThemeChange,
  duration = 420,
  className,
  onClick,
  ...props
}: AnimatedThemeTogglerProps) {
  const isDark = theme === "dark";
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isTransitioningRef = useRef(false);
  const activeAnimRef = useRef<Animation | null>(null);

  const cancelAnim = useCallback(() => {
    activeAnimRef.current?.cancel();
    activeAnimRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      cancelAnim();
      isTransitioningRef.current = false;
    };
  }, [cancelAnim]);

  const toggleTheme = useCallback(() => {
    const button = buttonRef.current;
    if (!button || isTransitioningRef.current) return;

    const nextTheme: "light" | "dark" = isDark ? "light" : "dark";
    let applied = false;
    const applyTheme = () => {
      if (applied) return;
      applied = true;
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
      onThemeChange(nextTheme);
    };

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const vtDoc = document as ViewTransitionDocument;

    if (
      prefersReducedMotion ||
      typeof vtDoc.startViewTransition !== "function" ||
      viewportWidth <= 0 ||
      viewportHeight <= 0
    ) {
      applyTheme();
      return;
    }

    const { top, left, width, height } = button.getBoundingClientRect();
    const cx = left + width / 2;
    const cy = top + height / 2;
    const maxRadius = Math.hypot(
      Math.max(cx, viewportWidth - cx),
      Math.max(cy, viewportHeight - cy)
    );

    const toX = (x: number) => `${(x / viewportWidth) * 100}%`;
    const toY = (y: number) => `${(y / viewportHeight) * 100}%`;
    const toRadius = (r: number) =>
      `${(r / (Math.hypot(viewportWidth, viewportHeight) / Math.SQRT2)) * 100}%`;

    const clipPath = [
      `circle(0% at ${toX(cx)} ${toY(cy)})`,
      `circle(${toRadius(maxRadius)} at ${toX(cx)} ${toY(cy)})`,
    ];

    isTransitioningRef.current = true;
    const cleanup = () => {
      isTransitioningRef.current = false;
      cancelAnim();
    };

    let transition: ReturnType<NonNullable<ViewTransitionDocument["startViewTransition"]>>;
    try {
      transition = vtDoc.startViewTransition(() => {
        flushSync(applyTheme);
      });
    } catch {
      cleanup();
      applyTheme();
      return;
    }

    if (transition?.finished) {
      transition.finished.finally(cleanup).catch(() => {});
    } else {
      cleanup();
    }

    transition?.ready
      ?.then(() => {
        if (!isTransitioningRef.current) return;
        activeAnimRef.current = document.documentElement.animate(
          { clipPath },
          {
            duration,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
  }, [isDark, duration, onThemeChange, cancelAnim]);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      toggleTheme();
    },
    [onClick, toggleTheme]
  );

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "relative inline-flex items-center justify-center rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface-container-lowest/90 dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-light-primary/40 dark:hover:border-dark-primary/40 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.94] transition-all duration-state-change",
        className
      )}
      {...props}
    >
      <span
        className="material-symbols-outlined text-[19px] transition-transform duration-300"
        aria-hidden="true"
      >
        {isDark ? "light_mode" : "dark_mode"}
      </span>
      <span className="sr-only">Toggle theme</span>
    </button>
  );
}
