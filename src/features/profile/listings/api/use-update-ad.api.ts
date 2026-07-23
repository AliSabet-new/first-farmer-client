"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import type { CreateAdFormValues } from "@/features/ads/create/api/create-ad.schema";

export type UpdateAdPayload = CreateAdFormValues & {
  media?: File[];
  keptMediaIds?: number[];
  videoPublicId?: string | null;
};

const appendIfPresent = (
  formData: FormData,
  key: string,
  value: string | number | boolean | null | undefined,
) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const useUpdateAd = (adId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateAdPayload) => {
      const formData = new FormData();

      formData.append("title", payload.title);
      formData.append("categoryId", String(payload.categoryId));
      formData.append("provinceId", String(payload.provinceId));
      formData.append("cityId", String(payload.cityId));
      formData.append("listingType", payload.listingType);
      formData.append("isFixedPrice", String(payload.isFixedPrice));
      formData.append("isNegotiable", String(payload.isNegotiable));
      formData.append("isExchangeable", String(payload.isExchangeable));
      formData.append("contactPhone", payload.contactPhone);

      appendIfPresent(formData, "description", payload.description);
      if (!payload.isNegotiable) {
        appendIfPresent(formData, "price", payload.price);
        appendIfPresent(formData, "discount", payload.discount);
      }
      appendIfPresent(formData, "latitude", payload.latitude);
      appendIfPresent(formData, "longitude", payload.longitude);
      appendIfPresent(formData, "address", payload.address);
      appendIfPresent(formData, "district", payload.district);
      appendIfPresent(formData, "videoPublicId", payload.videoPublicId ?? undefined);
      if (payload.attributes && Object.keys(payload.attributes).length > 0) {
        formData.append("attributes", JSON.stringify(payload.attributes));
      }

      if (payload.keptMediaIds !== undefined) {
        formData.append("keptMediaIds", JSON.stringify(payload.keptMediaIds));
      }

      for (const file of payload.media ?? []) {
        formData.append("media", file);
      }

      return apiForm.patch(`/classified-listings/${adId}`, { body: formData });
    },
    onSuccess: () => {
      toast.success("آگهی با موفقیت ویرایش شد");
      queryClient.invalidateQueries({ queryKey: ["profile", "my-ad", adId] });
      queryClient.invalidateQueries({ queryKey: ["profile", "my-ads"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ویرایش آگهی انجام نشد");
    },
  });
};
