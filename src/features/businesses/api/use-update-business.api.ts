"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { ApiResponse, BusinessKind, MyBusinessHub } from "@/features/businesses/types";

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
  logo?: File | null;
  gallery?: File[];
  keptGalleryPaths?: string[];
  clearVideo?: boolean;
};

export const useUpdateBusiness = (_businessId?: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateBusinessPayload) => {
      if (payload.kind && (payload.name !== undefined || payload.description !== undefined)) {
        await api.patch<ApiResponse<MyBusinessHub>, Record<string, unknown>>(
          payload.kind === "INPUTS" ? "/me/business/inputs" : "/me/business/product",
          {
            body: {
              name: payload.name,
              description: payload.description,
            },
          },
        );
      }

      const response = await api.patch<ApiResponse<MyBusinessHub>, Record<string, unknown>>(
        "/me/business",
        {
          body: {
            contactPhone: payload.contactPhone,
            websiteUrl: payload.websiteUrl,
            instagramUrl: payload.instagramUrl,
            telegramUrl: payload.telegramUrl,
            whatsappPhone: payload.whatsappPhone,
            address: payload.address ?? payload.addressLine,
            latitude: payload.latitude,
            longitude: payload.longitude,
            cityId: payload.cityId,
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
