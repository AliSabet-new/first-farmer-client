import { formatCurrency } from "@/lib/format-currency";
import { PROMOTION_TIER } from "@/lib/listing-promotion";
import {
  buildListingAttributeRows,
  normalizeCategoryAttributeFields,
} from "@/features/category/category-attribute-fields.utils";
import { resolveOwnerProductAttributePreset } from "@/features/ads/create/utils/category-attribute-presets";

import { resolveListingMediaUrl } from "@/features/ads/api/listing-media.utils";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import { getProductProcessStatusDisplay } from "@/features/products/utils/product-process-status-display";
import type {
  ProductDetail,
  ProductDetailApiItem,
  ProductDetailMedia,
} from "@/features/products/api/product-detail.types";

const MS_DAY = 24 * 60 * 60 * 1000;

const PROMOTION_TIER_LABELS: Record<number, string | null> = {
  [PROMOTION_TIER.NONE]: null,
  [PROMOTION_TIER.UPGRADE]: "ارتقاء یافته",
  [PROMOTION_TIER.DISCOUNT]: "تخفیف",
  [PROMOTION_TIER.QUICK_SALE]: "فوری",
  [PROMOTION_TIER.SPECIAL_SALE]: "ویژه",
};

function isPromotionUntilActive(until: string | null | undefined, now = Date.now()) {
  if (!until) return false;
  const time = new Date(until).getTime();
  return Number.isFinite(time) && time > now;
}

function getEffectiveDiscount(item: ProductDetailApiItem, now = Date.now()) {
  const tier = item.promotionTier ?? PROMOTION_TIER.NONE;
  const promotionDiscount = Number(item.promotionDiscountPercent ?? 0);
  const listingDiscount = Number(item.discount ?? 0);
  const promotionRaw =
    Number.isFinite(promotionDiscount) && promotionDiscount > 0 ? promotionDiscount : 0;
  const listingRaw =
    Number.isFinite(listingDiscount) && listingDiscount > 0 ? listingDiscount : 0;
  // Prefer active promotion discount; always fall back to the listing form discount.
  const raw = promotionRaw || listingRaw;
  if (raw <= 0) return 0;

  if (tier === PROMOTION_TIER.SPECIAL_SALE) {
    // Special-sale promo discount is time-bounded; listing discount stays visible.
    if (promotionRaw > 0) {
      return isPromotionUntilActive(item.promotionUntil, now) ? promotionRaw : listingRaw;
    }
    return listingRaw;
  }

  return raw;
}

function shouldShowUpgradeBadge(item: ProductDetailApiItem, now = Date.now()) {
  const tier = item.promotionTier ?? PROMOTION_TIER.NONE;
  if (tier === PROMOTION_TIER.NONE || tier === PROMOTION_TIER.UPGRADE || tier === PROMOTION_TIER.DISCOUNT) {
    return false;
  }

  if (tier === PROMOTION_TIER.SPECIAL_SALE) {
    return isPromotionUntilActive(item.promotionUntil, now);
  }

  if (tier === PROMOTION_TIER.QUICK_SALE) {
    return isPromotionUntilActive(item.promotionUntil, now);
  }

  return true;
}

function shouldShowUpgradedLabel(item: ProductDetailApiItem, now = Date.now()) {
  const tier = item.promotionTier ?? PROMOTION_TIER.NONE;
  if (tier !== PROMOTION_TIER.UPGRADE && tier !== PROMOTION_TIER.QUICK_SALE) return false;
  if (isPromotionUntilActive(item.promotionUntil, now)) {
    return tier === PROMOTION_TIER.UPGRADE;
  }
  if (!item.publishedAt) return tier === PROMOTION_TIER.UPGRADE;
  return now - new Date(item.publishedAt).getTime() <= MS_DAY;
}

function resolvePromotionBadgeLabel(item: ProductDetailApiItem, now = Date.now()) {
  const tier = item.promotionTier ?? PROMOTION_TIER.NONE;
  if (shouldShowUpgradeBadge(item, now)) return PROMOTION_TIER_LABELS[tier];
  if (shouldShowUpgradedLabel(item, now)) return PROMOTION_TIER_LABELS[PROMOTION_TIER.UPGRADE];
  return null;
}

import { resolveListingContactPhone } from "@/features/listing-detail/listing-contact-phone.utils";
import { mapListingVideoToDetailMedia } from "@/features/video/utils/listing-video.utils";

function normalizeMedia(item: ProductDetailApiItem) {
  const media = [...item.media]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .flatMap((entry): ProductDetailMedia[] => {
      const url = resolveListingMediaUrl(entry.filePath);
      if (!url) return [];
      return [{ id: entry.id, url, mediaKind: entry.mediaKind, sortOrder: entry.sortOrder }];
    });

  const vodVideo = mapListingVideoToDetailMedia(item.video);
  const legacyVideo = media.find((entry) => entry.mediaKind === "VIDEO") ?? null;

  return {
    images: media.filter((entry) => entry.mediaKind === "IMAGE"),
    video: vodVideo ?? legacyVideo,
  };
}

