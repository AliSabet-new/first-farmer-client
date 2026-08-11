export const isAdminListingUnpublished = (publishedAt?: string | Date | null): boolean => {
  if (!publishedAt) return true;
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return true;
  return date.getTime() > Date.now();
};
