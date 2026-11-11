"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";

import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { BusinessKind } from "@/features/businesses/business-kind";
import {
  toInstagramUrl,
  toTelegramUrl,
  toWebsiteUrl,
} from "@/features/businesses/utils/contact-link.utils";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

import { normalizeIranPhone } from "@/lib/phone";

export type CreateSupplierApplicationPayload = {
  kind: BusinessKind;
  displayName: string;
  description?: string;
  contactPhone: string;
  websiteUrl?: string;
  instagramUrl?: string;
  telegramUrl?: string;
  whatsappPhone?: string;
  cityId: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  kindPayload: {
    schemaVersion: 1;
    roles: string[];
    activityCategories: string[];
    transactionTypes?: string[];
    cooperationTypes?: string[];
    paymentTerms?: string[];
    coverageProvinceIds: number[];
    coverageNationwide: boolean;
    coverageExport: boolean;
    yearsOfExperience?: number | null;
    interestTags: string[];
    identity?: {
      nationalId: string;
      fatherName: string;
      referralCode?: string | null;
    };
  };
  termsAccepted?: boolean;
  gallery?: File[];
  logo?: File | null;
  cover?: File | null;
  videoPublicId?: string | null;
  keptGalleryPaths?: string[];
};

export { toInstagramUrl, toTelegramUrl, toWebsiteUrl } from "@/features/businesses/utils/contact-link.utils";

const toOptionalPhone = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  try {
    return normalizeIranPhone(trimmed);
  } catch {
    return trimmed;
  }
};

/** API requires latitude and longitude together — omit when only one is set. */
export const pairedGeoFields = (latitude?: number, longitude?: number) => {
  const hasLat = latitude != null && Number.isFinite(latitude);
  const hasLng = longitude != null && Number.isFinite(longitude);
  if (hasLat && hasLng) return { latitude, longitude };
  return {};
};

export const appendBusinessApplicationFields = (
  formData: FormData,
  payload: Omit<CreateSupplierApplicationPayload, "gallery" | "logo" | "cover">,
) => {
  formData.append("kind", payload.kind);
  formData.append("displayName", payload.displayName);
  if (payload.description) formData.append("description", payload.description);
  formData.append("contactPhone", normalizeIranPhone(payload.contactPhone));
  const websiteUrl = toWebsiteUrl(payload.websiteUrl);
  const instagramUrl = toInstagramUrl(payload.instagramUrl);
  const telegramUrl = toTelegramUrl(payload.telegramUrl);
  const whatsappPhone = toOptionalPhone(payload.whatsappPhone);
  if (websiteUrl) formData.append("websiteUrl", websiteUrl);
  if (instagramUrl) formData.append("instagramUrl", instagramUrl);
  if (telegramUrl) formData.append("telegramUrl", telegramUrl);
  if (whatsappPhone) formData.append("whatsappPhone", whatsappPhone);
  if (payload.address) formData.append("address", payload.address);
  formData.append("cityId", String(payload.cityId));
  const geo = pairedGeoFields(payload.latitude, payload.longitude);
  if (geo.latitude != null) formData.append("latitude", String(geo.latitude));
  if (geo.longitude != null) formData.append("longitude", String(geo.longitude));
  formData.append(
    "kindPayload",
    JSON.stringify({
      ...payload.kindPayload,
      transactionTypes: payload.kindPayload.transactionTypes ?? [],
    }),
  );
  if (payload.videoPublicId) formData.append("videoPublicId", payload.videoPublicId);
  if (payload.keptGalleryPaths) {
    formData.append("galleryPaths", JSON.stringify(payload.keptGalleryPaths));
  }
};

export const appendSupplierMediaFiles = (
  formData: FormData,
  payload: Pick<CreateSupplierApplicationPayload, "gallery" | "logo" | "cover">,
) => {
  for (const file of payload.gallery ?? []) formData.append("gallery", file);
  if (payload.logo) formData.append("logo", payload.logo);
  if (payload.cover) formData.append("cover", payload.cover);
};

const submitApplication = async (id: number, termsAccepted = true) => {
  const response = await api.post<ApiResponse<SupplierApplication>, { termsAccepted: boolean }>(
    `/business-applications/${id}/submit`,
    { body: { termsAccepted } },
  );
  return response.data;
};

export const useCreateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSupplierApplicationPayload) => {
      const formData = new FormData();
      appendBusinessApplicationFields(formData, payload);
      appendSupplierMediaFiles(formData, payload);

      const created = await apiForm.post<ApiResponse<SupplierApplication>>("/business-applications", {
        body: formData,
      });
      const application = created.data;
      if (!application?.id) return created;
      if (payload.termsAccepted) {
        const submitted = await submitApplication(application.id, true);
        return { ...created, data: submitted ?? application };
      }
      return created;
    },
    onSuccess: () => {
      toast.success("درخواست تأمین‌کننده با موفقیت ثبت شد");
      queryClient.invalidateQueries({ queryKey: supplierApplicationKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت درخواست ناموفق بود");
    },
  });
};
