"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useMarketplaceData } from "@/context/MarketplaceDataContext";

export interface MobileBottomNavProps {
  readonly className?: string;
}

interface NavItem {
  readonly href: string;
  readonly icon: string;
  readonly label: string;
  readonly active: boolean;
  readonly badge: number;
}

const NAV_HEIGHT = 56;
const CORNER_RADIUS = 18;
const TRACK_PADDING_X = 24;
const NOTCH_DEPTH = 24;
const NOTCH_HALF_WIDTH = 34;
const ACTIVE_ICON_OFFSET_Y = -24;
const SPRING_CONFIG = { stiffness: 300, damping: 28, mass: 0.9 } as const;

function getItemCenterX(index: number, width: number, count: number): number {
  const usableWidth = Math.max(0, width - TRACK_PADDING_X * 2);
  const slotWidth = usableWidth / count;
  return TRACK_PADDING_X + slotWidth * (index + 0.5);
}

/**
 * Generates a continuous cubic Bézier SVG path for a rounded rectangle
 * whose upper edge contains a smooth, symmetrical concave U-shaped cutout
 * centered at `cx` with animated depth `depth`.
 */
function buildCurvedNavPath(
  width: number,
  height: number,
  radius: number,
  cx: number,
  depth: number
): string {
  const w = Math.max(radius * 2 + 40, width);
  const r = Math.min(radius, height / 2);
  const d = Math.max(0, depth);

  const leftRoom = Math.max(0, cx - r);
  const rightRoom = Math.max(0, w - r - cx);
  const hw = Math.max(24, Math.min(NOTCH_HALF_WIDTH, leftRoom, rightRoom));
  const clampedCx = Math.max(r + hw, Math.min(w - r - hw, cx));

  const leftStart = clampedCx - hw;
  const rightEnd = clampedCx + hw;
  const cp1x = hw * 0.64;
  const cp2x = hw * 0.69;

  return [
    `M ${r},0`,
    `L ${leftStart.toFixed(2)},0`,
    `C ${(leftStart + cp1x).toFixed(2)},0 ${(clampedCx - cp2x).toFixed(2)},${d.toFixed(2)} ${clampedCx.toFixed(2)},${d.toFixed(2)}`,
    `C ${(clampedCx + cp2x).toFixed(2)},${d.toFixed(2)} ${(rightEnd - cp1x).toFixed(2)},0 ${rightEnd.toFixed(2)},0`,
    `L ${w - r},0`,
    `A ${r},${r} 0 0 1 ${w},${r}`,
    `L ${w},${height - r}`,
    `A ${r},${r} 0 0 1 ${w - r},${height}`,
    `L ${r},${height}`,
    `A ${r},${r} 0 0 1 0,${height - r}`,
    `L 0,${r}`,
    `A ${r},${r} 0 0 1 ${r},0`,
    "Z",
  ].join(" ");
}

