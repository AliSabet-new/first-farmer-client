"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import { normalizeIranPhone } from "@/lib/phone";
import {
  appendSupplierMediaFiles,
  pairedGeoFields,
  toInstagramUrl,
  toTelegramUrl,
  toWebsiteUrl,
} from "@/features/businesses/api/use-create-supplier-application.api";
import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";
import type { ServiceKindPayload } from "@/features/service-providers/types";

export type CreateServiceApplicationPayload = {
  displayName: string;
  description?: string;
  contactPhone: string;
  websiteUrl?: string;
  instagramUrl?: string;
  telegramUrl?: string;
  whatsappPhone?: string;
  cityId?: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  kindPayload: ServiceKindPayload;
  termsAccepted?: boolean;
  gallery?: File[];
  logo?: File | null;
  cover?: File | null;
  videoPublicId?: string | null;
  keptGalleryPaths?: string[];
};

const submitApplication = async (id: number, termsAccepted = true) => {
  const response = await api.post<
    ApiResponse<SupplierApplication>,
    { termsAccepted: boolean }
  >(`/business-applications/${id}/submit`, {
    body: { termsAccepted },
  });
  return response.data;
};

/** Build FormData for SERVICE applications without goods roles/cooperation fields. */
const appendServiceApplicationFields = (
  formData: FormData,
  payload: Omit<CreateServiceApplicationPayload, "gallery" | "logo" | "cover">,
) => {
  formData.append("kind", "SERVICE");
  formData.append("displayName", payload.displayName);
  if (payload.description) formData.append("description", payload.description);
  formData.append("contactPhone", normalizeIranPhone(payload.contactPhone));
  const websiteUrl = toWebsiteUrl(payload.websiteUrl);
  const instagramUrl = toInstagramUrl(payload.instagramUrl);
  const telegramUrl = toTelegramUrl(payload.telegramUrl);
  const whatsapp = payload.whatsappPhone?.trim();
  if (websiteUrl) formData.append("websiteUrl", websiteUrl);
  if (instagramUrl) formData.append("instagramUrl", instagramUrl);
  if (telegramUrl) formData.append("telegramUrl", telegramUrl);
  if (whatsapp) {
    try {
      formData.append("whatsappPhone", normalizeIranPhone(whatsapp));
    } catch {
      formData.append("whatsappPhone", whatsapp);
    }
  }
  if (payload.address) formData.append("address", payload.address);
  if (payload.cityId != null && payload.cityId > 0) {
    formData.append("cityId", String(payload.cityId));
  }
  const geo = pairedGeoFields(payload.latitude, payload.longitude);
  if (geo.latitude != null) formData.append("latitude", String(geo.latitude));
  if (geo.longitude != null) formData.append("longitude", String(geo.longitude));
  formData.append("kindPayload", JSON.stringify(payload.kindPayload));
  if (payload.videoPublicId) formData.append("videoPublicId", payload.videoPublicId);
  if (payload.keptGalleryPaths) {
    formData.append("galleryPaths", JSON.stringify(payload.keptGalleryPaths));
  }
};

export const useCreateServiceApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateServiceApplicationPayload) => {
      const formData = new FormData();
      appendServiceApplicationFields(formData, payload);
      appendSupplierMediaFiles(formData, payload);

      const created = await apiForm.post<ApiResponse<SupplierApplication>>(
        "/business-applications",
        { body: formData },
      );
      const application = created.data;
      if (!application?.id) return created;
      if (payload.termsAccepted) {
        const submitted = await submitApplication(application.id, true);
        return { ...created, data: submitted ?? application };
      }
      return created;
    },
    onSuccess: () => {
      toast.success("درخواست خدمات‌دهنده با موفقیت ثبت شد");
      queryClient.invalidateQueries({ queryKey: supplierApplicationKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت درخواست ناموفق بود");
    },
  });
};

export type UpdateServiceApplicationPayload = CreateServiceApplicationPayload & {
  applicationId: number;
};

export const useUpdateServiceApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateServiceApplicationPayload) => {
      const { applicationId, ...rest } = payload;
      const formData = new FormData();
      appendServiceApplicationFields(formData, rest);
      appendSupplierMediaFiles(formData, rest);

      const updated = await apiForm.patch<ApiResponse<SupplierApplication>>(
        `/business-applications/${applicationId}`,
        { body: formData },
      );
      const application = updated.data;
      if (!application?.id) return updated;
      if (payload.termsAccepted) {
        const submitted = await submitApplication(application.id, true);
        return { ...updated, data: submitted ?? application };
      }
      return updated;
    },
    onSuccess: () => {
      toast.success("درخواست خدمات‌دهنده به‌روز شد");
      queryClient.invalidateQueries({ queryKey: supplierApplicationKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی درخواست ناموفق بود");
    },
  });
};
