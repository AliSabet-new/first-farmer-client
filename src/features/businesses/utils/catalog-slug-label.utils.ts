/** Turn stored category/tag slugs into readable Persian labels. */
export const formatCatalogSlugLabel = (raw?: string | null): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // e.g. owner_product-سیر → سیر ; owner_product-محصولات-زراعی → محصولات زراعی
  const withoutPrefix = trimmed.replace(/^(owner_product|classified|inputs)[-_]/i, "");
  const spaced = withoutPrefix.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return spaced || trimmed;
};

export const formatCatalogSlugLabels = (values: unknown, limit = 8): string[] => {
  if (!Array.isArray(values)) return [];
  const labels: string[] = [];
  for (const value of values) {
    if (typeof value !== "string") continue;
    const label = formatCatalogSlugLabel(value);
    if (label) labels.push(label);
    if (labels.length >= limit) break;
  }
  return labels;
};
