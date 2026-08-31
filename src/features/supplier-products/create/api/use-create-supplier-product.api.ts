"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import { listingOwnerPath } from "@/features/businesses/api/listing-owner-path";
import { listingKeys } from "@/features/businesses/api/use-my-listings.api";
import type { BusinessKind } from "@/features/businesses/business-kind";
import type { CreateSupplierProductFormValues } from "@/features/supplier-products/create/api/create-supplier-product.schema";
import { pickInputsSpecs } from "@/features/supplier-products/create/api/create-supplier-product.schema";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

export type CreateSupplierProductPayload = CreateSupplierProductFormValues & {
  media: File[];
  videoPublicId?: string | null;
  businessId?: number;
  kind?: BusinessKind;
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
      formData.append("unit", payload.priceUnit);
      formData.append("priceUnit", payload.priceUnit);
      formData.append("minOrderUnit", payload.minOrderUnit);
      formData.append("status", payload.status);
      appendIfPresent(formData, "description", payload.description);
      if (payload.kind !== "INPUTS") {
        appendIfPresent(formData, "categoryId", payload.categoryId);
      }
      appendIfPresent(formData, "basePrice", payload.basePrice);
      appendIfPresent(formData, "minOrderQty", payload.minOrderQty);
      appendIfPresent(formData, "capacityAmount", payload.capacityAmount);
      appendIfPresent(formData, "capacityUnit", payload.capacityUnit);
      appendIfPresent(formData, "capacityPeriod", payload.capacityPeriod);
      appendIfPresent(formData, "capacityNotes", payload.capacityNotes);

      if (payload.kind === "INPUTS") {
        appendIfPresent(formData, "activityCategory", payload.activityCategory);
        appendIfPresent(formData, "brand", payload.brand);
        appendIfPresent(formData, "originType", payload.originType);
        appendIfPresent(formData, "itemCondition", payload.itemCondition);
        appendIfPresent(formData, "packSize", payload.packSize);
        formData.append(
          "specs",
          JSON.stringify(pickInputsSpecs(payload.activityCategory, payload.specs)),
        );
      } else {
        appendIfPresent(formData, "variety", payload.variety);
        appendIfPresent(formData, "grade", payload.grade);
        appendIfPresent(formData, "originRegion", payload.originRegion);
        appendIfPresent(formData, "moistureNotes", payload.moistureNotes);
        appendIfPresent(formData, "seasonalityNotes", payload.seasonalityNotes);
        appendIfPresent(formData, "packagingNotes", payload.packagingNotes);
      }

      for (const file of payload.media) {
        formData.append("media", file);
      }
      appendIfPresent(formData, "videoPublicId", payload.videoPublicId ?? undefined);

      const kind = payload.kind ?? "PRODUCT";
      return apiForm.post<CreateSupplierProductResponse>(listingOwnerPath(kind), {
        body: formData,
      });
    },
    onSuccess: (data, payload) => {
      if (data.status === "success") {
        toast.success(
          payload.kind === "INPUTS" ? "نهاده ثبت شد" : data.message || "محصول ثبت شد",
        );
        void queryClient.invalidateQueries({ queryKey: businessKeys.all });
        void queryClient.invalidateQueries({ queryKey: listingKeys.all });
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
