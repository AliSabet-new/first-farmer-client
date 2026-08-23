"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { listingOwnerPath } from "@/features/businesses/api/listing-owner-path";
import { listingKeys } from "@/features/businesses/api/use-my-listings.api";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

export type SupplierProductStatus = "ACTIVE" | "INACTIVE";

export const useSupplierProductVisibility = (
  productId: number,
  options?: { businessId?: number; kind?: BusinessKind },
) => {
  const queryClient = useQueryClient();
  const kind = options?.kind ?? "PRODUCT";

  return useMutation({
    mutationFn: async (status: SupplierProductStatus) => {
      return api.patch(`${listingOwnerPath(kind)}/${productId}`, {
        body: { status },
      });
    },
    onSuccess: (_data, status) => {
      const noun = kind === "INPUTS" ? "نهاده" : "محصول";
      toast.success(status === "ACTIVE" ? `${noun} فعال شد` : `${noun} غیرفعال شد`);
      void queryClient.invalidateQueries({ queryKey: businessKeys.all });
      void queryClient.invalidateQueries({ queryKey: listingKeys.all });
      void queryClient.invalidateQueries({ queryKey: supplierProductKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "تغییر وضعیت ناموفق بود");
    },
  });
};
