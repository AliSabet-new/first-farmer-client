import type { ListingType } from "@/features/ads/api/ad-detail.types";

export const LISTING_TYPE_VALUES = [
  "SELL",
  "WANTED",
  "SERVICE",
  "RENTAL",
  "SALE",
] as const satisfies readonly ListingType[];

export const LISTING_TYPE_FILTER_VALUES = [
  "SELL",
  "WANTED",
  "SERVICE",
  "RENTAL",
  "SALE",
] as const satisfies readonly ListingType[];

export const LISTING_TYPE_FORM_OPTIONS: Array<{ value: ListingType; label: string }> = [
  { value: "SELL", label: "فروش" },
  { value: "WANTED", label: "نیازمندی" },
  { value: "RENTAL", label: "اجاره" },
  { value: "SERVICE", label: "خدمات" },
];

export const LISTING_TYPE_LABELS: Record<ListingType, string> = {
  SELL: "فروش",
  SALE: "فروش",
  WANTED: "نیازمندی",
  RENTAL: "اجاره",
  SERVICE: "خدمات",
};

export const normalizeListingTypeForDisplay = (
  listingType?: string | null,
): ListingType => {
  if (listingType === "SALE") return "SELL";
  if (
    listingType === "SELL" ||
    listingType === "WANTED" ||
    listingType === "RENTAL" ||
    listingType === "SERVICE"
  ) {
    return listingType;
  }
  return "SELL";
};
