import type { BusinessChildProfile, BusinessProfile, MyBusinessHub } from "@/features/businesses/types";

export const BUSINESS_KINDS = ["PRODUCT", "INPUTS", "EQUIPMENT"] as const;
export type BusinessKind = (typeof BUSINESS_KINDS)[number];

export const BUSINESS_KIND_LABELS: Record<BusinessKind, string> = {
  PRODUCT: "تأمین‌کننده محصولات کشاورزی",
  INPUTS: "تأمین‌کننده نهاده",
  EQUIPMENT: "تأمین‌کننده تجهیزات کشاورزی",
};

export const BUSINESS_KIND_SHORT_LABELS: Record<BusinessKind, string> = {
  PRODUCT: "محصولات کشاورزی",
  INPUTS: "نهاده",
  EQUIPMENT: "تجهیزات",
};

export const BUSINESS_KIND_SUBTITLES: Record<BusinessKind, string> = {
  PRODUCT: "فروش و تأمین محصولات کشاورزی",
  INPUTS: "فروش و تأمین نهاده‌های کشاورزی",
  EQUIPMENT: "فروش و تأمین تجهیزات و ماشین‌آلات کشاورزی",
};

export const buildApplyKindHref = (
  kind: BusinessKind,
  applicationId?: number | null,
) => {
  const base =
    kind === "INPUTS"
      ? "/inputs-suppliers/apply"
      : kind === "EQUIPMENT"
        ? "/equipment-suppliers/apply"
        : "/product-suppliers/apply";
  if (applicationId != null && applicationId > 0) {
    return `${base}?applicationId=${applicationId}`;
  }
  return base;
};

export type BusinessManageTab =
  | "requests"
  | "inquiries"
  | "contracts"
  | "catalog";

export const buildBusinessManageHref = (
  businessId: number,
  kind: BusinessKind,
  tab: BusinessManageTab = "requests",
) => {
  const params = new URLSearchParams({ kind, tab });
  return `/profile/business/${businessId}?${params.toString()}`;
};

export const businessKindFeedPath = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "/inputs-suppliers";
  if (kind === "EQUIPMENT") return "/equipment-suppliers";
  return "/product-suppliers";
};

export const businessKindRequestPath = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "/inputs-suppliers/request";
  if (kind === "EQUIPMENT") return "/equipment-suppliers/request";
  return "/product-suppliers/request";
};

export const businessOwnerListingsPath = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "/me/business/inputs/listings";
  if (kind === "EQUIPMENT") return "/me/business/equipment/listings";
  return "/me/business/product/listings";
};

export const businessKindCatalogPluralLabel = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "نهاده‌ها";
  if (kind === "EQUIPMENT") return "تجهیزات";
  return "محصولات";
};

export const businessKindCatalogSingularLabel = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "نهاده";
  if (kind === "EQUIPMENT") return "تجهیزات";
  return "محصول";
};

export const businessKindSuppliersFeedTitle = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "تأمین‌کنندگان نهاده";
  if (kind === "EQUIPMENT") return "تأمین‌کنندگان تجهیزات";
  return "تأمین‌کنندگان محصول";
};

export const businessKindChildFromHub = (
  hub: Pick<MyBusinessHub, "product" | "inputs" | "equipment"> | null | undefined,
  kind: BusinessKind,
): BusinessChildProfile | null | undefined => {
  if (kind === "INPUTS") return hub?.inputs;
  if (kind === "EQUIPMENT") return hub?.equipment;
  return hub?.product;
};

export const buildBusinessPublicHref = (slug: string, kind: BusinessKind) => {
  if (kind === "INPUTS") return `/inputs-suppliers/${slug}`;
  if (kind === "EQUIPMENT") return `/equipment-suppliers/${slug}`;
  return `/product-suppliers/${slug}`;
};

export const supplierListingReviewsResource = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "inputs-supply/listings";
  if (kind === "EQUIPMENT") return "equipment-supply/listings";
  return "product-supply/listings";
};

export const buildSupplierListingDetailHref = (
  slug: string,
  listingId: number,
  kind: BusinessKind,
) => {
  const base =
    kind === "INPUTS"
      ? `/inputs-suppliers/${slug}/items`
      : kind === "EQUIPMENT"
        ? `/equipment-suppliers/${slug}/items`
        : `/product-suppliers/${slug}/items`;
  return `${base}/${listingId}`;
};

export const isBusinessKind = (
  value: string | null | undefined,
): value is BusinessKind =>
  value === "PRODUCT" || value === "INPUTS" || value === "EQUIPMENT";

export const resolveKindTradeName = (
  child?: { name?: string | null } | null,
) => {
  const fromChild = child?.name?.trim();
  if (fromChild) return fromChild;
  return "کسب‌وکار";
};

export const resolveKindDescription = (
  child?: { description?: string | null } | null,
) => child?.description?.trim() || null;

export const resolveKindLogoSource = (
  child?: {
    logoUrl?: string | null;
    logoPath?: string | null;
    media?: { logoUrl?: string | null };
  } | null,
) => child?.logoUrl || child?.media?.logoUrl || child?.logoPath || null;

export const resolveKindGallery = (
  child?: {
    galleryPaths?: string[];
    media?: {
      gallery?: Array<{ path: string; url: string }>;
    };
  } | null,
) =>
  child?.media?.gallery ??
  (child?.galleryPaths ?? []).map((path) => ({
    path,
    url: path,
  }));

export const resolveKindVideo = (
  child?: {
    videoPublicId?: string | null;
    media?: {
      videoPublicId?: string | null;
      video?: BusinessProfile["media"] extends infer M
        ? M extends { video?: infer V }
          ? V
          : null
        : null;
    };
  } | null,
) => ({
  videoPublicId: child?.media?.videoPublicId ?? child?.videoPublicId ?? null,
  video: child?.media?.video ?? null,
});
