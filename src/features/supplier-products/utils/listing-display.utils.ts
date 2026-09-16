import {
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
  type EquipmentActivityCategory,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
  LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS,
  type InputsActivityCategory,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  EQUIPMENT_SPEC_FIELD_META,
  EQUIPMENT_SPEC_KEYS,
  INPUTS_SPEC_FIELD_META,
  INPUTS_SPEC_KEYS,
  LEGACY_INPUTS_SPEC_KEYS,
  type EquipmentListingSpecs,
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
  /** When set, skips inputs-only fields (origin / used condition) for equipment. */
  stackKind?: "PRODUCT" | "INPUTS" | "EQUIPMENT" | string | null;
  specs?:
    | Partial<InputsListingSpecs>
    | Partial<EquipmentListingSpecs>
    | Record<string, string>
    | null;
};

export const formatInputsActivityLabel = (value?: string | null) => {
  if (!value) return null;
  return (
    INPUTS_ACTIVITY_CATEGORY_LABELS[value as InputsActivityCategory] ??
    LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS[value] ??
    null
  );
};

export const formatEquipmentActivityLabel = (value?: string | null) => {
  if (!value) return null;
  return (
    EQUIPMENT_ACTIVITY_CATEGORY_LABELS[value as EquipmentActivityCategory] ??
    null
  );
};

/** Prefer known Persian labels; never leak raw English enum codes when a label exists. */
export const formatActivityCategoryLabel = (value?: string | null) => {
  if (!value) return null;
  return (
    formatInputsActivityLabel(value) ??
    formatEquipmentActivityLabel(value) ??
    value
  );
};

export const formatCatalogSpecLine = (row: CatalogListingExtras): string | null => {
  if (row.activityCategory) {
    const isEquipment =
      row.stackKind === "EQUIPMENT" ||
      Boolean(EQUIPMENT_SPEC_KEYS[row.activityCategory as EquipmentActivityCategory]);
    const parts: string[] = [];
    const activity = formatActivityCategoryLabel(row.activityCategory);
    if (activity) parts.push(activity);
    if (row.brand?.trim()) parts.push(row.brand.trim());
    if (row.packSize?.trim()) parts.push(row.packSize.trim());
    if (!isEquipment) {
      const origin =
        row.originType && row.originType in INPUTS_ORIGIN_TYPE_LABELS
          ? INPUTS_ORIGIN_TYPE_LABELS[row.originType as keyof typeof INPUTS_ORIGIN_TYPE_LABELS]
          : null;
      if (origin) parts.push(origin);
      if (row.itemCondition && row.itemCondition in INPUTS_CONDITION_LABELS) {
        parts.push(
          INPUTS_CONDITION_LABELS[row.itemCondition as keyof typeof INPUTS_CONDITION_LABELS],
        );
      }
    }
    const equipmentKeys =
      EQUIPMENT_SPEC_KEYS[row.activityCategory as EquipmentActivityCategory];
    const keys =
      equipmentKeys ??
      INPUTS_SPEC_KEYS[row.activityCategory as InputsActivityCategory] ??
      LEGACY_INPUTS_SPEC_KEYS[row.activityCategory] ??
      [];
    const specMeta = equipmentKeys
      ? EQUIPMENT_SPEC_FIELD_META
      : INPUTS_SPEC_FIELD_META;
    for (const key of keys.slice(0, 2)) {
      const value = (row.specs as Record<string, string | undefined> | null | undefined)?.[
        key
      ]?.trim();
      if (!value) continue;
      const label = specMeta[key as keyof typeof specMeta]?.label;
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
