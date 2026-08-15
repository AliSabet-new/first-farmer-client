export const AD_PRICE_INQUIRY_LABEL = "استعلام قیمت";

/**
 * Ads older than 1 calendar month from creation time show «استعلام قیمت».
 * Falls back to publishedAt when createdAt is missing.
 */
export function isAdExpired(
  createdAt?: string | Date | null,
  publishedAt?: string | Date | null,
  now: Date = new Date(),
): boolean {
  const value = createdAt ?? publishedAt;
  if (value == null || value === "") return false;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  const expiry = new Date(date);
  expiry.setMonth(expiry.getMonth() + 1);
  return now.getTime() >= expiry.getTime();
}
