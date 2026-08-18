"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";
import type {
  SupplierCooperationType,
  SupplierPaymentTerm,
  SupplierRole,
  SupplierTransactionType,
} from "@/features/suppliers/apply/supplier-apply.constants";

export type CreateSupplierApplicationPayload = {
  applicationCategory?: "SUPPLIER" | "DRONE" | "COMBINE" | "INPUTS";
  displayName?: string;
  description?: string;
  contactPhone: string;
  contactEmail?: string;
  websiteUrl?: string;
  instagramUrl?: string;
  telegramUrl?: string;
  whatsappPhone?: string;
  addressLine?: string;
  latitude?: number;
  longitude?: number;
  serviceRadiusKm?: number;
  operatingHours?: string;
  offeredServices?: string[];
  yearsOfExperience?: number;
  licensesNotes?: string;
  insuranceNotes?: string;
  equipmentCapabilities?: Array<"DRONE" | "COMBINE">;
  provinceId: number;
  cityId: number;
  coverageNotes?: string;
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  coverageExport?: boolean;
  interestTags?: string[];
  supplierRoles?: SupplierRole[];
  kindPayload?: Record<string, unknown>;
  transactionTypes?: SupplierTransactionType[];
  cooperationTypes?: SupplierCooperationType[];
  paymentTerms?: SupplierPaymentTerm[];
  activityScopes?: Array<
    SupplierTransactionType | SupplierCooperationType | SupplierPaymentTerm
  >;
  termsAccepted?: boolean;
  documents?: File[];
  gallery?: File[];
  logo?: File | null;
  cover?: File | null;
  videoPublicId?: string | null;
  keptGalleryPaths?: string[];
  keptDocumentPaths?: string[];
};

const appendOptional = (formData: FormData, key: string, value: string | number | boolean | undefined | null) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const appendSupplierApplicationFields = (
  formData: FormData,
  payload: Omit<CreateSupplierApplicationPayload, "documents" | "gallery" | "logo" | "cover">,
) => {
  formData.append("applicationCategory", payload.applicationCategory ?? "SUPPLIER");
  appendOptional(formData, "displayName", payload.displayName);
  if (payload.description) formData.append("description", payload.description);
  if (payload.contactPhone) formData.append("contactPhone", payload.contactPhone);
  appendOptional(formData, "contactEmail", payload.contactEmail);
  appendOptional(formData, "websiteUrl", payload.websiteUrl);
  appendOptional(formData, "instagramUrl", payload.instagramUrl);
  appendOptional(formData, "telegramUrl", payload.telegramUrl);
  appendOptional(formData, "whatsappPhone", payload.whatsappPhone);
  appendOptional(formData, "addressLine", payload.addressLine);
  appendOptional(formData, "latitude", payload.latitude);
  appendOptional(formData, "longitude", payload.longitude);
  appendOptional(formData, "serviceRadiusKm", payload.serviceRadiusKm);
  appendOptional(formData, "operatingHours", payload.operatingHours);
  appendOptional(formData, "yearsOfExperience", payload.yearsOfExperience);
  appendOptional(formData, "licensesNotes", payload.licensesNotes);
  appendOptional(formData, "insuranceNotes", payload.insuranceNotes);
  appendOptional(formData, "coverageNationwide", payload.coverageNationwide ?? false);
  appendOptional(formData, "coverageExport", payload.coverageExport ?? false);
  appendOptional(formData, "termsAccepted", payload.termsAccepted ?? false);
  appendOptional(formData, "videoPublicId", payload.videoPublicId);
  if (payload.provinceId) formData.append("provinceId", String(payload.provinceId));
  if (payload.cityId) formData.append("cityId", String(payload.cityId));
  if (payload.coverageNotes) formData.append("coverageNotes", payload.coverageNotes);
  formData.append("interestTags", JSON.stringify(payload.interestTags ?? []));
  formData.append("offeredServices", JSON.stringify(payload.offeredServices ?? []));
  formData.append("supplierRoles", JSON.stringify(payload.supplierRoles ?? []));
  formData.append("kindPayload", JSON.stringify(payload.kindPayload ?? {}));
  formData.append("transactionTypes", JSON.stringify(payload.transactionTypes ?? []));
  formData.append("cooperationTypes", JSON.stringify(payload.cooperationTypes ?? []));
  formData.append("paymentTerms", JSON.stringify(payload.paymentTerms ?? []));
  formData.append("activityScopes", JSON.stringify(payload.activityScopes ?? []));
  formData.append("coverageProvinceIds", JSON.stringify(payload.coverageProvinceIds ?? []));
  formData.append(
    "equipmentCapabilities",
    JSON.stringify(payload.equipmentCapabilities ?? []),
  );
};

export const appendSupplierMediaFiles = (
  formData: FormData,
  payload: Pick<CreateSupplierApplicationPayload, "documents" | "gallery" | "logo" | "cover" | "keptGalleryPaths">,
) => {
  for (const file of payload.documents ?? []) formData.append("documents", file);
  for (const file of payload.gallery ?? []) formData.append("gallery", file);
  if (payload.logo) formData.append("logo", payload.logo);
  if (payload.cover) formData.append("cover", payload.cover);
  if (payload.keptGalleryPaths) {
    formData.append("keptGalleryPaths", JSON.stringify(payload.keptGalleryPaths));
  }
};

export const useCreateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSupplierApplicationPayload) => {
      const formData = new FormData();
      appendSupplierApplicationFields(formData, payload);
      appendSupplierMediaFiles(formData, payload);

      return apiForm.post<ApiResponse<SupplierApplication>>("/supplier-applications", {
        body: formData,
      });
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
