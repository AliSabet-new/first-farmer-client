"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import { pairedGeoFields } from "@/features/businesses/api/use-create-supplier-application.api";
import type { ApiResponse, MyBusinessHub } from "@/features/businesses/types";
import {
  toInstagramUrl,
  toTelegramUrl,
  toWebsiteUrl,
} from "@/features/businesses/utils/contact-link.utils";
import type { ServiceProfileMine } from "@/features/service-providers/types";

export type UpdateServiceProfilePayload = {
  name?: string;
  description?: string | null;
  contactPhone?: string | null;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  whatsappPhone?: string | null;
  address?: string | null;
  addressLine?: string | null;
  latitude?: number;
  longitude?: number;
  cityId?: number | null;
  coverageNotes?: string | null;
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  presenceSharingEnabled?: boolean;
  videoPublicId?: string | null;
  clearVideo?: boolean;
  logo?: File | null;
  gallery?: File[];
  keptGalleryPaths?: string[];
  clearLogo?: boolean;
  specialtyPayload?: Record<string, unknown>;
};

const SERVICE_PROFILE_ENDPOINT = "/me/service/profile";

export const useUpdateServiceProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateServiceProfilePayload) => {
      const keptGalleryPaths = payload.keptGalleryPaths;
      const shouldTouchGallery =
        keptGalleryPaths !== undefined || (payload.gallery?.length ?? 0) > 0;
      const hasMedia =
        Boolean(payload.logo) ||
        (payload.gallery?.length ?? 0) > 0 ||
        shouldTouchGallery ||
        payload.clearLogo;

      const body: Record<string, unknown> = {};
      if (payload.name !== undefined) body.name = payload.name;
      if (payload.description !== undefined) body.description = payload.description;
      if (payload.contactPhone !== undefined) body.contactPhone = payload.contactPhone;
      if (payload.whatsappPhone !== undefined) {
        body.whatsappPhone = payload.whatsappPhone;
      }
      if (payload.websiteUrl !== undefined) {
        body.websiteUrl =
          payload.websiteUrl === null
            ? null
            : (toWebsiteUrl(payload.websiteUrl) ?? null);
      }
      if (payload.instagramUrl !== undefined) {
        body.instagramUrl =
          payload.instagramUrl === null
            ? null
            : (toInstagramUrl(payload.instagramUrl) ?? null);
      }
      if (payload.telegramUrl !== undefined) {
        body.telegramUrl =
          payload.telegramUrl === null
            ? null
            : (toTelegramUrl(payload.telegramUrl) ?? null);
      }
      if (payload.coverageProvinceIds !== undefined) {
        body.coverageProvinceIds = payload.coverageProvinceIds;
        body.coverageNotes = payload.coverageNotes ?? null;
      }
      if (payload.coverageNationwide !== undefined) {
        body.coverageNationwide = payload.coverageNationwide;
      }
      if (payload.presenceSharingEnabled !== undefined) {
        body.presenceSharingEnabled = payload.presenceSharingEnabled;
      }
      if (payload.cityId !== undefined) body.cityId = payload.cityId;
      if (payload.address !== undefined || payload.addressLine !== undefined) {
        body.address = payload.address ?? payload.addressLine;
      }
      Object.assign(
        body,
        pairedGeoFields(payload.latitude, payload.longitude),
      );
      if (payload.clearVideo) body.videoPublicId = null;
      else if (payload.videoPublicId) body.videoPublicId = payload.videoPublicId;
      if (payload.specialtyPayload !== undefined) {
        body.specialtyPayload = payload.specialtyPayload;
      }

      if (Object.keys(body).length > 0) {
        await api.patch<ApiResponse<ServiceProfileMine>, Record<string, unknown>>(
          SERVICE_PROFILE_ENDPOINT,
          { body },
        );
      }

      if (hasMedia) {
        const formData = new FormData();
        if (payload.clearLogo) formData.append("logoPath", "");
        if (shouldTouchGallery) {
          formData.append(
            "galleryPaths",
            JSON.stringify(keptGalleryPaths ?? []),
          );
        }
        if (payload.logo) formData.append("logo", payload.logo);
        for (const file of payload.gallery ?? []) {
          formData.append("gallery", file);
        }
        await apiForm.patch<ApiResponse<ServiceProfileMine>>(
          SERVICE_PROFILE_ENDPOINT,
          { body: formData },
        );
      }

      const response =
        await api.get<ApiResponse<MyBusinessHub>>("/me/business");
      return response.data ?? null;
    },
    onSuccess: () => {
      toast.success("پروفایل خدمات به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: businessKeys.all });
    },
    onError: (error: Error) =>
      toast.error(error.message || "به‌روزرسانی ناموفق بود"),
  });
};
