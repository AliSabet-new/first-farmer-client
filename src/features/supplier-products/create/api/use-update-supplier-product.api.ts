"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { CreateSupplierProductFormValues } from "@/features/supplier-products/create/api/create-supplier-product.schema";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

export type UpdateSupplierProductPayload = CreateSupplierProductFormValues & {
  media?: File[];
  keptMediaIds?: number[];
  businessId?: number;
  /** When true, clears capacity fields on the server. */
  clearCapacity?: boolean;
  clearBasePrice?: boolean;
  clearCatalogProduct?: boolean;
};

const appendIfPresent = (
  formData: FormData,
  key: string,
  value: string | number | boolean | null | undefined,
) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const useUpdateSupplierProduct = (productId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateSupplierProductPayload) => {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("categoryId", String(payload.categoryId));
      formData.append("priceUnit", payload.priceUnit);
      formData.append("minOrderUnit", payload.minOrderUnit);
      formData.append("status", payload.status);
      formData.append("description", payload.description?.trim() ?? "");
      formData.append("capacityNotes", payload.capacityNotes?.trim() ?? "");
      formData.append("seasonalityNotes", payload.seasonalityNotes?.trim() ?? "");
      formData.append("packagingNotes", payload.packagingNotes?.trim() ?? "");
      appendIfPresent(formData, "minOrderQty", payload.minOrderQty);
      appendIfPresent(formData, "businessId", payload.businessId);

      if (payload.clearCatalogProduct) {
        formData.append("catalogProductId", "null");
      } else {
        appendIfPresent(formData, "catalogProductId", payload.catalogProductId);
      }

      if (payload.clearBasePrice) {
        formData.append("basePrice", "null");
      } else {
        appendIfPresent(formData, "basePrice", payload.basePrice);
      }

      if (payload.clearCapacity) {
        formData.append("capacityAmount", "null");
      } else {
        appendIfPresent(formData, "capacityAmount", payload.capacityAmount);
        appendIfPresent(formData, "capacityUnit", payload.capacityUnit);
        appendIfPresent(formData, "capacityPeriod", payload.capacityPeriod);
      }

      if (payload.keptMediaIds !== undefined) {
        formData.append("keptMediaIds", JSON.stringify(payload.keptMediaIds));
      }

      for (const file of payload.media ?? []) {
        formData.append("media", file);
      }

      return apiForm.patch(`/supplier-products/${productId}`, { body: formData });
    },
    onSuccess: () => {
      toast.success("محصول ویترین به‌روزرسانی شد");
      void queryClient.invalidateQueries({ queryKey: businessKeys.all });
      void queryClient.invalidateQueries({ queryKey: supplierProductKeys.all });
      void queryClient.invalidateQueries({
        queryKey: supplierProductKeys.mineOne(productId),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ویرایش محصول انجام نشد");
    },
  });
};