function buildMapsUrl(latitude: string | null, longitude: string | null) {
  const lat = latitude != null ? Number(latitude) : NaN;
  const lng = longitude != null ? Number(longitude) : NaN;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

type DetailCategoryInput =
  | string
  | {
      id?: number;
      name?: string | null;
      attributeFields?: unknown;
    }
  | null
  | undefined;

export type DetailCategoryTree = Array<{
  id: number;
  name?: string | null;
  attributeFields?: unknown;
  children?: DetailCategoryTree;
}>;

export const normalizeProductDetail = (
  item: ProductDetailApiItem,
  category?: DetailCategoryInput,
  categoryTree?: DetailCategoryTree,
): ProductDetail => {
  const categoryObj =
    typeof category === "string" ? { name: category } : (category ?? null);
  const categoryName = categoryObj?.name ?? null;
  const preset = resolveOwnerProductAttributePreset(categoryObj, categoryTree);
  const fields = preset?.fields ?? normalizeCategoryAttributeFields(categoryObj?.attributeFields);
  const attributeRows = buildListingAttributeRows(item.attributes ?? null, fields);
  const { images, video } = normalizeMedia(item);
  const price = item.price != null ? Number(item.price) : 0;
  const isNegotiable = Boolean(item.isNegotiable);
  const hasPrice = !isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent = getEffectiveDiscount(item);
  const discountedPrice =
    hasPrice && discountPercent > 0 ? Math.round(price * (1 - discountPercent / 100)) : null;
  const { label: weightLabel, unit: weightUnit } = formatProductWeight(
    item.weight,
    item.weightUnit,
  );

  const locationLabel =
    [item.provinceName, item.cityName].filter(Boolean).join("، ") || item.locationLabel;

  const statusDisplay = getProductProcessStatusDisplay({
    processStatus: item.processStatus,
    harvestedAt: item.harvestedAt,
    publishedAt: item.publishedAt,
    createdAt: item.createdAt,
    preSaleDays: item.preSaleDays,
  });

  const sellerStatus = item.sellerResponseStatus ?? item.owner?.responseStatus;
  const contactPhone = resolveListingContactPhone(item);

  return {
    id: item.id,
    sellerUserId: item.userId ?? null,
    sellerResponseStatus: sellerStatus === "BUSY" ? "BUSY" : "AVAILABLE",
    title: item.title?.trim() || "محصول",
    description: item.description?.trim() || null,
    phone: contactPhone,
    images,
    video,
    locationLabel,
    provinceName: item.provinceName,
    cityName: item.cityName,
    address: item.address?.trim() || null,
    district: item.district?.trim() || null,
    latitude: item.latitude != null ? Number(item.latitude) : null,
    longitude: item.longitude != null ? Number(item.longitude) : null,
    weightLabel,
    weightUnit,
    priceLabel: hasPrice ? formatCurrency(price) : null,
    discountedPriceLabel: discountedPrice != null ? formatCurrency(discountedPrice) : null,
    isNegotiable,
    discountPercent: discountPercent > 0 ? discountPercent : null,
    isExchangeable: item.isExchangeable,
    categoryId: item.categoryId,
    categoryName: categoryName ?? null,
    publishedAt: item.publishedAt,
    plantedAt: item.plantedAt,
    harvestedAt: item.harvestedAt,
    processStatus: item.processStatus ?? null,
    preSaleDays: item.preSaleDays ?? null,
    processStatusLabel: statusDisplay.showOnCard ? statusDisplay.primaryText : null,
    processStatusExpired: statusDisplay.isExpired,
    viewCount: item.viewCount,
    createdAt: item.createdAt,
    promotionTier: item.promotionTier ?? PROMOTION_TIER.NONE,
    promotionBadgeLabel: resolvePromotionBadgeLabel(item),
    promotionUntil: item.promotionUntil,
    promotionIsQuickSale: item.promotionTier === PROMOTION_TIER.QUICK_SALE,
    mapsUrl: buildMapsUrl(item.latitude, item.longitude),
    owner: item.owner
      ? {
          id: item.owner.id,
          firstName: item.owner.firstName,
          lastName: item.owner.lastName,
          avatar: item.owner.avatar,
          isVerified: Boolean(item.owner.isVerified),
          responseStatus: item.owner.responseStatus ?? null,
          sellerBadges: item.owner.sellerBadges ?? item.sellerBadges ?? [],
        }
      : item.userId != null
        ? {
            id: item.userId,
            firstName: null,
            lastName: null,
            avatar: null,
            isVerified: false,
            responseStatus: item.sellerResponseStatus ?? null,
            sellerBadges: item.sellerBadges ?? [],
          }
        : null,
    sellerBadges: item.sellerBadges ?? item.owner?.sellerBadges ?? [],
    sellerBusiness: item.sellerBusiness
      ? {
          id: item.sellerBusiness.id,
          slug: item.sellerBusiness.slug,
          name: item.sellerBusiness.name,
          kind: item.sellerBusiness.kind,
          trustLevel: item.sellerBusiness.trustLevel ?? 1,
          logoPath: item.sellerBusiness.logoPath,
          badges: item.sellerBusiness.badges ?? item.sellerBadges ?? [],
        }
      : null,
    attributeRows,
    attributeGridTitle: preset?.title ?? "مشخصات فنی",
  };
};
