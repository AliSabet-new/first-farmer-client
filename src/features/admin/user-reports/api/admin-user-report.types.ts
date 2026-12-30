import type { ApiPagination, ApiResponse } from "@/features/admin/api/admin.types";

export type AdminUserProductReportParams = {
  page?: number;
  limit?: number;
  sortBy?: "phone" | "title" | "status" | "approvalStatus" | "expiresAt" | "productCount";
  sortOrder?: "asc" | "desc";
  minProducts?: number;
  productStatus?: "all" | "active" | "expired";
  userStatus?: "all" | "ACTIVE" | "INACTIVE";
  approvalStatus?: "APPROVED" | "PENDING" | "REJECTED";
};

export type AdminUserProductReportRow = {
  productId: number;
  userId: number;
  phone: string;
  userStatus: "ACTIVE" | "INACTIVE";
  productCount: number;
  title: string | null;
  status: "ACTIVE" | "INACTIVE";
  approvalStatus: "APPROVED" | "PENDING" | "REJECTED";
  publishedAt: string | null;
  expiresAt: string | null;
  visibilityExpiresAt: string | null;
  availabilityStatus: "active" | "expired";
};

export type AdminUserProductReportResponse = ApiResponse<{
  data: AdminUserProductReportRow[];
  pagination: ApiPagination;
}>;

export type AdminUserAdReportParams = {
  page?: number;
  limit?: number;
  sortBy?: "userId" | "phone" | "title" | "status" | "approvalStatus" | "createdAt" | "expiresAt" | "adCount";
  sortOrder?: "asc" | "desc";
  minAds?: number;
  adStatus?: "all" | "active" | "expired";
  userStatus?: "all" | "ACTIVE" | "INACTIVE";
  approvalStatus?: "APPROVED" | "PENDING" | "REJECTED";
};

export type AdminUserAdReportRow = {
  adId: number;
  userId: number;
  phone: string;
  userStatus: "ACTIVE" | "INACTIVE";
  adCount: number;
  title: string;
  status: "ACTIVE" | "INACTIVE";
  approvalStatus: "APPROVED" | "PENDING" | "REJECTED";
  createdAt: string;
  expiresAt: string | null;
  visibilityExpiresAt: string | null;
  availabilityStatus: "active" | "expired";
};

export type AdminUserAdReportResponse = ApiResponse<{
  data: AdminUserAdReportRow[];
  pagination: ApiPagination;
  summary: {
    eligibleUsersTotal: number;
    adsTotal: number;
  };
}>;
