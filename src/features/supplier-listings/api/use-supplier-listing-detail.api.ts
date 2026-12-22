"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import type { ApiResponse, BusinessKind } from "@/features/businesses/types";
import type { SupplierListingDetail } from "@/features/supplier-listings/types";

export const supplierListingKeys = {
  all: ["supplier-listings"] as const,
  detail: (kind: BusinessKind, listingId: number, slug: string) =>
    [...supplierListingKeys.all, "detail", kind, listingId, slug] as const,
};

const listingApiPath = (
  kind: BusinessKind,
  listingId: number,
  slug: string,
) => {
  const base =
    kind === "INPUTS"
      ? "/inputs-supply"
      : kind === "EQUIPMENT"
        ? "/equipment-supply"
        : "/product-supply";
  const params = new URLSearchParams({ slug });
  return `${base}/listings/${listingId}?${params.toString()}`;
};

export const useSupplierListingDetail = (
  kind: BusinessKind,
  listingId: number,
  slug: string,
  enabled = true,
) =>
  useQuery({
    queryKey: supplierListingKeys.detail(kind, listingId, slug),
    enabled: enabled && listingId > 0 && Boolean(slug?.trim()),
    queryFn: async () => {
      const response = await api.get<ApiResponse<SupplierListingDetail>>(
        listingApiPath(kind, listingId, slug),
      );
      return response.data;
    },
    staleTime: 60_000,
    gcTime: Infinity,
  });
