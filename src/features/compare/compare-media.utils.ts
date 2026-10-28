import {
  resolveAdCoverUrl,
  resolveProductCoverUrl,
} from "@/features/ads/api/listing-media.utils";
import { resolvePriceIconUrl } from "@/features/prices/api/market-price.utils";

export function resolveCompareOfferCover(
  sourceType: "farmer_product" | "classified_ad" | "supplier_listing" | string,
  coverImage?: string | null,
): string {
  if (sourceType === "classified_ad") return resolveAdCoverUrl(coverImage);
  if (sourceType === "supplier_listing") {
    return resolvePriceIconUrl(coverImage) ?? resolveProductCoverUrl(coverImage);
  }
  return resolveProductCoverUrl(coverImage);
}

export function resolveCompareCommodityIcon(icon?: string | null): string | null {
  return resolvePriceIconUrl(icon);
}
