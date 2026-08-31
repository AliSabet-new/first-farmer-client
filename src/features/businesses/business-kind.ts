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

export const resolveKindTradeName = (
  parentName: string | null | undefined,
  child?: { name?: string | null } | null,
) => {
  const fromChild = child?.name?.trim();
  if (fromChild) return fromChild;
  const fromParent = parentName?.trim();
  if (fromParent) return fromParent;
  return "کسب‌وکار";
};
