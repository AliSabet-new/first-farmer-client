import type { BusinessKind } from "@/features/businesses/business-kind";
import {
  businessKindCatalogSingularLabel,
  businessOwnerListingsPath,
  isBusinessKind,
} from "@/features/businesses/business-kind";

export const listingOwnerPath = (kind: BusinessKind) => businessOwnerListingsPath(kind);

export const supplierListingBuyHref = (kind: BusinessKind, listingId: number) => {
  const base =
    kind === "INPUTS"
      ? "/inputs-supply"
      : kind === "EQUIPMENT"
        ? "/equipment-supply"
        : "/product-supply";
  return `/api/v1${base}/listings/${listingId}/buy`;
};

export const adminSupplierListingCreatePath = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "/admin/inputs-supply/listings";
  if (kind === "EQUIPMENT") return "/admin/equipment-supply/listings";
  return "/admin/product-supply/listings";
};

export const adminSupplierListingNewHref = (businessId: number, kind: BusinessKind) =>
  `/admin/supplier-listings/new?businessId=${businessId}&kind=${kind}`;

export const adminSupplierCatalogAddLabel = (kind: BusinessKind) =>
  `ثبت ${businessKindCatalogSingularLabel(kind)}`;

export const parseListingKind = (value: string | null | undefined): BusinessKind =>
  isBusinessKind(value) ? value : "PRODUCT";
