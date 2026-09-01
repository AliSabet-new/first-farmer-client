"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { listingOwnerPath } from "@/features/businesses/api/listing-owner-path";
import type { ApiResponse, PaginatedResponse, SupplierCatalogProduct } from "@/features/businesses/types";

export const listingKeys = {
  all: ["business-listings"] as const,
  mine: (kind: BusinessKind) => [...listingKeys.all, "mine", kind] as const,
  one: (kind: BusinessKind, id: number) => [...listingKeys.all, kind, id] as const,
};

export const useMyListings = (kind: BusinessKind, enabled = true) => {
  return useQuery({
    queryKey: listingKeys.mine(kind),
    enabled,
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<SupplierCatalogProduct>>(
        listingOwnerPath(kind),
        { params: { page: 0, limit: 50 } },
      );
      const items = response.data?.data ?? [];
      return {
        items,
        total: response.data?.pagination?.total ?? items.length,
      };
    },
  });
};

export const useMyListing = (
  kind: BusinessKind,
  listingId: number,
  enabled = true,
) => {
  return useQuery({
    queryKey: listingKeys.one(kind, listingId),
    enabled: enabled && listingId > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<SupplierCatalogProduct>>(
        `${listingOwnerPath(kind)}/${listingId}`,
      );
      return response.data;
    },
  });
};
