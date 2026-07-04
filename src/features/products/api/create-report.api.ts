import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

export type CreateReportPayload = {
  entityType: "LISTING";
  entityId: number;
  description: string;
};

export type CreateReportResponse = {
  status: string;
  message: string;
  data: {
    id: number;
    entityType: string;
    entityId: number;
    description: string;
    status: string;
    createdAt: string;
  };
};

export const createReport = (token: string, payload: CreateReportPayload) =>
  apiRequest<CreateReportPayload, CreateReportResponse>(`${API_URL}/reports`, "POST", payload, {
    Authorization: `Bearer ${token}`,
  });
