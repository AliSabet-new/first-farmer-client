import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { adminApi } from "@/features/admin/api/admin.api";
import { refreshAccessToken } from "@/lib/api-client";

import type {
  AdminUserAdReportParams,
  AdminUserAdReportResponse,
  AdminUserProductReportParams,
  AdminUserProductReportResponse,
} from "@/features/admin/user-reports/api/admin-user-report.types";

const REPORT_PATH = "user-reports/products";

const resolveApiBase = () => {
  const publicApi = API_URL?.replace(/\/$/, "") || "/api/v1";
  if (typeof window !== "undefined") {
    if (publicApi.startsWith("http")) return publicApi;
    return `${window.location.origin}${publicApi.startsWith("/") ? publicApi : `/${publicApi}`}`;
  }
  return publicApi;
};

export const useAdminUserProductReport = (params: AdminUserProductReportParams) =>
  useQuery({
    queryKey: ["admin", "user-reports", "products", params],
    queryFn: async () => {
      const response = await adminApi.get<AdminUserProductReportResponse["data"]>(REPORT_PATH, params);
      return response.data;
    },
  });

export const downloadAdminUserProductReport = async (params: AdminUserProductReportParams) => {
  const url = new URL(`${REPORT_PATH}/export`, `${resolveApiBase()}/admin/`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });

  const execute = () =>
    fetch(url.toString(), {
      method: "GET",
      credentials: "include",
    });

  let response = await execute();
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed === "ok") response = await execute();
  }
  if (!response.ok) throw new Error(response.statusText);

  const blob = await response.blob();
  const downloadUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = "user_product_report.xlsx";
  document.body.appendChild(anchor);
  anchor.click();
  window.URL.revokeObjectURL(downloadUrl);
  document.body.removeChild(anchor);
};

export const useAdminUserAdReport = (params: AdminUserAdReportParams) =>
  useQuery({
    queryKey: ["admin", "user-reports", "ads", params],
    queryFn: async () => {
      const response = await adminApi.get<AdminUserAdReportResponse["data"]>("user-reports/ads", params);
      return response.data;
    },
  });

export const downloadAdminUserAdReport = async (params: AdminUserAdReportParams) => {
  const url = new URL("user-reports/ads/export", `${resolveApiBase()}/admin/`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });

  const execute = () =>
    fetch(url.toString(), {
      method: "GET",
      credentials: "include",
    });

  let response = await execute();
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed === "ok") response = await execute();
  }
  if (!response.ok) throw new Error(response.statusText);

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const filenameMatch = disposition.match(/filename="([^"]+)"/);
  const filename = filenameMatch?.[1] ?? "ad_user_report.xlsx";
  const downloadUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  window.URL.revokeObjectURL(downloadUrl);
  document.body.removeChild(anchor);
};
