import type { BusinessKind } from "@/features/businesses/business-kind";
import { isBusinessKind } from "@/features/businesses/business-kind";

export const listingOwnerPath = (kind: BusinessKind) =>
  kind === "INPUTS" ? "/me/business/inputs/listings" : "/me/business/product/listings";

export const parseListingKind = (value: string | null | undefined): BusinessKind =>
  isBusinessKind(value) ? value : "PRODUCT";
