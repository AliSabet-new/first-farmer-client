import { formatCurrency } from "@/lib/format-currency";

import {
  resolveAdCoverUrl,
  resolveProductCoverUrl,
} from "@/features/ads/api/listing-media.utils";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import type {
  ListingActiveStatus,
  ListingApprovalStatus,
  MyListingApiItem,
  MyListingItem,
} from "@/features/profile/listings/profile-listings.types";

export const getListingApprovalMeta = (
  approvalStatus: ListingApprovalStatus,
): Pick<MyListingItem, "approvalLabel" | "approvalTone"> => {
  if (approvalStatus === "REJECTED") {
    return { approvalLabel: "رد شده", approvalTone: "danger" };
  }
  if (approvalStatus === "PENDING") {
    return { approvalLabel: "در انتظار تأیید", approvalTone: "warning" };
  }
  return { approvalLabel: "تأیید شده", approvalTone: "success" };
};

export const getListingActiveMeta = (
  status: ListingActiveStatus,
  isExpired = false,
): Pick<MyListingItem, "activeLabel" | "activeTone"> => {
  if (isExpired) {
    return { activeLabel: "منقضی", activeTone: "danger" };
  }
  return status === "ACTIVE"
    ? { activeLabel: "فعال", activeTone: "success" }
    : { activeLabel: "غیرفعال", activeTone: "muted" };
};

/** @deprecated Use getListingApprovalMeta + getListingActiveMeta */
export const getListingStatusMeta = (
  approvalStatus: ListingApprovalStatus,
  status: ListingActiveStatus,
  isExpired = false,
): Pick<MyListingItem, "statusLabel" | "statusTone"> => {
  if (isExpired) {
    return { statusLabel: "منقضی", statusTone: "danger" };
  }
  const approval = getListingApprovalMeta(approvalStatus);
  const active = getListingActiveMeta(status);
  return {
    statusLabel: `${approval.approvalLabel} · ${active.activeLabel}`,
    statusTone: approval.approvalTone === "danger" ? "danger" : active.activeTone,
  };
};

export const canViewListingPublicly = (
  approvalStatus: ListingApprovalStatus,
  status: ListingActiveStatus,
  publishedAt?: string | Date | null,
  isExpired = false,
) =>
  !isExpired &&
  approvalStatus === "APPROVED" &&
  status === "ACTIVE" &&
  !isListingPublishPending(publishedAt);

export const isListingPublishPending = (publishedAt?: string | Date | null): boolean => {
  if (!publishedAt) return false;
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() > Date.now();
};

export const getViewPublicDisabledReason = (
  approvalStatus: ListingApprovalStatus,
  status: ListingActiveStatus,
  entity: string,
  publishedAt?: string | Date | null,
  isExpired = false,
) => {
  if (isExpired) {
    return `مدت نمایش ${entity} به پایان رسیده و در سایت نمایش داده نمی‌شود`;
  }

  if (isListingPublishPending(publishedAt)) {
    return `زمان انتشار ${entity} هنوز نرسیده است`;
  }

  if (approvalStatus === "REJECTED") {
    return `${entity} رد شده و در سایت نمایش داده نمی‌شود`;
  }

  if (approvalStatus === "PENDING") {
    return `پس از تأیید ادمین، ${entity} قابل انتشار در سایت است`;
  }

  if (status !== "ACTIVE") {
    return `${entity} توسط شما غیرفعال شده و در سایت نمایش داده نمی‌شود`;
  }

  return null;
};

const formatLocation = (item: MyListingApiItem) => {
  const parts = [item.provinceName, item.cityName].filter(Boolean);
  if (parts.length > 0) return parts.join("، ");
  return item.locationLabel;
};

const formatPriceLabel = (item: MyListingApiItem) => {
  const price = item.price != null ? Number(item.price) : 0;
  const hasPrice = !item.isNegotiable && Number.isFinite(price) && price > 0;
  return hasPrice ? `${formatCurrency(price)} تومان` : "توافقی";
};

export const normalizeMyListingItem = (
  item: MyListingApiItem,
  kind: "products" | "ads",
): MyListingItem => {
  const weightParts =
    kind === "products"
      ? formatProductWeight(item.weight ?? null, item.weightUnit ?? null)
      : { label: null, unit: null };
  const weightWithUnit =
    weightParts.label && weightParts.unit
      ? `${weightParts.label} ${weightParts.unit}`.trim()
      : null;

  const approvalMeta = getListingApprovalMeta(item.approvalStatus);
  const isExpired = Boolean(item.isExpired);
  const activeMeta = getListingActiveMeta(item.status, isExpired);
  const legacyMeta = getListingStatusMeta(item.approvalStatus, item.status, isExpired);

  return {
    id: item.id,
    title: item.title?.trim() || (kind === "products" ? "محصول" : "آگهی"),
    coverImageUrl:
      kind === "products"
        ? resolveProductCoverUrl(item.coverImage)
        : resolveAdCoverUrl(item.coverImage),
    locationLabel: formatLocation(item),
    categoryName: item.categoryName,
    priceLabel: formatPriceLabel(item),
    weightLabel: weightWithUnit,
    status: item.status,
    approvalStatus: item.approvalStatus,
    approvalRejectReason: item.approvalRejectReason ?? null,
    publishedAt: item.publishedAt,
    createdAt: item.createdAt,
    isExpired,
    expiresAt: item.expiresAt ?? null,
    ...approvalMeta,
    ...activeMeta,
    ...legacyMeta,
  };
};

export const formatListingDate = (value: string | null) => {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
