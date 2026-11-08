import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { CreateProductFormValues } from "@/features/products/create/api/create-product.schema";
import { weightUnitToApi } from "@/features/products/create/components/product-weight-input.view";
import {
  PRE_SALE_DAYS_DEFAULT,
  usesHarvestWindow,
} from "@/features/products/utils/product-listing-expiry";

export type CreateProductPayload = CreateProductFormValues & {
  media: File[];
  videoPublicId?: string | null;
  businessId?: number;
};

type CreateProductResponse = {
  status: "success" | "error";
  message: string;
  data?: {
    id: number;
  };
};

const appendIfPresent = (
  formData: FormData,
  key: string,
  value: string | number | boolean | null | undefined,
) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<CreateProductResponse, Error, CreateProductPayload>({
    mutationFn: async (payload) => {
      const formData = new FormData();

      formData.append("title", payload.title);
      formData.append("phone", payload.phone);
      formData.append("categoryId", String(payload.categoryId));
      formData.append("cityId", String(payload.cityId));
      formData.append("price", String(payload.isNegotiable ? 0 : payload.price));
      formData.append("isFixedPrice", String(payload.isFixedPrice));
      formData.append("isNegotiable", String(payload.isNegotiable));
      formData.append("isExchangeable", String(payload.isExchangeable));

      appendIfPresent(formData, "description", payload.description);
      appendIfPresent(formData, "weight", payload.weight);
      appendIfPresent(formData, "weightUnit", weightUnitToApi(payload.weightUnit));
      if (!payload.isNegotiable) {
        appendIfPresent(formData, "discount", payload.discount);
      }
      appendIfPresent(formData, "latitude", payload.latitude);
      appendIfPresent(formData, "longitude", payload.longitude);
      appendIfPresent(formData, "address", payload.address);
      appendIfPresent(formData, "district", payload.district);
      appendIfPresent(formData, "plantedAt", payload.plantedAt);
      appendIfPresent(formData, "harvestedAt", payload.harvestedAt);
      appendIfPresent(formData, "processStatus", payload.processStatus || undefined);
      if (payload.processStatus === "PRE_SALE") {
        appendIfPresent(
          formData,
          "preSaleDays",
          payload.preSaleDays ?? PRE_SALE_DAYS_DEFAULT,
        );
      }
      if (usesHarvestWindow(payload.processStatus)) {
        formData.append(
          "harvestWindowDays",
          payload.harvestWindowDays == null ? "" : String(payload.harvestWindowDays),
        );
      }
      if (payload.attributes && Object.keys(payload.attributes).length > 0) {
        formData.append("attributes", JSON.stringify(payload.attributes));
      }
      appendIfPresent(formData, "videoPublicId", payload.videoPublicId ?? undefined);
      appendIfPresent(formData, "businessId", payload.businessId);

      for (const file of payload.media) {
        formData.append("media", file);
      }

      return apiForm.post<CreateProductResponse>("/owner-products", { body: formData });
    },
    onSuccess: (data) => {
      if (data.status === "success") {
        toast.success(data.message || "محصول با موفقیت ثبت شد");
        void queryClient.invalidateQueries({ queryKey: businessKeys.all });
        return;
      }
      toast.error(data.message);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
