"use client";

export interface ListingCardSkeletonProps {
  readonly count?: number;
  readonly className?: string;
}

export function ListingCardSkeleton({
  count = 4,
  className = "",
}: ListingCardSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading listings"
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 ${className}`}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex flex-col gap-3 animate-pulse">
          <div className="aspect-[4/3] w-full rounded-[20px] bg-light-surface-container-high/80 dark:bg-dark-surface-container-high/80" />
          <div className="flex flex-col gap-2 px-0.5">
            <div className="h-3.5 w-24 rounded-full bg-light-surface-container-high/80 dark:bg-dark-surface-container-high/80" />
            <div className="h-4 w-4/5 rounded-full bg-light-surface-container-high/80 dark:bg-dark-surface-container-high/80" />
            <div className="h-3.5 w-3/5 rounded-full bg-light-surface-container-high/60 dark:bg-dark-surface-container-high/60" />
          </div>
        </div>
      ))}
    </div>
  );
}
