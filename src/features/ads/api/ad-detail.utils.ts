import { resolveListingContactPhone } from "@/features/listing-detail/listing-contact-phone.utils";
import type { ProductDetailApiItem } from "@/features/products/api/product-detail.types";
import {
  normalizeProductDetail,
  type DetailCategoryTree,
} from "@/features/products/api/product-detail.utils";
import {
  buildListingAttributeRows,
  normalizeCategoryAttributeFields,
} from "@/features/category/category-attribute-fields.utils";
import { resolveCategoryAttributePreset } from "@/features/ads/create/utils/category-attribute-presets";

import type { AdAttributeRow, AdDetail, AdDetailApiItem, ListingType } from "@/features/ads/api/ad-detail.types";
import { LISTING_TYPE_LABELS } from "@/features/ads/listing-type.constants";

function mapAdApiToProductApi(item: AdDetailApiItem): ProductDetailApiItem {
  const contactPhone = resolveListingContactPhone(item);
  const sellerResponseStatus = item.sellerResponseStatus ?? item.owner?.responseStatus ?? null;

  return {
    id: item.id,
    userId: item.userId ?? null,
    sellerResponseStatus,
    title: item.title,
    description: item.description,
    phone: contactPhone,
    price: item.price ?? "0",
    weight: null,
    isFixedPrice: item.isFixedPrice,
    isNegotiable: Boolean(item.isNegotiable),
    isExchangeable: item.isExchangeable,
    discount: item.discount,
    categoryId: item.categoryId,
    cityId: item.cityId,
    publishedAt: item.publishedAt,
    isExpired: item.isExpired,
    plantedAt: null,
    harvestedAt: null,
    processStatus: null,
    attributes: item.attributes,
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
    sellerBadges: item.sellerBadges ?? item.owner?.sellerBadges ?? [],
    sellerBusiness: item.sellerBusiness ?? null,
  };
}

export const normalizeAdDetail = (
  item: AdDetailApiItem,
  category?: { id?: number; name?: string | null; attributeFields?: unknown } | null,
  categoryTree?: DetailCategoryTree,
): AdDetail => {
  const base = normalizeProductDetail(mapAdApiToProductApi(item), category, categoryTree);
  const preset = resolveCategoryAttributePreset(category ?? null, categoryTree);
  const fields = preset?.fields ?? normalizeCategoryAttributeFields(category?.attributeFields);
  const attributeRows: AdAttributeRow[] = buildListingAttributeRows(item.attributes, fields);

  return {
    ...base,
    listingType: item.listingType,
    listingTypeLabel: LISTING_TYPE_LABELS[item.listingType] ?? item.listingType,
    attributeRows,
    attributeGridTitle: preset?.title ?? "مشخصات فنی",
  };
};
