"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";

import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { ApiResponse, BusinessKind, MyBusinessHub } from "@/features/businesses/types";
import {
  toInstagramUrl,
  toTelegramUrl,
  toWebsiteUrl,
} from "@/features/businesses/utils/contact-link.utils";

export type UpdateBusinessPayload = {
  kind?: BusinessKind;
  name?: string;
  description?: string | null;
  contactPhone?: string;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  whatsappPhone?: string | null;
  address?: string | null;
  addressLine?: string | null;
  latitude?: number;
  longitude?: number;
  cityId?: number;
  provinceId?: number;
  videoPublicId?: string | null;
  logoPath?: string | null;
  coverPath?: string | null;
  galleryPaths?: string[];
  status?: "ACTIVE" | "INACTIVE";
  coverageNotes?: string | null;
  coverageProvinceIds?: number[];
  logo?: File | null;
  gallery?: File[];
  keptGalleryPaths?: string[];
  clearLogo?: boolean;
  clearVideo?: boolean;
};

const normalizeContactPayload = (payload: UpdateBusinessPayload) => ({
  contactPhone: payload.contactPhone,
  websiteUrl:
    payload.websiteUrl === null
      ? null
      : payload.websiteUrl !== undefined
        ? toWebsiteUrl(payload.websiteUrl) ?? null
        : undefined,
  instagramUrl:
    payload.instagramUrl === null
      ? null
      : payload.instagramUrl !== undefined
        ? toInstagramUrl(payload.instagramUrl) ?? null
        : undefined,
  telegramUrl:
    payload.telegramUrl === null
      ? null
      : payload.telegramUrl !== undefined
        ? toTelegramUrl(payload.telegramUrl) ?? null
        : undefined,
  whatsappPhone: payload.whatsappPhone,
});

export const useUpdateBusiness = (_businessId?: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateBusinessPayload) => {
      const childBody: Record<string, unknown> = {};
      if (payload.name !== undefined) childBody.name = payload.name;
      if (payload.description !== undefined) childBody.description = payload.description;
      if (payload.coverageProvinceIds !== undefined) {
        childBody.coverageProvinceIds = payload.coverageProvinceIds;
        childBody.coverageNotes = payload.coverageNotes ?? null;
      }

      if (payload.kind && Object.keys(childBody).length > 0) {
        await api.patch<ApiResponse<MyBusinessHub>, Record<string, unknown>>(
          payload.kind === "INPUTS" ? "/me/business/inputs" : "/me/business/product",
          { body: childBody },
        );
      }

      const contact = normalizeContactPayload(payload);
      const hasFiles = Boolean(payload.logo) || (payload.gallery?.length ?? 0) > 0;
      const keptGalleryPaths = payload.keptGalleryPaths ?? payload.galleryPaths;
      const shouldTouchGallery = keptGalleryPaths !== undefined || (payload.gallery?.length ?? 0) > 0;

      if (hasFiles || shouldTouchGallery || payload.clearLogo) {
        const formData = new FormData();
        if (contact.contactPhone) formData.append("contactPhone", contact.contactPhone);
        if (contact.websiteUrl != null) formData.append("websiteUrl", contact.websiteUrl);
        if (contact.instagramUrl != null) formData.append("instagramUrl", contact.instagramUrl);
        if (contact.telegramUrl != null) formData.append("telegramUrl", contact.telegramUrl);
        if (contact.whatsappPhone != null) formData.append("whatsappPhone", contact.whatsappPhone);
        const address = payload.address ?? payload.addressLine;
        if (address != null) formData.append("address", address);
        if (payload.latitude != null) formData.append("latitude", String(payload.latitude));
        if (payload.longitude != null) formData.append("longitude", String(payload.longitude));
        if (payload.cityId != null) formData.append("cityId", String(payload.cityId));
        if (payload.provinceId != null) formData.append("provinceId", String(payload.provinceId));
        if (payload.videoPublicId) formData.append("videoPublicId", payload.videoPublicId);
        if (payload.status) formData.append("status", payload.status);
        if (payload.clearLogo) formData.append("logoPath", "");
        if (shouldTouchGallery) {
          formData.append("galleryPaths", JSON.stringify(keptGalleryPaths ?? []));
        }
        if (payload.logo) formData.append("logo", payload.logo);
        for (const file of payload.gallery ?? []) formData.append("gallery", file);

        const response = await apiForm.patch<ApiResponse<MyBusinessHub>>("/me/business", {
          body: formData,
        });
        return response.data?.business ?? null;
      }

      const response = await api.patch<ApiResponse<MyBusinessHub>, Record<string, unknown>>(
        "/me/business",
        {
          body: {
            ...contact,
            address: payload.address ?? payload.addressLine,
            latitude: payload.latitude,
            longitude: payload.longitude,
            cityId: payload.cityId,
            provinceId: payload.provinceId,
            videoPublicId: payload.videoPublicId || undefined,
            logoPath: payload.logoPath,
            coverPath: payload.coverPath,
            galleryPaths: payload.galleryPaths,
            status: payload.status,
          },
        },
      );
      return response.data?.business ?? null;
    },
    onSuccess: () => {
      toast.success("اطلاعات کسب‌وکار به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: businessKeys.all });
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی ناموفق بود"),
  });
};
