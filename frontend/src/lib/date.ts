import type { DeadlinePreset } from "@/types/marketplace";

/**
 * Canonical timezone for all Nikang user-facing deadline displays.
 * Sri Lanka Standard Time (UTC+05:30, no daylight saving).
 */
export const SRI_LANKA_TIMEZONE = "Asia/Colombo";

const COLOMBO_DAY_FORMATTER = new Intl.DateTimeFormat("en-LK", {
  timeZone: SRI_LANKA_TIMEZONE,
  month: "short",
  day: "numeric",
});

const COLOMBO_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-LK", {
  timeZone: SRI_LANKA_TIMEZONE,
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const COLOMBO_DAY_KEY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: SRI_LANKA_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function toValidDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getColomboDayKey(date: Date): string {
  return COLOMBO_DAY_KEY_FORMATTER.format(date);
}

/**
 * Formats an ISO timestamp for display in Asia/Colombo local time (e.g. "Dec 24").
 */
export function formatColomboDate(
  iso: string | null | undefined,
  includeTime = false
): string {
  const date = toValidDate(iso);
  if (!date) return "";
  return includeTime
    ? COLOMBO_DATE_TIME_FORMATTER.format(date)
    : COLOMBO_DAY_FORMATTER.format(date);
}

/**
 * Returns a concise relative timestamp label (e.g. "Just now", "18m ago", "3h ago", "2d ago").
 */
export function formatRelativeTime(
  iso: string | null | undefined,
  nowMs: number = Date.now()
): string {
  const date = toValidDate(iso);
  if (!date) return "";

  const diffSeconds = Math.max(0, Math.floor((nowMs - date.getTime()) / 1000));
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  return formatColomboDate(iso);
}

export function getHoursUntilDeadline(
  deadlineAt: string | null | undefined,
  nowMs: number = Date.now()
): number | null {
  const date = toValidDate(deadlineAt);
  if (!date) return null;
  return (date.getTime() - nowMs) / 3_600_000;
}

export function isDeadlineExpired(
  deadlineAt: string | null | undefined,
  nowMs: number = Date.now()
): boolean {
  const hours = getHoursUntilDeadline(deadlineAt, nowMs);
  return hours !== null && hours <= 0;
}

/**
 * Formats an urgent pickup deadline relative to Asia/Colombo calendar days.
 */
export function formatUrgentDeadline(
  deadlineAt: string | null | undefined,
  nowMs: number = Date.now()
): string | null {
  const date = toValidDate(deadlineAt);
  if (!date) return null;

  if (date.getTime() <= nowMs) {
    return "Deadline passed";
  }

  const todayKey = getColomboDayKey(new Date(nowMs));
  const tomorrowKey = getColomboDayKey(new Date(nowMs + 86_400_000));
  const targetKey = getColomboDayKey(date);

  if (targetKey === todayKey) {
    return "Collect Today";
  }
  if (targetKey === tomorrowKey) {
    return "Collect Tomorrow";
  }
  return `Collect by ${COLOMBO_DAY_FORMATTER.format(date)}`;
}

/**
 * Converts a structured urgency preset into an ISO 8601 UTC timestamp.
 */
export function buildDeadlineIsoFromPreset(
  preset: DeadlinePreset,
  nowMs: number = Date.now()
): string | null {
  switch (preset) {
    case "8h":
      return new Date(nowMs + 8 * 3_600_000).toISOString();
    case "24h":
      return new Date(nowMs + 24 * 3_600_000).toISOString();
    case "48h":
      return new Date(nowMs + 48 * 3_600_000).toISOString();
    case "none":
    default:
      return null;
  }
}

/**
 * Utility to create a deterministic relative ISO string for mock seeds.
 */
export function isoFromOffsetMinutes(
  minutesAgo: number,
  nowMs: number = Date.now()
): string {
  return new Date(nowMs - minutesAgo * 60_000).toISOString();
}
