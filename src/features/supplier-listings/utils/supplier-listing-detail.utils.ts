import type { SupplierListingDetail } from "@/features/supplier-listings/types";
import { formatCatalogSpecLine } from "@/features/supplier-products/utils/listing-display.utils";
import {
  formatSupplierBasePrice,
  formatSupplierCapacity,
  formatSupplierMinOrderValue,
} from "@/features/businesses/utils/marketplace-labels.utils";

export type SupplierListingSpecRow = {
  label: string;
  value: string;
};

export const buildSupplierListingSpecLine = (listing: SupplierListingDetail) =>
  formatCatalogSpecLine({
    variety: listing.variety,
    grade: listing.grade,
    originRegion: listing.originRegion,
    activityCategory: listing.activityCategory,
    brand: listing.brand,
    packSize: listing.packSize,
    originType: listing.originType,
    itemCondition: listing.itemCondition,
    specs: listing.specs,
  });

export const parseSupplierListingSpecLine = (specLine?: string | null): SupplierListingSpecRow[] => {
  if (!specLine?.trim()) return [];
  return specLine
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const separator = part.indexOf(":");
      if (separator <= 0) return { label: "مشخصه", value: part };
      return {
        label: part.slice(0, separator).trim(),
        value: part.slice(separator + 1).trim(),
      };
    })
    .filter((item) => item.value.length > 0);
};

export const buildSupplierListingPriceLabel = (listing: SupplierListingDetail) => {
  const priceUnit = listing.priceUnit ?? listing.unit;
  return formatSupplierBasePrice(listing.basePrice, priceUnit) ?? null;
};

export const buildSupplierListingTiles = (listing: SupplierListingDetail) => {
  const priceUnit = listing.priceUnit ?? listing.unit;
  const minOrderUnit = listing.minOrderUnit ?? listing.unit;
  const location = [listing.business.cityName, listing.business.provinceName]
    .filter(Boolean)
    .join("، ");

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
      {
        id: "origin",
        label: "مبدأ",
        value: listing.originRegion?.trim() || location || null,
      },
    ] as const
  ).filter((tile) => Boolean(tile.value));
};
