"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";

import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import { pairedGeoFields } from "@/features/businesses/api/use-create-supplier-application.api";
import type {
  ApiResponse,
  BusinessKind,
  MyBusinessHub,
} from "@/features/businesses/types";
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
  businessId?: number;
};

const normalizeContactPayload = (payload: UpdateBusinessPayload) => ({
  contactPhone: payload.contactPhone,
  websiteUrl:
    payload.websiteUrl === null
      ? null
      : payload.websiteUrl !== undefined
        ? (toWebsiteUrl(payload.websiteUrl) ?? null)
        : undefined,
  instagramUrl:
    payload.instagramUrl === null
      ? null
      : payload.instagramUrl !== undefined
        ? (toInstagramUrl(payload.instagramUrl) ?? null)
        : undefined,
  telegramUrl:
    payload.telegramUrl === null
      ? null
      : payload.telegramUrl !== undefined
        ? (toTelegramUrl(payload.telegramUrl) ?? null)
        : undefined,
  whatsappPhone: payload.whatsappPhone,
});

const childEndpoint = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "/me/business/inputs";
  if (kind === "EQUIPMENT") return "/me/business/equipment";
  return "/me/business/product";
};

export const useUpdateBusiness = (_businessId?: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateBusinessPayload) => {
      const contact = normalizeContactPayload(payload);
      const keptGalleryPaths = payload.keptGalleryPaths ?? payload.galleryPaths;
      const shouldTouchGallery =
        keptGalleryPaths !== undefined || (payload.gallery?.length ?? 0) > 0;
      const hasChildMedia =
        Boolean(payload.logo) ||
        (payload.gallery?.length ?? 0) > 0 ||
        shouldTouchGallery ||
        payload.clearLogo;

      if (payload.kind) {
        const childBody: Record<string, unknown> = {};
        if (payload.name !== undefined) childBody.name = payload.name;
        if (payload.description !== undefined)
          childBody.description = payload.description;
        if (payload.coverageProvinceIds !== undefined) {
          childBody.coverageProvinceIds = payload.coverageProvinceIds;
          childBody.coverageNotes = payload.coverageNotes ?? null;
        }
        if (payload.cityId !== undefined) childBody.cityId = payload.cityId;
        if (payload.address !== undefined || payload.addressLine !== undefined) {
          childBody.address = payload.address ?? payload.addressLine;
        }
        const childGeo = pairedGeoFields(payload.latitude, payload.longitude);
        Object.assign(childBody, childGeo);
        if (payload.clearVideo) childBody.videoPublicId = null;
        else if (payload.videoPublicId)
          childBody.videoPublicId = payload.videoPublicId;
        if (payload.businessId) childBody.businessId = payload.businessId;

        if (Object.keys(childBody).length > 0) {
          await api.patch<ApiResponse<MyBusinessHub>, Record<string, unknown>>(
            childEndpoint(payload.kind),
            { body: childBody },
          );
        }

        if (hasChildMedia) {
          const formData = new FormData();
          if (payload.clearLogo) formData.append("logoPath", "");
          if (shouldTouchGallery) {
            formData.append(
              "galleryPaths",
              JSON.stringify(keptGalleryPaths ?? []),
            );
          }
          if (payload.logo) formData.append("logo", payload.logo);
          for (const file of payload.gallery ?? [])
            formData.append("gallery", file);

          await apiForm.patch<ApiResponse<MyBusinessHub>>(
            childEndpoint(payload.kind),
            {
              body: formData,
            },
          );
        }
      }

      const hasContactOrStatus =
        contact.contactPhone !== undefined ||
        contact.websiteUrl !== undefined ||
        contact.instagramUrl !== undefined ||
        contact.telegramUrl !== undefined ||
        contact.whatsappPhone !== undefined ||
        payload.status !== undefined;

      if (hasContactOrStatus) {
        const response = await api.patch<
          ApiResponse<MyBusinessHub>,
          Record<string, unknown>
        >("/me/business", {
          body: {
            ...contact,
            status: payload.status,
            businessId: payload.businessId,
          },
        });
        return response.data ?? null;
      }

      const response =
        await api.get<ApiResponse<MyBusinessHub>>("/me/business");
      return response.data ?? null;
    },
    onSuccess: () => {
      toast.success("اطلاعات کسب‌وکار به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: businessKeys.all });
    },
    onError: (error: Error) =>
      toast.error(error.message || "به‌روزرسانی ناموفق بود"),
  });
};
