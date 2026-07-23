"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

export type CreateSupplierApplicationPayload = {
  applicationCategory?: "SUPPLIER" | "DRONE" | "COMBINE";
  description?: string;
  contactPhone: string;
  contactEmail?: string;
  websiteUrl?: string;
  instagramUrl?: string;
  telegramUrl?: string;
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
  coverageNotes?: string;
  interestTags?: string[];
  documents: File[];
};

const appendOptional = (formData: FormData, key: string, value: string | number | undefined | null) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const appendSupplierApplicationFields = (
  formData: FormData,
  payload: Omit<CreateSupplierApplicationPayload, "documents">,
) => {
  formData.append("applicationCategory", payload.applicationCategory ?? "SUPPLIER");
  if (payload.description) formData.append("description", payload.description);
  if (payload.contactPhone) formData.append("contactPhone", payload.contactPhone);
  appendOptional(formData, "contactEmail", payload.contactEmail);
  appendOptional(formData, "websiteUrl", payload.websiteUrl);
  appendOptional(formData, "instagramUrl", payload.instagramUrl);
  appendOptional(formData, "telegramUrl", payload.telegramUrl);
  appendOptional(formData, "addressLine", payload.addressLine);
  appendOptional(formData, "latitude", payload.latitude);
  appendOptional(formData, "longitude", payload.longitude);
  appendOptional(formData, "serviceRadiusKm", payload.serviceRadiusKm);
  appendOptional(formData, "operatingHours", payload.operatingHours);
  appendOptional(formData, "yearsOfExperience", payload.yearsOfExperience);
  appendOptional(formData, "licensesNotes", payload.licensesNotes);
  appendOptional(formData, "insuranceNotes", payload.insuranceNotes);
  if (payload.provinceId) formData.append("provinceId", String(payload.provinceId));
  if (payload.cityId) formData.append("cityId", String(payload.cityId));
  if (payload.capacityNotes) formData.append("capacityNotes", payload.capacityNotes);
  if (payload.coverageNotes) formData.append("coverageNotes", payload.coverageNotes);
  if (payload.interestTags) {
    formData.append("interestTags", JSON.stringify(payload.interestTags));
  } else if (payload.applicationCategory === "SUPPLIER") {
    formData.append("interestTags", "[]");
  }
  if (payload.offeredServices) {
    formData.append("offeredServices", JSON.stringify(payload.offeredServices));
  } else {
    formData.append("offeredServices", "[]");
  }
  if (payload.equipmentCapabilities) {
    formData.append("equipmentCapabilities", JSON.stringify(payload.equipmentCapabilities));
  } else if (payload.applicationCategory === "SUPPLIER") {
    formData.append("equipmentCapabilities", "[]");
  }
};

export const useCreateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSupplierApplicationPayload) => {
      const formData = new FormData();
      appendSupplierApplicationFields(formData, payload);
      for (const file of payload.documents) {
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