function MobileBottomNavContent({ className = "" }: MobileBottomNavProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { savedIds, unreadMessageCount } = useMarketplaceData();

  const containerRef = useRef<HTMLDivElement>(null);
  const [navWidth, setNavWidth] = useState<number>(292);
  const hasInitializedRef = useRef<boolean>(false);

  const unreadCount = unreadMessageCount;

  const isGiveAwayActive = pathname.startsWith("/give-away");
  const isMessagesActive = pathname.startsWith("/messages");
  const isAccountActive = pathname.startsWith("/activity");

  const items: readonly NavItem[] = useMemo(
    () => [
      {
        href: "/",
        icon: "explore",
        label: "Browse",
        active: pathname === "/",
        badge: 0,
      },
      {
        href: "/wanted",
        icon: "campaign",
        label: "Wanted",
        active: pathname.startsWith("/wanted"),
        badge: 0,
      },
      {
        href: "/messages",
        icon: "chat_bubble_outline",
        label: "Messages",
        active: isMessagesActive,
        badge: unreadCount,
      },
      {
        href: "/activity",
        icon: "person",
        label: "Account",
        active: isAccountActive,
        badge: savedIds.length,
      },
    ],
    [pathname, isMessagesActive, isAccountActive, unreadCount, savedIds.length]
  );

  const activeIndex = useMemo(
    () => items.findIndex((item) => item.active),
    [items]
  );
  const resolvedIndex = activeIndex >= 0 ? activeIndex : 0;
  const hasBarActive = activeIndex >= 0;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const nextWidth = Math.round(el.getBoundingClientRect().width);
      if (nextWidth > 0) {
        setNavWidth(nextWidth);
      }
    };

    updateSize();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateSize);
      return () => window.removeEventListener("resize", updateSize);
    }

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const initialCenterX = getItemCenterX(resolvedIndex, navWidth, items.length);
  const rawX = useMotionValue<number>(initialCenterX);
  const animatedX = useSpring(rawX, SPRING_CONFIG);

  const rawDepth = useMotionValue<number>(hasBarActive ? NOTCH_DEPTH : 0);
  const animatedDepth = useSpring(rawDepth, SPRING_CONFIG);

  useEffect(() => {
    const targetX = getItemCenterX(resolvedIndex, navWidth, items.length);
    const targetDepth = hasBarActive ? NOTCH_DEPTH : 0;

    if (!hasInitializedRef.current || prefersReducedMotion) {
      hasInitializedRef.current = true;
      rawX.jump(targetX);
      animatedX.jump(targetX);
      rawDepth.jump(targetDepth);
      animatedDepth.jump(targetDepth);
      return;
    }

    if (hasBarActive) {
      rawX.set(targetX);
    }
    rawDepth.set(targetDepth);
  }, [
    resolvedIndex,
    hasBarActive,
    navWidth,
    items.length,
    prefersReducedMotion,
    rawX,
    animatedX,
    rawDepth,
    animatedDepth,
  ]);

  const svgPath = useTransform([animatedX, animatedDepth], ([cx, depth]) =>
    buildCurvedNavPath(
      navWidth,
      NAV_HEIGHT,
      CORNER_RADIUS,
      Number(cx),
      Number(depth)
    )
  );

  return (
    <nav
      aria-label="Mobile navigation"
      className={`md:hidden fixed inset-x-4 bottom-[max(8px,env(safe-area-inset-bottom))] z-40 flex items-center gap-2.5 select-none ${className}`}
    >
      {/* Curved 4-tab SVG Navigation Bar */}
      <div
        ref={containerRef}
        style={{ height: NAV_HEIGHT }}
        className="relative flex-1 min-w-0 overflow-visible"
      >
        <svg
          width={navWidth}
          height={NAV_HEIGHT}
          viewBox={`0 0 ${navWidth} ${NAV_HEIGHT}`}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
        >
          <motion.path
            d={svgPath}
            className="fill-light-primary dark:fill-dark-surface-container-high"
          />
        </svg>

        <div
          style={{
            paddingLeft: TRACK_PADDING_X,
            paddingRight: TRACK_PADDING_X,
          }}
          className="relative z-20 grid grid-cols-4 h-full items-center"
        >
          {items.map((item) => {
            const isActive = item.active;
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-label={
                  item.badge > 0
                    ? `${item.label} (${item.badge})`
                    : item.label
                }
                aria-current={isActive ? "page" : undefined}
                className="flex h-full min-h-[44px] min-w-[44px] items-center justify-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary-container dark:focus-visible:ring-dark-primary"
              >
                <motion.span
                  initial={false}
                  animate={{
                    y: isActive ? ACTIVE_ICON_OFFSET_Y : 0,
                  }}
                  transition={
                    prefersReducedMotion ? { duration: 0 } : SPRING_CONFIG
                  }
                  className="relative flex items-center justify-center"
                >
                  <span
                    className={`material-symbols-outlined text-[24px] transition-colors duration-300 ${
                      isActive
                        ? "text-light-primary dark:text-dark-primary"
                        : "text-light-on-primary/70 dark:text-dark-on-surface/70"
                    }`}
                    style={{
                      fontVariationSettings: isActive
                        ? "'FILL' 0, 'wght' 600, 'GRAD' 0, 'opsz' 24"
                        : "'FILL' 0, 'wght' 350, 'GRAD' 0, 'opsz' 24",
                    }}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>

                  {item.badge > 0 && (
                    <span
                      className={`absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 flex items-center justify-center rounded-full font-mono text-[9px] font-semibold tabular-nums transition-colors duration-300 ${
                        isActive
                          ? "bg-light-primary text-light-on-primary dark:bg-dark-surface-container-lowest dark:text-dark-primary"
                          : "bg-light-secondary-container text-light-primary dark:bg-dark-secondary dark:text-dark-on-secondary"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </motion.span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Separate Round Give Away (+) Action Button */}
      <Link
        href="/give-away"
        aria-label="Give Away an Item"
        aria-current={isGiveAwayActive ? "page" : undefined}
        className={`h-[56px] w-[56px] shrink-0 rounded-full flex items-center justify-center active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary-container dark:focus-visible:ring-dark-primary ${
          isGiveAwayActive
            ? "bg-light-secondary-container text-light-primary dark:bg-dark-primary dark:text-dark-on-primary"
            : "bg-light-primary text-light-on-primary dark:bg-dark-surface-container-high dark:text-dark-on-surface"
        }`}
      >
        <span
          className="material-symbols-outlined text-[26px]"
          aria-hidden="true"
        >
          add
        </span>
      </Link>
    </nav>
  );
}

export function MobileBottomNav(props: MobileBottomNavProps) {
  return <MobileBottomNavContent {...props} />;
}
