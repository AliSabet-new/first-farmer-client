import { formatCurrency } from "@/lib/format-currency";
import { PROMOTION_TIER } from "@/lib/listing-promotion";

import { resolveListingMediaUrl } from "@/features/ads/api/listing-media.utils";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import type { MyAdDetailApiItem, MyProductDetailApiItem } from "@/features/profile/listings/manage/listing-manage.types";
import type { ListingManageDetail } from "@/features/profile/listings/manage/listing-manage.types";
import { getListingApprovalMeta, getListingActiveMeta, getListingStatusMeta, canViewListingPublicly, getViewPublicDisabledReason, isListingPublishPending } from "@/features/profile/listings/profile-listings.utils";

const formatPrice = (price: string | null, isNegotiable: boolean) => {
  const value = price != null ? Number(price) : 0;
  const hasPrice = !isNegotiable && Number.isFinite(value) && value > 0;
  return hasPrice ? `${formatCurrency(value)} تومان` : "توافقی";
};

const formatLocation = (provinceName?: string | null, cityName?: string | null, fallback?: string | null) => {
  const parts = [provinceName, cityName].filter(Boolean);
  if (parts.length > 0) return parts.join("، ");
  return fallback ?? null;
};

const mapMedia = (media: Array<{ id: number; filePath: string; mediaKind: "IMAGE" | "VIDEO" }>) =>
  media
    .map((item) => ({
      id: item.id,
      url: resolveListingMediaUrl(item.filePath),
      mediaKind: item.mediaKind,
    }))
    .filter((item): item is { id: number; url: string; mediaKind: "IMAGE" | "VIDEO" } => Boolean(item.url));

export const normalizeMyProductManageDetail = (
  item: MyProductDetailApiItem,
  categoryName?: string | null,
): ListingManageDetail => {
  const isExpired = Boolean(item.isExpired);
  const isArchived = Boolean(item.archivedAt);
  const approvalMeta = getListingApprovalMeta(item.approvalStatus);
  const activeMeta = getListingActiveMeta(item.status, isExpired);
  const statusMeta = getListingStatusMeta(item.approvalStatus, item.status, isExpired);
  const { label: weightLabel, unit: weightUnit } = formatProductWeight(
    item.weight,
    item.weightUnit,
  );

  return {
    id: item.id,
    title: item.title?.trim() || "محصول",
    description: item.description,
    orderCode: item.orderCode,
    status: item.status,
    approvalStatus: item.approvalStatus,
    approvalRejectReason: item.approvalRejectReason ?? null,
    ...approvalMeta,
    ...activeMeta,
    ...statusMeta,
    ...(isArchived
      ? { statusLabel: "آرشیو شده", statusTone: "muted" as const, activeLabel: "آرشیو شده", activeTone: "muted" as const }
      : {}),
    locationLabel: formatLocation(item.provinceName, item.cityName, item.locationLabel),
    categoryName: categoryName ?? null,
    priceLabel: formatPrice(item.price, Boolean(item.isNegotiable)),
    weightLabel: weightLabel && weightUnit ? `${weightLabel} ${weightUnit}` : null,
    viewCount: item.viewCount,
    promotionTier: item.promotionTier ?? PROMOTION_TIER.NONE,
    promotionBadgeLabel: null,
    promotionUntil: item.promotionUntil,
    media: mapMedia(item.media),
    publicHref: `/products/${item.id}`,
    isExpired,
    expiresAt: item.expiresAt ?? null,
    isArchived,
    canEdit: !isExpired && !isArchived,
    canUpgrade: !isArchived && !isExpired && item.approvalStatus === "APPROVED",
    canRenew: !isArchived && isExpired && item.approvalStatus === "APPROVED",
    canArchive: !isArchived,
    canUnarchive: isArchived,
    canToggleVisibility: !isArchived && !isExpired && !isListingPublishPending(item.publishedAt),
    publishPending: isListingPublishPending(item.publishedAt),
    canViewPublic:
      !isArchived &&
      canViewListingPublicly(item.approvalStatus, item.status, item.publishedAt, isExpired),
    viewPublicDisabledReason: getViewPublicDisabledReason(
      item.approvalStatus,
      item.status,
      "محصول",
      item.publishedAt,
      isExpired,
    ),
  };
};

export const normalizeMyAdManageDetail = (
  item: MyAdDetailApiItem,
  categoryName?: string | null,
): ListingManageDetail => {
  const isExpired = Boolean(item.isExpired);
  const isArchived = Boolean(item.archivedAt);
  const approvalMeta = getListingApprovalMeta(item.approvalStatus);
  const activeMeta = getListingActiveMeta(item.status, isExpired);
  const statusMeta = getListingStatusMeta(item.approvalStatus, item.status, isExpired);

  return {
    id: item.id,
    title: item.title?.trim() || "آگهی",
    description: item.description,
    orderCode: item.orderCode,
    status: item.status,
    approvalStatus: item.approvalStatus,
    approvalRejectReason: item.approvalRejectReason ?? null,
    ...approvalMeta,
    ...activeMeta,
    ...statusMeta,
    ...(isArchived
      ? { statusLabel: "آرشیو شده", statusTone: "muted" as const, activeLabel: "آرشیو شده", activeTone: "muted" as const }
      : {}),
    locationLabel: formatLocation(item.provinceName, item.cityName, item.locationLabel),
    categoryName: categoryName ?? null,
    priceLabel: formatPrice(item.price, Boolean(item.isNegotiable)),
    weightLabel: null,
    viewCount: item.viewCount,
    promotionTier: item.promotionTier ?? PROMOTION_TIER.NONE,
    promotionBadgeLabel: null,
    promotionUntil: item.promotionUntil,
    media: mapMedia(item.media),
    publicHref: `/ads/${item.id}`,
    isExpired,
    expiresAt: item.expiresAt ?? null,
    isArchived,
    canEdit: !isExpired && !isArchived,
    canUpgrade: !isArchived && !isExpired && item.approvalStatus === "APPROVED",
    canRenew: !isArchived && isExpired && item.approvalStatus === "APPROVED",
    canArchive: !isArchived,
    canUnarchive: isArchived,
    canToggleVisibility: !isArchived && !isExpired && !isListingPublishPending(item.publishedAt),
    publishPending: isListingPublishPending(item.publishedAt),
    canViewPublic:
      !isArchived &&
      canViewListingPublicly(item.approvalStatus, item.status, item.publishedAt, isExpired),
    viewPublicDisabledReason: getViewPublicDisabledReason(
      item.approvalStatus,
      item.status,
      "آگهی",
      item.publishedAt,
      isExpired,
    ),
  };
};
