export const isAdminListingUnpublished = (
  publishedAt?: string | Date | null,
): boolean => {
  if (!publishedAt) return true;
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return true;
  return date.getTime() > Date.now();
};

/** Has a publish time in the future (queued to go live automatically). */
export const isAdminListingScheduled = (
  publishedAt?: string | Date | null,
): boolean => {
  if (!publishedAt) return false;
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() > Date.now();
};

/** Live on the public site (publishedAt set and not in the future). */
export const isAdminListingLive = (
  publishedAt?: string | Date | null,
): boolean => {
  if (!publishedAt) return false;
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() <= Date.now();
};
