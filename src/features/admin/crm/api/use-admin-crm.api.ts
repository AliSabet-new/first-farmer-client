import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { adminApi } from "@/features/admin/api/admin.api";
import { refreshAccessToken } from "@/lib/api-client";
import type {
  AdminCrmExportKind,
  AdminCrmExportParams,
  AdminCrmListParams,
  AdminCrmListResponse,
  AdminCrmUserDetail,
} from "@/features/admin/crm/api/admin-crm.types";
import type { ApiResponse } from "@/features/admin/api/admin.types";

const CRM_PATH = "crm";

const resolveApiBase = () => {
  const publicApi = API_URL?.replace(/\/$/, "") || "/api/v1";
  if (typeof window !== "undefined") {
    if (publicApi.startsWith("http")) return publicApi;
    return `${window.location.origin}${publicApi.startsWith("/") ? publicApi : `/${publicApi}`}`;
  }
  return publicApi;
};

const buildExportUrl = (kind: AdminCrmExportKind, params: AdminCrmExportParams) => {
  const url = new URL(`${CRM_PATH}/export/${kind}`, `${resolveApiBase()}/admin/`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
};

export const useAdminCrm = (params: AdminCrmListParams) =>
  useQuery({
    queryKey: ["admin", "crm", params],
    queryFn: async () => {
      const response = await adminApi.get<AdminCrmListResponse["data"]>(CRM_PATH, params);
      return response.data;
    },
  });

export const useAdminCrmUser = (userId: number | null) =>
  useQuery({
    queryKey: ["admin", "crm", "user", userId],
    queryFn: async () => {
      const response = await adminApi.one<AdminCrmUserDetail>(CRM_PATH, userId!);
      return response.data;
    },
    enabled: userId != null,
  });

export const downloadAdminCrmExport = async (kind: AdminCrmExportKind, params: AdminCrmExportParams) => {
  const execute = () =>
    fetch(buildExportUrl(kind, params), {
      method: "GET",
      credentials: "include",
    });

  let response = await execute();
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed === "ok") {
      response = await execute();
    }
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiResponse<unknown> | null;
    throw new Error(body?.message || response.statusText);
  }

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const filenameMatch = disposition.match(/filename="([^"]+)"/);
  const filename = filenameMatch?.[1] ?? `${kind}_export.xlsx`;

  const downloadUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  window.URL.revokeObjectURL(downloadUrl);
  document.body.removeChild(anchor);
};
