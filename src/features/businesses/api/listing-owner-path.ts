import type { BusinessKind } from "@/features/businesses/business-kind";
import {
  businessOwnerListingsPath,
  isBusinessKind,
} from "@/features/businesses/business-kind";

export const listingOwnerPath = (kind: BusinessKind) => businessOwnerListingsPath(kind);

export const parseListingKind = (value: string | null | undefined): BusinessKind =>
  isBusinessKind(value) ? value : "PRODUCT";
