import { api } from "@/lib/api-client";

import type { AdminListParams, ApiResponse, PaginatedResponse } from "@/features/admin/api/admin.types";

const BASE = "/admin";

export const adminApi = {
  list: <T>(resourcePath: string, params: AdminListParams = {}) =>
    api.get<PaginatedResponse<T>>(`${BASE}/${resourcePath}`, { params }),

  get: <T>(resourcePath: string, params?: AdminListParams) =>
    api.get<ApiResponse<T>>(`${BASE}/${resourcePath}`, { params }),

  one: <T>(resourcePath: string, id: number | string) => api.get<ApiResponse<T>>(`${BASE}/${resourcePath}/${id}`),

  create: <T, B extends object>(resourcePath: string, body: B) =>
    api.post<ApiResponse<T>, B>(`${BASE}/${resourcePath}`, { body }),

  update: <T, B extends object>(resourcePath: string, id: number | string, body: B) =>
    api.patch<ApiResponse<T>, B>(`${BASE}/${resourcePath}/${id}`, { body }),

  remove: <T>(resourcePath: string, id: number | string, params?: AdminListParams) =>
    api.delete<ApiResponse<T>>(`${BASE}/${resourcePath}/${id}`, { params }),

  post: <T, B extends object>(resourcePath: string, body: B) =>
    api.post<ApiResponse<T>, B>(`${BASE}/${resourcePath}`, { body }),

  patch: <T, B extends object>(resourcePath: string, body: B) =>
    api.patch<ApiResponse<T>, B>(`${BASE}/${resourcePath}`, { body }),
};
