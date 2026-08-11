"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import type { ApiResponse, PriceUnit, SupplierCapacityPeriod } from "@/features/businesses/types";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

export type MySupplierProductDetail = {
  id: number;
  businessId: number;
  categoryId: number;
  catalogProductId?: number | null;
  title: string;
  description?: string | null;
  unit?: PriceUnit | string | null;
  priceUnit?: PriceUnit | string | null;
  basePrice?: string | number | null;
  minOrderQty?: string | number | null;
  minOrderUnit?: PriceUnit | string | null;
  capacityAmount?: string | number | null;
  capacityUnit?: PriceUnit | string | null;
  capacityPeriod?: SupplierCapacityPeriod | string | null;
  capacityNotes?: string | null;
  seasonalityNotes?: string | null;
  packagingNotes?: string | null;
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
};

export const useMySupplierProduct = (
  productId: number,
  options?: { businessId?: number; enabled?: boolean },
) => {
  const businessId = options?.businessId;
  return useQuery({
    queryKey: [...supplierProductKeys.mineOne(productId), businessId ?? null],
    enabled: productId > 0 && (options?.enabled ?? true),
    queryFn: async () => {
      const response = await api.get<ApiResponse<MySupplierProductDetail>>(
        `/supplier-products/mine/${productId}`,
        {
          params: businessId ? { businessId } : undefined,
        },
      );
      return response.data;
    },
  });
};
