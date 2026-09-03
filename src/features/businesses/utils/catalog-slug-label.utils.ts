import {
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
  LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS,
  PRODUCT_ACTIVITY_CATEGORY_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";

/** Turn stored category/tag slugs into readable Persian labels. */
export const formatCatalogSlugLabel = (raw?: string | null): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const known =
    PRODUCT_ACTIVITY_CATEGORY_LABELS[
      trimmed as keyof typeof PRODUCT_ACTIVITY_CATEGORY_LABELS
    ] ??
    INPUTS_ACTIVITY_CATEGORY_LABELS[
      trimmed as keyof typeof INPUTS_ACTIVITY_CATEGORY_LABELS
    ] ??
    EQUIPMENT_ACTIVITY_CATEGORY_LABELS[
      trimmed as keyof typeof EQUIPMENT_ACTIVITY_CATEGORY_LABELS
    ] ??
    LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS[trimmed];
  if (known) return known;

  // e.g. owner_product-سیر → سیر ; owner_product-محصولات-زراعی → محصولات زراعی
  const withoutPrefix = trimmed.replace(
    /^(owner_product|classified|inputs)[-_]/i,
    "",
  );
  const spaced = withoutPrefix
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return spaced || trimmed;
};

export const formatCatalogSlugLabels = (
  values: unknown,
  limit = 8,
): string[] => {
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
