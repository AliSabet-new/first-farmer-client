"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";

export type BusinessCoworker = {
  id: number;
  businessId: number;
  name: string;
  phone?: string | null;
  specialty?: string | null;
  description?: string | null;
  avatarPath?: string | null;
  avatarUrl?: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = { data: T };

export const businessCoworkerKeys = {
  all: ["business-coworkers"] as const,
  public: (businessId: number) => [...businessCoworkerKeys.all, "public", businessId] as const,
  mine: (businessId: number) => [...businessCoworkerKeys.all, "mine", businessId] as const,
};

export const useBusinessCoworkers = (businessId: number, enabled = true) =>
  useQuery({
    queryKey: businessCoworkerKeys.public(businessId),
    queryFn: async () => {
      const response = await api.get<ApiResponse<BusinessCoworker[]>>(
        `/businesses/${businessId}/coworkers`,
      );
      return response.data;
    },
    enabled: enabled && businessId > 0,
  });

export const useMyBusinessCoworkers = (businessId: number, enabled = true) =>
  useQuery({
    queryKey: businessCoworkerKeys.mine(businessId),
    queryFn: async () => {
      const response = await api.get<ApiResponse<BusinessCoworker[]>>(
        `/businesses/me/${businessId}/coworkers`,
      );
      return response.data;
    },
    enabled: enabled && businessId > 0,
  });

export type CreateBusinessCoworkerPayload = {
  name: string;
  phone?: string;
  specialty?: string;
  description?: string;
  displayOrder?: number;
  avatar?: File | null;
};

export const useCreateBusinessCoworker = (businessId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateBusinessCoworkerPayload) => {
      const form = new FormData();
      form.append("name", payload.name);
      if (payload.phone) form.append("phone", payload.phone);
      if (payload.specialty) form.append("specialty", payload.specialty);
      if (payload.description) form.append("description", payload.description);
      if (payload.displayOrder != null) form.append("displayOrder", String(payload.displayOrder));
      if (payload.avatar) form.append("avatar", payload.avatar);

      const response = await apiForm.post<ApiResponse<BusinessCoworker>>(
        `/businesses/me/${businessId}/coworkers`,
        { body: form },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("کشاورز همکار اضافه شد");
      queryClient.invalidateQueries({ queryKey: businessCoworkerKeys.mine(businessId) });
      queryClient.invalidateQueries({ queryKey: businessCoworkerKeys.public(businessId) });
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
    },
    onError: (error: Error) => toast.error(error.message || "ثبت ناموفق بود"),
  });
};

export type UpdateBusinessCoworkerPayload = Partial<CreateBusinessCoworkerPayload> & {
  coworkerId: number;
  clearAvatar?: boolean;
};

export const useUpdateBusinessCoworker = (businessId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ coworkerId, ...payload }: UpdateBusinessCoworkerPayload) => {
      const form = new FormData();
      if (payload.name) form.append("name", payload.name);
      if (payload.phone) form.append("phone", payload.phone);
      if (payload.specialty) form.append("specialty", payload.specialty);
      if (payload.description) form.append("description", payload.description);
      if (payload.displayOrder != null) form.append("displayOrder", String(payload.displayOrder));
      if (payload.clearAvatar) form.append("clearAvatar", "true");
      if (payload.avatar) form.append("avatar", payload.avatar);

      const response = await apiForm.patch<ApiResponse<BusinessCoworker>>(
        `/businesses/me/${businessId}/coworkers/${coworkerId}`,
        { body: form },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: businessCoworkerKeys.mine(businessId) });
      queryClient.invalidateQueries({ queryKey: businessCoworkerKeys.public(businessId) });
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی ناموفق بود"),
  });
};

export const useDeleteBusinessCoworker = (businessId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (coworkerId: number) => {
      await api.delete(`/businesses/me/${businessId}/coworkers/${coworkerId}`);
    },
    onSuccess: () => {
      toast.success("حذف شد");
      queryClient.invalidateQueries({ queryKey: businessCoworkerKeys.mine(businessId) });
      queryClient.invalidateQueries({ queryKey: businessCoworkerKeys.public(businessId) });
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
    },
    onError: (error: Error) => toast.error(error.message || "حذف ناموفق بود"),
  });
};
