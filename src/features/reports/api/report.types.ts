import type { ApiResponse } from "@/features/admin/api/admin.types";

export type ReportEntityType =
  | "CLASSIFIED"
  | "OWNER_PRODUCT"
  | "LISTING"
  | "FEED_ITEM"
  | "ARTICLE"
  | "MEDIA_ASSET"
  | "REVIEW"
  | "MESSAGE"
  | "USER";

export type ReportStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "DISMISSED";

export type CreateReportPayload = {
  entityType: ReportEntityType;
  entityId: number;
  description: string;
};

export type ReportSummary = {
  id: number;
  reporterUserId: number;
  entityType: ReportEntityType;
  entityId: number;
  description: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateReportApiResponse = ApiResponse<ReportSummary>;
