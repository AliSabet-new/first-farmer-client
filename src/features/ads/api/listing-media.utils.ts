import { STORAGE_URL } from "@/constants";

export const NO_PRODUCT_IMAGE = "/icons/no-product.webp";
export const NO_ADS_IMAGE = "/icons/no-ads.webp";

export const resolveListingMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

export const resolveProductCoverUrl = (value?: string | null): string =>
  resolveListingMediaUrl(value) ?? NO_PRODUCT_IMAGE;

export const resolveAdCoverUrl = (value?: string | null): string =>
  resolveListingMediaUrl(value) ?? NO_ADS_IMAGE;

export const resolveMapMarkerCoverUrl = (
  value: string | null | undefined,
  kind: "product" | "ad",
): string => resolveListingMediaUrl(value) ?? (kind === "product" ? NO_PRODUCT_IMAGE : NO_ADS_IMAGE);
