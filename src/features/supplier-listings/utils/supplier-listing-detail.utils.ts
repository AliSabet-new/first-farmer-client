import type { SupplierListingDetail } from "@/features/supplier-listings/types";
import {
  formatCatalogSpecLine,
  formatEquipmentActivityLabel,
  formatInputsActivityLabel,
  INPUTS_CONDITION_LABELS,
  INPUTS_ORIGIN_TYPE_LABELS,
} from "@/features/supplier-products/utils/listing-display.utils";
import {
  EQUIPMENT_SPEC_FIELD_META,
  EQUIPMENT_SPEC_KEYS,
  INPUTS_SPEC_FIELD_META,
  INPUTS_SPEC_KEYS,
  LEGACY_INPUTS_SPEC_KEYS,
  type EquipmentListingSpecs,
  type InputsListingSpecs,
} from "@/features/supplier-products/create/api/create-supplier-product.schema";
import type {
  EquipmentActivityCategory,
  InputsActivityCategory,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  formatSupplierBasePrice,
  formatSupplierCapacity,
  formatSupplierMinOrderValue,
} from "@/features/businesses/utils/marketplace-labels.utils";

export type SupplierListingSpecRow = {
  label: string;
  value: string;
};

const pushRow = (
  rows: SupplierListingSpecRow[],
  label: string,
  value?: string | null,
) => {
  const trimmed = value?.trim();
  if (!trimmed) return;
  rows.push({ label, value: trimmed });
};

/** Compact one-liner for cards / manage lists (not the detail specs table). */
export const buildSupplierListingSpecLine = (listing: SupplierListingDetail) =>
  formatCatalogSpecLine({
    variety: listing.variety,
    grade: listing.grade,
    originRegion: null,
    activityCategory: listing.activityCategory,
    brand: listing.brand,
    packSize: listing.packSize,
    originType: null,
    itemCondition: listing.itemCondition,
    specs: listing.specs,
    stackKind: listing.stackKind,
  });

/** Properly labeled rows for the listing detail «مشخصات» section. */
export const buildSupplierListingSpecRows = (
  listing: SupplierListingDetail,
): SupplierListingSpecRow[] => {
  const rows: SupplierListingSpecRow[] = [];

  if (listing.stackKind === "PRODUCT") {
    pushRow(rows, "رقم", listing.variety);
    pushRow(rows, "درجه کیفی", listing.grade);
    pushRow(rows, "بسته‌بندی", listing.packagingNotes);
    pushRow(rows, "فصل", listing.seasonalityNotes);
    pushRow(rows, "رطوبت و دانه‌بندی", listing.moistureNotes);
    return rows;
  }

  const activity =
    formatEquipmentActivityLabel(listing.activityCategory) ??
    formatInputsActivityLabel(listing.activityCategory);
  pushRow(rows, "دسته", activity);
  pushRow(rows, "برند", listing.brand);
  pushRow(rows, "کشور سازنده", listing.originCountry);
  pushRow(rows, "بسته‌بندی", listing.packSize);

  if (listing.stackKind === "INPUTS") {
    if (
      listing.itemCondition &&
      listing.itemCondition in INPUTS_CONDITION_LABELS
    ) {
      pushRow(
        rows,
        "وضعیت",
        INPUTS_CONDITION_LABELS[
          listing.itemCondition as keyof typeof INPUTS_CONDITION_LABELS
        ],
      );
    }
  }

  const category = listing.activityCategory;
  if (!category) return rows;

  const equipmentKeys =
    EQUIPMENT_SPEC_KEYS[category as EquipmentActivityCategory];
  const keys =
    equipmentKeys ??
    INPUTS_SPEC_KEYS[category as InputsActivityCategory] ??
    LEGACY_INPUTS_SPEC_KEYS[category] ??
    [];
  const specMeta = equipmentKeys
    ? EQUIPMENT_SPEC_FIELD_META
    : INPUTS_SPEC_FIELD_META;
  const specs = listing.specs as
    | Partial<InputsListingSpecs>
    | Partial<EquipmentListingSpecs>
    | Record<string, string>
    | null
    | undefined;

  for (const key of keys) {
    const value = (specs as Record<string, string | undefined> | null | undefined)?.[
      key
    ];
    const label =
      specMeta[key as keyof typeof specMeta]?.label ?? String(key);
    pushRow(rows, label, value);
  }

  return rows;
};

export const buildSupplierListingPriceLabel = (listing: SupplierListingDetail) => {
  const priceUnit = listing.priceUnit ?? listing.unit;
  return formatSupplierBasePrice(listing.basePrice, priceUnit) ?? null;
};

export const buildSupplierListingOriginBadge = (
  listing: SupplierListingDetail,
): string | null => {
  if (listing.stackKind === "PRODUCT") {
    return listing.originRegion?.trim() || null;
  }

  const parts: string[] = [];
  if (
    listing.originType &&
    listing.originType in INPUTS_ORIGIN_TYPE_LABELS
  ) {
    parts.push(
      INPUTS_ORIGIN_TYPE_LABELS[
        listing.originType as keyof typeof INPUTS_ORIGIN_TYPE_LABELS
      ],
    );
  }
  if (listing.originCountry?.trim()) {
    parts.push(listing.originCountry.trim());
  } else if (listing.brand?.trim() && listing.stackKind !== "INPUTS") {
    parts.push(listing.brand.trim());
  }

  if (parts.length === 0) {
    return listing.brand?.trim() || null;
  }
  if (parts.length === 1) return parts[0]!;
  return `${parts[0]} - ${parts[1]}`;
};

export const buildSupplierListingSubtitle = (
  listing: SupplierListingDetail,
): string | null => {
  if (listing.stackKind === "PRODUCT") {
    return (
      buildSupplierListingSpecLine(listing) ||
      listing.variety?.trim() ||
      null
    );
  }
  return (
    formatEquipmentActivityLabel(listing.activityCategory) ??
    formatInputsActivityLabel(listing.activityCategory) ??
    listing.brand?.trim() ??
    null
  );
};

const resolveListingOriginValue = (listing: SupplierListingDetail) => {
  if (listing.stackKind === "PRODUCT") {
    return listing.originRegion?.trim() || null;
  }
  if (listing.stackKind === "INPUTS") {
    if (listing.originType && listing.originType in INPUTS_ORIGIN_TYPE_LABELS) {
      return INPUTS_ORIGIN_TYPE_LABELS[
        listing.originType as keyof typeof INPUTS_ORIGIN_TYPE_LABELS
      ];
    }
    return listing.originRegion?.trim() || null;
  }
  return null;
};

export const buildSupplierListingTiles = (listing: SupplierListingDetail) => {
  const minOrderUnit = listing.minOrderUnit ?? listing.unit;
  const originValue = resolveListingOriginValue(listing);
  const showOrigin =
    listing.stackKind === "PRODUCT" || listing.stackKind === "INPUTS";

  return (
    [
      {
        id: "minOrder",
        label: "حداقل سفارش",
        value: formatSupplierMinOrderValue(listing.minOrderQty, minOrderUnit),
      },
      {
        id: "capacity",
        label: "ظرفیت تأمین",
        value: formatSupplierCapacity(
          listing.capacityAmount,
          listing.capacityUnit,
          listing.capacityPeriod,
        ),
      },
      ...(showOrigin
        ? [
            {
              id: "origin" as const,
              label: listing.stackKind === "INPUTS" ? "منشأ" : "مبدأ",
              value: originValue,
            },
          ]
        : []),
    ] as const
  ).filter((tile) => Boolean(tile.value));
};
