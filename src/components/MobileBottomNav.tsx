"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface MobileBottomNavProps {
  readonly className?: string;
}

export function MobileBottomNav({ className = "" }: MobileBottomNavProps) {
  const pathname = usePathname();

  const items = [
    { href: "/", icon: "explore", label: "Browse", active: pathname === "/" },
    {
      href: "/wanted",
      icon: "campaign",
      label: "Wanted",
      active: pathname.startsWith("/wanted"),
    },
    {
      href: "/give-away",
      icon: "add_circle",
      label: "Give Away",
      active: pathname.startsWith("/give-away"),
    },
    {
      href: "/activity?tab=messages",
      icon: "chat_bubble_outline",
      label: "Messages",
      active: false,
    },
    {
      href: "/activity",
      icon: "person",
      label: "Account",
      active: pathname.startsWith("/activity"),
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur border-t border-light-outline-variant/70 dark:border-dark-outline-variant ${className}`}
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors duration-state-change ${
              item.active
                ? "text-light-primary dark:text-dark-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                item.active ? "material-symbols-filled" : ""
              }`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-body text-[11px] font-medium leading-tight">
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
