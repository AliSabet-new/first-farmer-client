import type { ClassifiedSpecialSaleItem } from "@/features/ads/api/use-classified-special-sales.api";
import { getAdsListingTypeStyle } from "@/features/ads/utils/ads-listing-type.utils";
import type { SpecialSalesStripItem } from "@/features/special-sales/components/special-sales-strip.view";
import {
  getPromotionStyleBadgeOption,
  type PromotionStyleBadgeOption,
} from "@/features/special-sales/promotion-style-badge";

const LISTING_TYPES = new Set(["SALE", "WANTED", "SERVICE", "RENTAL"]);

const getAdsSpecialSaleImageBadge = (
  item: ClassifiedSpecialSaleItem,
  badgeOptions: PromotionStyleBadgeOption[] = [],
): { label: string; className: string } | null => {
  if (item.promotionIsQuickSale) {
    return { label: "نیاز فوری", className: "bg-orange-500 text-white" };
  }

  const styleBadge = getPromotionStyleBadgeOption(item.promotionStyleBadge, badgeOptions);
  if (styleBadge) {
    return null;
  }

  if (item.discountPercent != null && item.discountPercent > 0) {
    return {
      label: `${item.discountPercent.toLocaleString("fa-IR")}٪ تخفیف`,
      className: "bg-green-100 text-green-800",
    };
  }

  return null;
};

export const toAdsSpecialSalesStripItem = (
  item: ClassifiedSpecialSaleItem,
  badgeOptions: PromotionStyleBadgeOption[] = [],
): SpecialSalesStripItem => {
  const hasListingType = item.listingType != null && LISTING_TYPES.has(item.listingType);
  const listingStyle = hasListingType ? getAdsListingTypeStyle(item.listingType) : null;
  const imageBadge = getAdsSpecialSaleImageBadge(item, badgeOptions);
  const cityLabel = item.cityName?.trim() || null;
  const metaLabel = listingStyle?.label ?? item.categoryName?.trim() ?? null;

  return {
    id: item.id,
    title: item.title,
    coverImageUrl: item.coverImageUrl,
    cityName: item.cityName,
    priceLabel: item.priceLabel,
    discountedPriceLabel: item.discountedPriceLabel,
    discountPercent: item.discountPercent,
    href: item.href,
    promotionUntil: item.promotionUntil,
    promotionStyleBadge: item.promotionStyleBadge,
    imageBadgeLabel: imageBadge?.label ?? null,
    imageBadgeClassName: imageBadge?.className,
    weightLabel: cityLabel,
    weightLabelClass: "text-gray-500",
    processStatusLabel: metaLabel,
    processStatusLabelClass: listingStyle?.textClass ?? "text-gray-600",
    metaBarClass: "mt-2 rounded-lg border border-gray-200/80 bg-gray-50 p-1.5",
    metaBarWithMapPin: true,
  };
};
