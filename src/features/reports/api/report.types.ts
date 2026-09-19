import type { ApiResponse } from "@/features/admin/api/admin.types";
import type { SupplyStack } from "@/features/marketplace/marketplace-urls.utils";

export type ReportEntityType =
  | "CLASSIFIED"
  | "OWNER_PRODUCT"
  | "LISTING"
  | "FEED_ITEM"
  | "ARTICLE"
  | "MEDIA_ASSET"
  | "REVIEW"
  | "MESSAGE"
  | "USER"
  | "BUSINESS"
  | "PRODUCT_SUPPLY_REQUEST"
  | "INPUTS_SUPPLY_REQUEST"
  | "EQUIPMENT_SUPPLY_REQUEST"
  | "SERVICE_REQUEST"
  | "SERVICE_OFFERING"
  | "SERVICE_PROFILE";

export type ReportStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "DISMISSED";

export type CreateReportPayload = {
  entityType: ReportEntityType;
  entityId: number;
  /** For BUSINESS: PRODUCT | INPUTS | EQUIPMENT stack that was reported. */
  entityKind?: "PRODUCT" | "INPUTS" | "EQUIPMENT";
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

export const supplyStackToReportEntityType = (
  stack: SupplyStack | null | undefined,
): Extract<
  ReportEntityType,
  "PRODUCT_SUPPLY_REQUEST" | "INPUTS_SUPPLY_REQUEST" | "EQUIPMENT_SUPPLY_REQUEST"
> => {
  if (stack === "INPUTS") return "INPUTS_SUPPLY_REQUEST";
  if (stack === "EQUIPMENT") return "EQUIPMENT_SUPPLY_REQUEST";
  return "PRODUCT_SUPPLY_REQUEST";
};
