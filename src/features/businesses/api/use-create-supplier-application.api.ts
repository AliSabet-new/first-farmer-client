"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";
import type {
  SupplierActivityScope,
  SupplierCapacityPeriod,
  SupplierCapacityUnit,
  SupplierRole,
} from "@/features/suppliers/apply/supplier-apply.constants";

export type CreateSupplierApplicationPayload = {
  applicationCategory?: "SUPPLIER" | "DRONE" | "COMBINE";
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
  capacityNotes?: string;
  capacityAmount?: number;
  capacityUnit?: SupplierCapacityUnit;
  capacityPeriod?: SupplierCapacityPeriod;
  coverageNotes?: string;
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  coverageExport?: boolean;
  interestTags?: string[];
  supplierRoles?: SupplierRole[];
  activityScopes?: SupplierActivityScope[];
  termsAccepted?: boolean;
  documents?: File[];
};

const appendOptional = (formData: FormData, key: string, value: string | number | boolean | undefined | null) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const appendSupplierApplicationFields = (
  formData: FormData,
  payload: Omit<CreateSupplierApplicationPayload, "documents">,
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
  appendOptional(formData, "capacityAmount", payload.capacityAmount);
  appendOptional(formData, "capacityUnit", payload.capacityUnit);
  appendOptional(formData, "capacityPeriod", payload.capacityPeriod);
  appendOptional(formData, "coverageNationwide", payload.coverageNationwide ?? false);
  appendOptional(formData, "coverageExport", payload.coverageExport ?? false);
  appendOptional(formData, "termsAccepted", payload.termsAccepted ?? false);
  if (payload.provinceId) formData.append("provinceId", String(payload.provinceId));
  if (payload.cityId) formData.append("cityId", String(payload.cityId));
  if (payload.capacityNotes) formData.append("capacityNotes", payload.capacityNotes);
  if (payload.coverageNotes) formData.append("coverageNotes", payload.coverageNotes);
  formData.append("interestTags", JSON.stringify(payload.interestTags ?? []));
  formData.append("offeredServices", JSON.stringify(payload.offeredServices ?? []));
  formData.append("supplierRoles", JSON.stringify(payload.supplierRoles ?? []));
  formData.append("activityScopes", JSON.stringify(payload.activityScopes ?? []));
  formData.append("coverageProvinceIds", JSON.stringify(payload.coverageProvinceIds ?? []));
  formData.append(
    "equipmentCapabilities",
    JSON.stringify(payload.equipmentCapabilities ?? []),
  );
};

export const useCreateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSupplierApplicationPayload) => {
      const formData = new FormData();
      appendSupplierApplicationFields(formData, payload);
      for (const file of payload.documents ?? []) {
        formData.append("documents", file);
      }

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
