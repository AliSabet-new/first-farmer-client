"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

export type SupplierProductStatus = "ACTIVE" | "INACTIVE";

export const useSupplierProductVisibility = (
  productId: number,
  businessId?: number,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (status: SupplierProductStatus) => {
      return api.patch(`/supplier-products/${productId}/visibility`, {
        body: { status },
        params: businessId ? { businessId } : undefined,
      });
    },
    onSuccess: (_data, status) => {
      toast.success(status === "ACTIVE" ? "محصول فعال شد" : "محصول غیرفعال شد");
      void queryClient.invalidateQueries({ queryKey: businessKeys.all });
      void queryClient.invalidateQueries({ queryKey: supplierProductKeys.all });
      void queryClient.invalidateQueries({
        queryKey: supplierProductKeys.mineOne(productId),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "تغییر وضعیت ناموفق بود");
    },
  });
};
