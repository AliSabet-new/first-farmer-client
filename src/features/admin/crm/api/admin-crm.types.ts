import type { ApiPagination, ApiResponse } from "@/features/admin/api/admin.types";

export type AdminCrmSummary = {
  usersTotal: number;
  ownerProductsTotal: number;
  classifiedAdsTotal: number;
};

export type AdminCrmUserRow = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  phone: string;
  email: string | null;
  username: string | null;
  avatar: string | null;
  role: string;
  status: string;
  isVerified: boolean;
  isBanned: boolean;
  lastEntryChannel?: "app" | "web" | "unknown" | null;
  lastEntryPath?: string | null;
  lastEntryAt?: string | Date | null;
  createdAt: string | Date;
  ownerProductsCount: number;
  classifiedAdsCount: number;
};

export type AdminCrmListingPreview = {
  id: number;
  title: string | null;
  createdAt: string | Date;
  status: string;
  approvalStatus: string;
};

export type AdminCrmUserDetail = AdminCrmUserRow & {
  ownerProducts: AdminCrmListingPreview[];
  classifiedAds: AdminCrmListingPreview[];
};

export type AdminCrmListParams = {
  page?: number;
  limit?: number;
  sortBy?: "id" | "createdAt" | "firstName" | "phone";
  sortOrder?: "asc" | "desc";
  phone?: string;
  startDate?: string;
  endDate?: string;
};

export type AdminCrmExportParams = {
  startDate?: string;
  endDate?: string;
  limit?: number;
  sortBy?: "id" | "createdAt" | "firstName" | "phone";
  sortOrder?: "asc" | "desc";
};

export type AdminCrmListResponse = ApiResponse<{
  data: AdminCrmUserRow[];
  pagination: ApiPagination;
  summary: AdminCrmSummary;
}>;

export type AdminCrmExportKind = "users" | "ads" | "products";
