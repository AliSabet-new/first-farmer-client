import {
  KeyRound,
  LayoutGrid,
  MoreHorizontal,
  ShoppingBag,
  ShoppingCart,
  Store,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { ListingType } from "@/features/ads/api/ad-detail.types";
import { normalizeListingTypeForDisplay } from "@/features/ads/listing-type.constants";

export type AdsListingTypeStyle = {
  bgClass: string;
  textClass: string;
  borderClass: string;
  icon: LucideIcon;
  label: string;
};

const LISTING_TYPE_STYLES: Record<ListingType, AdsListingTypeStyle> = {
  SELL: {
    bgClass: "bg-green-50",
    textClass: "text-green-700",
    borderClass: "border-green-100",
    icon: ShoppingBag,
    label: "فروش",
  },
  SALE: {
    bgClass: "bg-green-50",
    textClass: "text-green-700",
    borderClass: "border-green-100",
    icon: ShoppingBag,
    label: "فروش",
  },
  WANTED: {
    bgClass: "bg-blue-50",
    textClass: "text-blue-700",
    borderClass: "border-blue-100",
    icon: ShoppingCart,
    label: "نیازمندی",
  },
  SERVICE: {
    bgClass: "bg-orange-50",
    textClass: "text-orange-700",
    borderClass: "border-orange-100",
    icon: Wrench,
    label: "خدمات",
  },
  RENTAL: {
    bgClass: "bg-purple-50",
    textClass: "text-purple-700",
    borderClass: "border-purple-100",
    icon: KeyRound,
    label: "اجاره",
  },
};

export const ADS_LISTING_TYPE_OPTIONS: Array<{
  value: ListingType;
  style: AdsListingTypeStyle;
}> = (["SELL", "WANTED", "SERVICE", "RENTAL"] as const).map((value) => ({
  value,
  style: LISTING_TYPE_STYLES[value],
}));

export const getAdsListingTypeStyle = (
  listingType?: string | null,
): AdsListingTypeStyle => {
  const normalized = normalizeListingTypeForDisplay(listingType);
  return LISTING_TYPE_STYLES[normalized];
};

export type AdsCategoryIconConfig = {
  icon: LucideIcon;
  colorClass: string;
  bgClass: string;
  borderClass: string;
};

const CATEGORY_ICON_BY_KEYWORD: Array<{
  match: RegExp;
  config: AdsCategoryIconConfig;
}> = [
  {
    match: /فروش|sale|sell/i,
    config: {
      icon: ShoppingBag,
      colorClass: "text-green-600",
      bgClass: "bg-green-50",
      borderClass: "border-green-100",
    },
  },
  {
    match: /خرید|wanted|نیازمندی|نیاز/i,
    config: {
      icon: ShoppingCart,
      colorClass: "text-blue-500",
      bgClass: "bg-white",
      borderClass: "border-gray-100",
    },
  },
  {
    match: /خدمات|service/i,
    config: {
      icon: Wrench,
      colorClass: "text-orange-500",
      bgClass: "bg-white",
      borderClass: "border-gray-100",
    },
  },
  {
    match: /استخدام|کار/i,
    config: {
      icon: UserRound,
      colorClass: "text-purple-600",
      bgClass: "bg-white",
      borderClass: "border-gray-100",
    },
  },
  {
    match: /نمایندگی|فروشگاه|store/i,
    config: {
      icon: Store,
      colorClass: "text-red-500",
      bgClass: "bg-white",
      borderClass: "border-gray-100",
    },
  },
];

export const ALL_CATEGORIES_ICON: AdsCategoryIconConfig = {
  icon: LayoutGrid,
  colorClass: "text-green-600",
  bgClass: "bg-green-50",
  borderClass: "border-green-100",
};

export const MORE_CATEGORIES_ICON: AdsCategoryIconConfig = {
  icon: MoreHorizontal,
  colorClass: "text-gray-500",
  bgClass: "bg-white",
  borderClass: "border-gray-100",
};

export const getAdsCategoryIconConfig = (
  name?: string | null,
): AdsCategoryIconConfig => {
  const normalized = name?.trim() ?? "";
  if (!normalized) {
    return {
      icon: Store,
      colorClass: "text-gray-500",
      bgClass: "bg-white",
      borderClass: "border-gray-100",
    };
  }

  for (const entry of CATEGORY_ICON_BY_KEYWORD) {
    if (entry.match.test(normalized)) return entry.config;
  }

  return {
    icon: Store,
    colorClass: "text-emerald-600",
    bgClass: "bg-white",
    borderClass: "border-gray-100",
  };
};
