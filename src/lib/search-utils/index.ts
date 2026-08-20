import { formatCurrency, parseCurrencyNumber } from "@/lib/format-currency";

import type {
  SearchAd,
  SearchFilter,
  SearchListResponse,
  SearchProperty,
  SearchResultItem,
} from "@/features/search/api/search-list/types";

export const combineSearchResults = (
  data: SearchListResponse["data"],
): SearchResultItem[] => {
  const ads: SearchResultItem[] = data.ads.map((ad: SearchAd) => ({
    type: "ad",
    id: ad.id,
    title: ad.title,
    price: ad.price,
    off_percentage: ad.off_percentage,
    files: ad.files,
    province: ad.province,
    city: ad.city,
    formatted_address: ad.formatted_address,
    published_at: ad.published_at,
  }));

  const properties: SearchResultItem[] = data.properties.map(
    (property: SearchProperty) => ({
      type: "property",
      id: property.id,
      title: property.name,
      price: property.user_defined_category,
      off_percentage: null,
      files: property.files,
      province: property.province,
      city: property.city,
      formatted_address: null,
      published_at: property.published_at,
    }),
  );

  return [...ads, ...properties].sort((a, b) => {
    const dateA = a.published_at ? new Date(a.published_at).getTime() : 0;
    const dateB = b.published_at ? new Date(b.published_at).getTime() : 0;
    return dateB - dateA;
  });
};

export const filterSearchResults = (
  items: SearchResultItem[],
  filter: SearchFilter,
) => {
  if (filter === "ads") {
    return items.filter((item) => item.type === "ad");
  }

  if (filter === "properties") {
    return items.filter((item) => item.type === "property");
  }

  return items;
};

export const formatSearchPrice = (price: SearchResultItem["price"]) => {
  if (price === null || price === undefined || price === "") {
    return "توافقی";
  }

  const numericPrice =
    typeof price === "number" ? price : parseCurrencyNumber(price);

  // Negotiable listings are stored as 0 — never show "۰ تومان"
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return "توافقی";
  }

  return `${formatCurrency(numericPrice)} تومان`;
};
