"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import type { ApiResponse, PaginatedPayload } from "@/features/admin/api/admin.types";

const BASE = "/admin/promotions";

export type AdminPromotionRecord = {
  id: number;
  userId: number;
  actorUserId: number | null;
  entityType: "CLASSIFIED" | "OWNER_PRODUCT";
  listingId: number;
  promotionType: "UPGRADE" | "QUICK_SALE" | "SPECIAL_SALE" | null;
  source: "PURCHASE" | "ADMIN_GRANT" | "ADMIN_CLEAR";
  amount: number | null;
  specialSaleDays: number | null;
  promotionTier: number;
  promotionUntil: string | null;
  promotionDiscountPercent: number | null;
  promotionStyleBadge: string | null;
  previousTier: number | null;
  previousUntil: string | null;
  createdAt: string;
  userPhone: string;
  userFirstName?: string | null;
  userLastName?: string | null;
  actorPhone?: string | null;
  actorFirstName?: string | null;
  actorLastName?: string | null;
};

type ListParams = Record<string, string | number | undefined>;

export const useAdminPromotionRecords = (params: ListParams) =>
  useQuery({
    queryKey: ["admin", "promotions", "records", params],
    queryFn: async () =>
      (await api.get<ApiResponse<PaginatedPayload<AdminPromotionRecord>>>(`${BASE}/records`, { params }))
        .data,
  });

export const useAdminPromotionRecord = (id: number | null) =>
  useQuery({
    queryKey: ["admin", "promotions", "records", id],
    enabled: id != null,
    queryFn: async () =>
      (await api.get<ApiResponse<AdminPromotionRecord>>(`${BASE}/records/${id}`)).data,
  });
