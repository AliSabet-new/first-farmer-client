"use client";

import {
  AppImage,
  type AppImageProps,
} from "@/components/app-image/app-image.view";
import {
  NO_ADS_IMAGE,
  NO_PRODUCT_IMAGE,
} from "@/features/ads/api/listing-media.utils";

export type ListingImageKind = "ad" | "product";

export type ListingImageProps = Omit<AppImageProps, "fallbackSrc"> & {
  kind?: ListingImageKind;
};

const FALLBACK_BY_KIND: Record<ListingImageKind, string> = {
  ad: NO_ADS_IMAGE,
  product: NO_PRODUCT_IMAGE,
};

/**
 * Listing cover/gallery image with the matching ads/products placeholder
 * when the remote URL 404s or otherwise fails to load.
 */
export const ListingImage = ({
  kind = "product",
  ...props
}: ListingImageProps) => (
  <AppImage {...props} fallbackSrc={FALLBACK_BY_KIND[kind]} />
);
