import type { ProductDetailApiItem } from "@/features/products/api/product-detail.types";
import { normalizeProductDetail } from "@/features/products/api/product-detail.utils";

import type { AdAttributeRow, AdDetail, AdDetailApiItem, ListingType } from "@/features/ads/api/ad-detail.types";

const LISTING_TYPE_LABELS: Record<ListingType, string> = {
  SALE: "فروش",
  RENTAL: "اجاره",
  WANTED: "نیازمندی",
  SERVICE: "خدمات",
};

const ATTRIBUTE_LABELS: Record<string, string> = {
  brand: "برند",
  model: "مدل",
  created_year: "سال ساخت",
  worked_hour: "ساعت کارکرد",
  condition: "وضعیت",
  mileage: "کارکرد",
  color: "رنگ",
  fuel_type: "نوع سوخت",
  gearbox: "گیربکس",
  capacity: "ظرفیت",
  power: "قدرت",
  area: "مساحت",
  unit: "واحد",
  quantity: "تعداد",
  warranty: "گارانتی",
};

function formatAttributeValue(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (typeof value === "number") return value.toLocaleString("fa-IR");
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }
  if (Array.isArray(value)) {
    const joined = value.map((entry) => formatAttributeValue(entry)).filter(Boolean).join("، ");
    return joined || null;
  }
  return String(value);
}

export function parseAdAttributeRows(attributes: Record<string, unknown> | null): AdAttributeRow[] {
  if (!attributes) return [];

  return Object.entries(attributes)
    .map(([key, value]) => {
      const formatted = formatAttributeValue(value);
      if (!formatted) return null;
      return {
        label: ATTRIBUTE_LABELS[key] ?? key.replaceAll("_", " "),
        value: formatted,
      };
    })
    .filter((row): row is AdAttributeRow => row != null);
}

function mapAdApiToProductApi(item: AdDetailApiItem): ProductDetailApiItem {
  return {
    id: item.id,
    userId: item.userId ?? null,
    sellerResponseStatus: item.sellerResponseStatus ?? null,
    title: item.title,
    description: item.description,
    phone: item.contactPhone,
    price: item.price ?? "0",
    weight: null,
    isFixedPrice: item.isFixedPrice,
    isExchangeable: item.isExchangeable,
    discount: item.discount,
    categoryId: item.categoryId,
    cityId: item.cityId,
    publishedAt: item.publishedAt,
    plantedAt: null,
    harvestedAt: null,
    processStatus: null,
    viewCount: item.viewCount,
    createdAt: item.createdAt,
    promotionTier: item.promotionTier,
    promotionUntil: item.promotionUntil,
    promotionDiscountPercent: item.promotionDiscountPercent,
    latitude: item.latitude,
    longitude: item.longitude,
    address: item.address,
    district: item.district,
    cityName: item.cityName,
    provinceName: item.provinceName,
    locationLabel: item.locationLabel,
    media: item.media,
    video: item.video ?? null,
    owner: item.owner ?? null,
  };
}

export const normalizeAdDetail = (item: AdDetailApiItem, categoryName?: string | null): AdDetail => {
  const base = normalizeProductDetail(mapAdApiToProductApi(item), categoryName);

  return {
    ...base,
    listingType: item.listingType,
    listingTypeLabel: LISTING_TYPE_LABELS[item.listingType] ?? item.listingType,
    attributeRows: parseAdAttributeRows(item.attributes),
  };
};
