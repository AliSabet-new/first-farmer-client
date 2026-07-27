"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { ApiResponse, BusinessProfile } from "@/features/businesses/types";

export type UpdateBusinessPayload = {
  name?: string;
  description?: string | null;
  contactPhone?: string;
  provinceId?: number;
  cityId?: number;
  capacityNotes?: string | null;
  coverageNotes?: string | null;
  offeredServices?: string[];
  whatsappPhone?: string | null;
  specialtyProfile?: Record<string, unknown> | null;
  markSpecialtyComplete?: boolean;
  videoPublicId?: string | null;
  clearVideo?: boolean;
  gallery?: File[];
  logo?: File | null;
  cover?: File | null;
  keptGalleryPaths?: string[];
};

export const useUpdateBusiness = (businessId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateBusinessPayload) => {
      const form = new FormData();
      const append = (key: string, value: string | number | boolean | null | undefined) => {
        if (value === undefined || value === null || value === "") return;
        form.append(key, String(value));
      };
      append("name", payload.name);
      append("description", payload.description);
      append("contactPhone", payload.contactPhone);
      append("provinceId", payload.provinceId);
      append("cityId", payload.cityId);
      append("capacityNotes", payload.capacityNotes);
      append("coverageNotes", payload.coverageNotes);
      append("whatsappPhone", payload.whatsappPhone);
      append("videoPublicId", payload.videoPublicId);
      append("clearVideo", payload.clearVideo);
      if (payload.offeredServices) {
        form.append("offeredServices", JSON.stringify(payload.offeredServices));
      }
      if (payload.specialtyProfile !== undefined) {
        form.append("specialtyProfile", JSON.stringify(payload.specialtyProfile));
      }
      if (payload.markSpecialtyComplete != null) {
        form.append("markSpecialtyComplete", String(payload.markSpecialtyComplete));
      }
      if (payload.keptGalleryPaths) {
        form.append("keptGalleryPaths", JSON.stringify(payload.keptGalleryPaths));
      }
      for (const file of payload.gallery ?? []) form.append("gallery", file);
      if (payload.logo) form.append("logo", payload.logo);
      if (payload.cover) form.append("cover", payload.cover);

      const response = await apiForm.patch<ApiResponse<BusinessProfile>>(
        `/businesses/me/${businessId}`,
        { body: form },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("اطلاعات کسب‌وکار به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: businessKeys.all });
      queryClient.invalidateQueries({ queryKey: ["businesses", "me", businessId, "trust"] });
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی ناموفق بود"),
  });
};
