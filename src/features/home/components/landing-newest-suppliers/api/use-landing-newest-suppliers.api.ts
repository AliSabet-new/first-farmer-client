import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

export type LandingNewestSupplierKind = "PRODUCT" | "INPUTS" | "EQUIPMENT";

export type LandingNewestSupplierListing = {
  id: number;
  title: string;
  imageUrl: string | null;
  priceLabel: string;
  qtyLabel: string | null;
  capacityLabel?: string | null;
};

export type LandingNewestSupplier = {
  id: number;
  kind: LandingNewestSupplierKind;
  kindLabel: string;
  name: string;
  href: string;
  logoUrl: string | null;
  cityName: string | null;
  listingMode?: "INQUIRY" | "BUY_LINK" | null;
  /** Shop homepage domain for online stores (BUY_LINK). */
  storeUrl?: string | null;
  listingCount: number;
  reviewCount: number;
  averageScore: number | null;
  listings: LandingNewestSupplierListing[];
};

type LandingNewestSuppliersResponse = {
  status: string;
  data?: { items?: LandingNewestSupplier[] };
};

export const useLandingNewestSuppliers = () => {
  return useQuery({
    queryKey: ["landing", "newest-suppliers"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingNewestSupplier[];
      const response = await apiRequest<undefined, LandingNewestSuppliersResponse>(
        `${API_URL}/landing/newest-suppliers`,
        "GET",
      );
      return response.data?.items ?? [];
    },
    // Keep the shuffled order stable across soft navigations in a session.
    staleTime: 10 * 60_000,
    gcTime: 30 * 60_000,
    refetchOnWindowFocus: false,
  });
};
