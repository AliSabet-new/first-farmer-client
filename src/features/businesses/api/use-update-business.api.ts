"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { ApiResponse, BusinessProfile } from "@/features/businesses/types";

export type UpdateBusinessPayload = {
  name?: string;
  description?: string | null;
  contactPhone?: string;
  provinceId?: number;
  cityId?: number;
  capacityNotes?: string | null;
  coverageNotes?: string | null;
  offeredServices?: string[];
  whatsappPhone?: string | null;
  specialtyProfile?: Record<string, unknown> | null;
  markSpecialtyComplete?: boolean;
};

export const useUpdateBusiness = (businessId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateBusinessPayload) => {
      const response = await api.patch<ApiResponse<BusinessProfile>, UpdateBusinessPayload>(
        `/businesses/me/${businessId}`,
        { body: payload },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("اطلاعات کسب‌وکار به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: businessKeys.all });
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی ناموفق بود"),
  });
};
