import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import type { ApiResponse, PaginatedPayload, PaginatedResponse } from "@/features/admin/api/admin.types";

const BASE = "/admin/users";

export type AdminUserPermissionGrant = {
  id: number;
  slug: string;
  departmentId: number;
};

export type AdminUserRecord = {
  id: number;
  firstName?: string | null;
  lastName?: string | null;
  phone: string;
  email?: string | null;
  username?: string | null;
  avatar?: string | null;
  role: string;
  status: string;
  isVerified: boolean;
  isBanned?: boolean;
  lastEntryChannel?: "app" | "web" | "unknown" | null;
  lastEntryPath?: string | null;
  lastEntryAt?: string | null;
  banReason?: string | null;
  banExpiry?: string | null;
  bannedAt?: string | null;
  responseStatus?: string;
  smsNotificationsEnabled?: boolean;
  permissions?: AdminUserPermissionGrant[];
  createdAt?: string;
  updatedAt?: string;
  wallet?: { id: number; balance: number; isLocked: boolean } | null;
};

export type AdminPermissionCatalogItem = {
  id: number;
  slug: string;
  labelFa: string;
  sortOrder: number;
};

export type AdminPermissionCatalogDepartment = {
  id: number;
  slug: string;
  labelFa: string;
  sortOrder: number;
  permissions: AdminPermissionCatalogItem[];
};

export type AdminUserMutationInput = {
  phone?: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  username?: string | null;
  role?: string;
  status?: string;
  isVerified?: boolean;
  isBanned?: boolean;
  banReason?: string | null;
  banExpiry?: string | null;
  responseStatus?: string;
  smsNotificationsEnabled?: boolean;
  permissionIds?: number[];
  avatarFile?: File | null;
  clearAvatar?: boolean;
};

export const useAdminUsers = (params: Record<string, string | number | boolean | undefined> = {}) =>
  useQuery({
    queryKey: ["admin", "users", params],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<AdminUserRecord>>(BASE, { params });
      return response.data;
    },
  });

export const useAdminUser = (id?: number) =>
  useQuery({
    queryKey: ["admin", "users", id],
    enabled: id != null && id > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<AdminUserRecord>>(`${BASE}/${id}`);
      return response.data;
    },
  });

const toFormData = (body: AdminUserMutationInput & { phone?: string }) => {
  const form = new FormData();
  Object.entries(body).forEach(([key, value]) => {
    if (value == null || key === "avatarFile") return;
    if (key === "permissionIds" && Array.isArray(value)) {
      form.append("permissionIds", JSON.stringify(value));
      return;
    }
    if (typeof value === "boolean") form.append(key, value ? "true" : "false");
    else form.append(key, String(value));
  });
  if (body.avatarFile) form.append("avatar", body.avatarFile);
  return form;
};

export const useAdminPermissionCatalog = (enabled = true) =>
  useQuery({
    queryKey: ["admin", "permission-catalog"],
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<AdminPermissionCatalogDepartment[]>>(
        "/admin/permission-catalog",
      );
      return response.data ?? [];
    },
  });

export const useCreateAdminUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: AdminUserMutationInput & { phone: string }) => {
      if (body.avatarFile) {
        return apiForm.post<ApiResponse<AdminUserRecord>>(BASE, { body: toFormData(body) });
      }
      return api.post<ApiResponse<AdminUserRecord>, AdminUserMutationInput>(BASE, { body });
    },
    onSuccess: async () => {
      toast.success("کاربر ایجاد شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ایجاد کاربر"),
  });
};

export const useUpdateAdminUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: AdminUserMutationInput & { id: number }) => {
      if (body.avatarFile || body.clearAvatar) {
        return apiForm.patch<ApiResponse<AdminUserRecord>>(`${BASE}/${id}`, { body: toFormData(body) });
      }
      return api.patch<ApiResponse<AdminUserRecord>, AdminUserMutationInput>(`${BASE}/${id}`, { body });
    },
    onSuccess: async (_res, vars) => {
      toast.success("کاربر به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "users", vars.id] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در به‌روزرسانی"),
  });
};

export const useAdjustAdminUserWallet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      amount,
      direction,
      description,
    }: {
      id: number;
      amount: number;
      direction: "credit" | "debit";
      description?: string;
    }) => api.post<ApiResponse<unknown>>(`${BASE}/${id}/wallet/adjust`, { body: { amount, direction, description } }),
    onSuccess: async (_res, vars) => {
      toast.success("کیف پول به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "users", vars.id] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در کیف پول"),
  });
};

export type AdminSupportOtpResult = {
  userId: number;
  phone: string;
  otpCode: string;
  otpSession: string;
  expiresAt: string;
  expiresInSeconds: number;
  smsSent: false;
};

export const useCreateAdminSupportOtp = () =>
  useMutation({
    mutationFn: async (id: number) => {
      const response = await api.post<ApiResponse<AdminSupportOtpResult>>(
        `${BASE}/${id}/support-otp`,
        { body: {} },
      );
      return response.data;
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "خطا در ساخت کد ورود"),
  });

export const useDeleteAdminUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => api.delete<ApiResponse<unknown>>(`${BASE}/${id}`),
    onSuccess: async () => {
      toast.success("کاربر حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
};
