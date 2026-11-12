"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import type { ApiResponse, PriceUnit, SupplierCapacityPeriod } from "@/features/businesses/types";
import type { ListingVideo } from "@/features/video/api/video.types";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { listingOwnerPath } from "@/features/businesses/api/listing-owner-path";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

export type MySupplierProductDetail = {
  id: number;
  businessId: number;
  categoryId?: number | null;
  catalogProductId?: number | null;
  title: string;
  description?: string | null;
  unit?: PriceUnit | string | null;
  priceUnit?: PriceUnit | string | null;
  basePrice?: string | number | null;
  /** Percent discount 0–100 on basePrice. */
  discount?: string | number | null;
  minOrderQty?: string | number | null;
  minOrderUnit?: PriceUnit | string | null;
  capacityAmount?: string | number | null;
  capacityUnit?: PriceUnit | string | null;
  capacityPeriod?: SupplierCapacityPeriod | string | null;
  capacityNotes?: string | null;
  seasonalityNotes?: string | null;
  packagingNotes?: string | null;
  variety?: string | null;
  grade?: string | null;
  originRegion?: string | null;
  moistureNotes?: string | null;
  activityCategory?: string | null;
  brand?: string | null;
  originType?: string | null;
  originCountry?: string | null;
  itemCondition?: string | null;
  packSize?: string | null;
  specs?: Record<string, string> | null;
  availabilityStatus?: "READY" | "INQUIRY" | "LIMITED" | string | null;
  status?: "ACTIVE" | "INACTIVE" | string;
  coverImage?: string | null;
  category?: { id: number; name: string | null; slug: string | null } | null;
  catalogProduct?: { id: number; name: string | null; slug: string | null } | null;
  media?: Array<{
    id: number;
    filePath: string;
    mediaKind: "IMAGE" | "VIDEO" | string;
    sortOrder: number;
  }>;
  video?: ListingVideo | null;
  listingMode?: "INQUIRY" | "BUY_LINK" | null;
  buyUrl?: string | null;
};

export const useMySupplierProduct = (
  productId: number,
  options?: { businessId?: number; kind?: BusinessKind; enabled?: boolean },
) => {
  const kind = options?.kind ?? "PRODUCT";
  return useQuery({
    queryKey: [...supplierProductKeys.mineOne(productId, kind), options?.businessId ?? null],
    enabled: productId > 0 && (options?.enabled ?? true),
    queryFn: async () => {
      const response = await api.get<ApiResponse<MySupplierProductDetail>>(
        `${listingOwnerPath(kind)}/${productId}`,
      );
      return response.data;
    },
  });
};
