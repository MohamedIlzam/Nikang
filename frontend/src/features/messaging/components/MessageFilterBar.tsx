"use client";

import type { MessageFilter } from "@/types/marketplace";

export const MESSAGE_FILTER_OPTIONS: readonly {
  readonly id: MessageFilter;
  readonly label: string;
}[] = [
  { id: "all", label: "All" },
  { id: "request", label: "Requested" },
  { id: "offer", label: "Giving Away" },
];

export interface MessageFilterBarProps {
  readonly value: MessageFilter;
  readonly onChange: (next: MessageFilter) => void;
  readonly counts?: Readonly<Record<MessageFilter, number>>;
  readonly compact?: boolean;
  readonly className?: string;
}

export function MessageFilterBar({
  value,
  onChange,
  counts,
  compact = false,
  className = "",
}: MessageFilterBarProps) {
  return (
    <div
      role="group"
      aria-label="Filter messages"
      className={`border-b border-light-outline-variant/50 dark:border-dark-outline-variant/60 flex items-center overflow-x-auto no-scrollbar shrink-0 ${
        compact ? "px-4 py-2.5 gap-1.5" : "px-4 py-3 gap-2"
      } ${className}`}
    >
      {MESSAGE_FILTER_OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`inline-flex items-center gap-1.5 rounded-full font-body whitespace-nowrap shrink-0 transition-colors duration-state-change ${
              compact ? "h-7 px-3 text-[12px] font-medium" : "h-9 px-3.5 text-label-md"
            } ${
              active
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            }`}
          >
            <span>{opt.label}</span>
            {counts && (
              <span className="font-mono text-[11px] tabular-nums opacity-80">
                ({counts[opt.id]})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
