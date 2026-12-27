"use client";

export interface ErrorBannerProps {
  readonly message: string;
  readonly onRetry?: () => void;
  readonly retryLabel?: string;
  readonly className?: string;
}

export function ErrorBanner({
  message,
  onRetry,
  retryLabel = "Retry",
  className = "",
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-urgent/30 dark:border-dark-secondary/40 bg-urgent-container/45 dark:bg-dark-secondary-container/25 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <span
          className="material-symbols-outlined text-[20px] text-urgent dark:text-dark-secondary shrink-0 mt-0.5"
          aria-hidden="true"
        >
          error
        </span>
        <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
          {message}
        </p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="h-9 px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md whitespace-nowrap shrink-0 self-start sm:self-auto hover:opacity-95 transition-opacity"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
