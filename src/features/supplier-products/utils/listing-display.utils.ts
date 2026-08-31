import {
  INPUTS_ACTIVITY_CATEGORY_LABELS,
  LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS,
  type InputsActivityCategory,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  INPUTS_SPEC_FIELD_META,
  INPUTS_SPEC_KEYS,
  LEGACY_INPUTS_SPEC_KEYS,
  type InputsListingSpecs,
} from "@/features/supplier-products/create/api/create-supplier-product.schema";

export const INPUTS_ORIGIN_TYPE_LABELS = {
  DOMESTIC: "تولید داخل",
  IMPORT: "وارداتی",
} as const;

export const INPUTS_CONDITION_LABELS = {
  NEW: "نو",
  USED: "کارکرده",
} as const;

export type CatalogListingExtras = {
  variety?: string | null;
  grade?: string | null;
  originRegion?: string | null;
  seasonalityNotes?: string | null;
  packagingNotes?: string | null;
  moistureNotes?: string | null;
  activityCategory?: InputsActivityCategory | string | null;
  brand?: string | null;
  originType?: "DOMESTIC" | "IMPORT" | string | null;
  itemCondition?: "NEW" | "USED" | string | null;
  packSize?: string | null;
  specs?: Partial<InputsListingSpecs> | Record<string, string> | null;
};

export const formatInputsActivityLabel = (value?: string | null) => {
  if (!value) return null;
  return (
    INPUTS_ACTIVITY_CATEGORY_LABELS[value as InputsActivityCategory] ??
    LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS[value] ??
    value
  );
};

export const formatCatalogSpecLine = (row: CatalogListingExtras): string | null => {
  if (row.activityCategory) {
    const parts: string[] = [];
    const activity = formatInputsActivityLabel(row.activityCategory);
    if (activity) parts.push(activity);
    if (row.brand?.trim()) parts.push(row.brand.trim());
    if (row.packSize?.trim()) parts.push(row.packSize.trim());
    const origin =
      row.originType && row.originType in INPUTS_ORIGIN_TYPE_LABELS
        ? INPUTS_ORIGIN_TYPE_LABELS[row.originType as keyof typeof INPUTS_ORIGIN_TYPE_LABELS]
        : null;
    if (origin) parts.push(origin);
    if (row.itemCondition && row.itemCondition in INPUTS_CONDITION_LABELS) {
      parts.push(INPUTS_CONDITION_LABELS[row.itemCondition as keyof typeof INPUTS_CONDITION_LABELS]);
    }
    const keys =
      INPUTS_SPEC_KEYS[row.activityCategory as InputsActivityCategory] ??
      LEGACY_INPUTS_SPEC_KEYS[row.activityCategory] ??
      [];
    for (const key of keys.slice(0, 2)) {
      const value = row.specs?.[key]?.trim();
      if (!value) continue;
      const label = INPUTS_SPEC_FIELD_META[key]?.label;
      parts.push(label ? `${label}: ${value}` : value);
    }
    return parts.length > 0 ? parts.join(" · ") : null;
  }

  const produceParts = [
    row.variety?.trim() || null,
    row.grade?.trim() || null,
    row.originRegion?.trim() || null,
    row.packagingNotes?.trim() ? `بسته‌بندی: ${row.packagingNotes.trim()}` : null,
    row.seasonalityNotes?.trim() ? `فصل: ${row.seasonalityNotes.trim()}` : null,
    row.moistureNotes?.trim()
      ? `رطوبت و دانه‌بندی: ${row.moistureNotes.trim()}`
      : null,
  ].filter(Boolean);

  return produceParts.length > 0 ? produceParts.join(" · ") : null;
};
