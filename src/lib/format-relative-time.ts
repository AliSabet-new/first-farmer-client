/**
 * Shared Persian relative time for listing/product cards.
 *
 * Rules:
 * - همین الان          → just now (~2 min)
 * - دقایقی پیش         → under 1 hour
 * - N ساعت پیش         → 1–5 hours
 * - امروز               → 6+ hours, still today
 * - دیروز               → yesterday
 * - روزهای قبل          → older than yesterday
 */
export const formatRelativeItemTime = (
  value?: string | Date | null,
  now: Date = new Date(),
): string => {
  if (value == null || value === "") return "";

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = now.getTime() - date.getTime();
  if (diffMs < 0) return "همین الان";

  const minutes = Math.floor(diffMs / (60 * 1000));
  const hours = Math.floor(diffMs / (60 * 60 * 1000));

  if (minutes < 2) return "همین الان";
  if (minutes < 60) return "دقایقی پیش";
  if (hours < 6) {
    return `${hours.toLocaleString("fa-IR")} ساعت پیش`;
  }

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  if (date >= startOfToday) return "امروز";
  if (date >= startOfYesterday) return "دیروز";
  return "روزهای قبل";
};

/** True when the timestamp is within the last 30 days (useful for card UIs). */
export const shouldShowRelativeItemTime = (value?: string | Date | null): boolean => {
  if (value == null || value === "") return false;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const days = (Date.now() - date.getTime()) / (24 * 60 * 60 * 1000);
  return days >= 0 && days <= 30;
};

/** Absolute Persian publish datetime for listing detail pages. */
export const formatListingPublishTime = (
  value?: string | Date | null,
): string => {
  if (value == null || value === "") return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

/** Supplier marketplace activity badge label. */
export const formatSupplierLastActiveLabel = (
  value?: string | Date | null,
  now: Date = new Date(),
): string | null => {
  if (!shouldShowRelativeItemTime(value)) return null;
  const relative = formatRelativeItemTime(value, now);
  if (!relative) return null;
  return `آخرین فعالیت: ${relative}`;
};
