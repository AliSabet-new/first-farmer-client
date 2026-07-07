import { formatCurrency } from "@/lib/format-currency";

import { resolveListingMediaUrl } from "@/features/ads/api/listing-media.utils";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import type {
  ListingActiveStatus,
  ListingApprovalStatus,
  MyListingApiItem,
  MyListingItem,
} from "@/features/profile/listings/profile-listings.types";

export const getListingStatusMeta = (
  approvalStatus: ListingApprovalStatus,
  status: ListingActiveStatus,
): Pick<MyListingItem, "statusLabel" | "statusTone"> => {
  if (approvalStatus === "REJECTED") {
    return { statusLabel: "رد شده", statusTone: "danger" };
  }

  if (approvalStatus === "PENDING") {
    return { statusLabel: "در انتظار تأیید", statusTone: "warning" };
  }

  if (status === "ACTIVE") {
    return { statusLabel: "منتشر شده", statusTone: "success" };
  }

  return { statusLabel: "غیرفعال", statusTone: "muted" };
};

export const canViewListingPublicly = (
  approvalStatus: ListingApprovalStatus,
  status: ListingActiveStatus,
) => approvalStatus === "APPROVED" && status === "ACTIVE";

export const getViewPublicDisabledReason = (
  approvalStatus: ListingApprovalStatus,
  status: ListingActiveStatus,
  entity: string,
) => {
  if (approvalStatus === "REJECTED") {
    return `${entity} رد شده و در سایت نمایش داده نمی‌شود`;
  }

  if (approvalStatus === "PENDING") {
    return `پس از تأیید ${entity}، قابل مشاهده در سایت است`;
  }

  if (status !== "ACTIVE") {
    return `${entity} غیرفعال است و در سایت نمایش داده نمی‌شود`;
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
  const hasPrice = item.isFixedPrice && Number.isFinite(price) && price > 0;
  return hasPrice ? `${formatCurrency(price)} تومان` : "توافقی";
};

export const normalizeMyListingItem = (
  item: MyListingApiItem,
  kind: "products" | "ads",
): MyListingItem => {
  const weightParts =
    kind === "products" ? formatProductWeight(item.weight ?? null) : { label: null, unit: null };
  const weightWithUnit =
    weightParts.label && weightParts.unit
      ? `${weightParts.label} ${weightParts.unit}`.trim()
      : null;

  const statusMeta = getListingStatusMeta(item.approvalStatus, item.status);

  return {
    id: item.id,
    title: item.title?.trim() || (kind === "products" ? "محصول" : "آگهی"),
    coverImageUrl: resolveListingMediaUrl(item.coverImage),
    locationLabel: formatLocation(item),
    categoryName: item.categoryName,
    priceLabel: formatPriceLabel(item),
    weightLabel: weightWithUnit,
    status: item.status,
    approvalStatus: item.approvalStatus,
    publishedAt: item.publishedAt,
    createdAt: item.createdAt,
    ...statusMeta,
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
