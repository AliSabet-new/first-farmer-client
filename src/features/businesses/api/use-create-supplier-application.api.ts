"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";

import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { BusinessKind } from "@/features/businesses/business-kind";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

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
  };
  termsAccepted?: boolean;
  gallery?: File[];
  logo?: File | null;
  cover?: File | null;
  videoPublicId?: string | null;
  keptGalleryPaths?: string[];
};

const toOptionalUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("@")) return `https://instagram.com/${trimmed.slice(1)}`;
  return `https://${trimmed}`;
};

const toOptionalPhone = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

export const appendBusinessApplicationFields = (
  formData: FormData,
  payload: Omit<CreateSupplierApplicationPayload, "gallery" | "logo" | "cover">,
) => {
  formData.append("kind", payload.kind);
  formData.append("displayName", payload.displayName);
  if (payload.description) formData.append("description", payload.description);
  formData.append("contactPhone", payload.contactPhone);
  const websiteUrl = toOptionalUrl(payload.websiteUrl);
  const instagramUrl = toOptionalUrl(payload.instagramUrl);
  const telegramUrl = toOptionalUrl(payload.telegramUrl);
  const whatsappPhone = toOptionalPhone(payload.whatsappPhone);
  if (websiteUrl) formData.append("websiteUrl", websiteUrl);
  if (instagramUrl) formData.append("instagramUrl", instagramUrl);
  if (telegramUrl) formData.append("telegramUrl", telegramUrl);
  if (whatsappPhone) formData.append("whatsappPhone", whatsappPhone);
  if (payload.address) formData.append("address", payload.address);
  formData.append("cityId", String(payload.cityId));
  if (payload.latitude != null) formData.append("latitude", String(payload.latitude));
  if (payload.longitude != null) formData.append("longitude", String(payload.longitude));
  formData.append("kindPayload", JSON.stringify(payload.kindPayload));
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
