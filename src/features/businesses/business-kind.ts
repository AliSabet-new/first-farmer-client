import type { BusinessProfile } from "@/features/businesses/types";

export const BUSINESS_KINDS = ["PRODUCT", "INPUTS"] as const;
export type BusinessKind = (typeof BUSINESS_KINDS)[number];

export const BUSINESS_KIND_LABELS: Record<BusinessKind, string> = {
  PRODUCT: "تأمین‌کننده محصولات کشاورزی",
  INPUTS: "تأمین‌کننده نهاده",
};

export const BUSINESS_KIND_SHORT_LABELS: Record<BusinessKind, string> = {
  PRODUCT: "محصولات کشاورزی",
  INPUTS: "نهاده",
};

export const BUSINESS_KIND_SUBTITLES: Record<BusinessKind, string> = {
  PRODUCT: "فروش و تأمین محصولات کشاورزی",
  INPUTS: "کود، بذر، سم، نهال و تغذیه گیاه",
};

export const buildApplyKindHref = (kind: BusinessKind) => `/suppliers/apply?kind=${kind}`;

export type BusinessManageTab = "requests" | "inquiries" | "contracts" | "catalog";

export const buildBusinessManageHref = (
  businessId: number,
  kind: BusinessKind,
  tab: BusinessManageTab = "requests",
) => {
  const params = new URLSearchParams({ kind, tab });
  return `/profile/business/${businessId}?${params.toString()}`;
};

export const buildBusinessPublicHref = (slug: string, kind: BusinessKind) =>
  kind === "INPUTS" ? `/inputs/${slug}` : `/suppliers/${slug}`;

export const supplierListingReviewsResource = (kind: BusinessKind) =>
  kind === "INPUTS" ? "inputs-supply/listings" : "product-supply/listings";

export const buildSupplierListingDetailHref = (
  slug: string,
  listingId: number,
  kind: BusinessKind,
) => {
  const base = kind === "INPUTS" ? `/inputs/${slug}/items` : `/suppliers/${slug}/items`;
  return `${base}/${listingId}`;
};

export const isBusinessKind = (value: string | null | undefined): value is BusinessKind =>
  value === "PRODUCT" || value === "INPUTS";

export const resolveKindTradeName = (child?: { name?: string | null } | null) => {
  const fromChild = child?.name?.trim();
  if (fromChild) return fromChild;
  return "کسب‌وکار";
};

export const resolveKindDescription = (child?: { description?: string | null } | null) =>
  child?.description?.trim() || null;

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
