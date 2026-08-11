"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";

import type { CreateSupplierProductFormValues } from "@/features/supplier-products/create/api/create-supplier-product.schema";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

export type CreateSupplierProductPayload = CreateSupplierProductFormValues & {
  media: File[];
  businessId?: number;
};

type CreateSupplierProductResponse = {
  status: "success" | "error";
  message: string;
  data?: { id: number; businessId?: number };
};

const appendIfPresent = (
  formData: FormData,
  key: string,
  value: string | number | boolean | null | undefined,
) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const useCreateSupplierProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<CreateSupplierProductResponse, Error, CreateSupplierProductPayload>({
    mutationFn: async (payload) => {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("categoryId", String(payload.categoryId));
      formData.append("priceUnit", payload.priceUnit);
      formData.append("minOrderUnit", payload.minOrderUnit);
      formData.append("status", payload.status);
      appendIfPresent(formData, "description", payload.description);
      appendIfPresent(formData, "catalogProductId", payload.catalogProductId);
      appendIfPresent(formData, "basePrice", payload.basePrice);
      appendIfPresent(formData, "minOrderQty", payload.minOrderQty);
      appendIfPresent(formData, "capacityAmount", payload.capacityAmount);
      appendIfPresent(formData, "capacityUnit", payload.capacityUnit);
      appendIfPresent(formData, "capacityPeriod", payload.capacityPeriod);
      appendIfPresent(formData, "capacityNotes", payload.capacityNotes);
      appendIfPresent(formData, "seasonalityNotes", payload.seasonalityNotes);
      appendIfPresent(formData, "packagingNotes", payload.packagingNotes);
      appendIfPresent(formData, "businessId", payload.businessId);

      for (const file of payload.media) {
        formData.append("media", file);
      }

      return apiForm.post<CreateSupplierProductResponse>("/supplier-products", {
        body: formData,
      });
    },
    onSuccess: (data) => {
      if (data.status === "success") {
        toast.success(data.message || "محصول ویترین ثبت شد");
        void queryClient.invalidateQueries({ queryKey: businessKeys.all });
        void queryClient.invalidateQueries({ queryKey: supplierProductKeys.all });
        return;
      }
      toast.error(data.message);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
