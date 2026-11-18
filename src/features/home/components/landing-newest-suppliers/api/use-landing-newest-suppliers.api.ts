import { useQuery } from "@tanstack/react-query";

import { landingGet } from "@/features/home/landing-query";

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

export const fetchLandingNewestSuppliers = async (): Promise<
  LandingNewestSupplier[]
> => {
  const response = await landingGet<LandingNewestSuppliersResponse>(
    "/landing/newest-suppliers",
  );
  return response?.data?.items ?? [];
};

export const useLandingNewestSuppliers = (
  initialData?: LandingNewestSupplier[],
) => {
  return useQuery<LandingNewestSupplier[]>({
    queryKey: ["landing", "newest-suppliers"],
    queryFn: fetchLandingNewestSuppliers,
    ...(initialData !== undefined
      ? { initialData, initialDataUpdatedAt: Date.now() }
      : {}),
    // Keep the shuffled order stable across soft navigations in a session.
    staleTime: 10 * 60_000,
    gcTime: 30 * 60_000,
    refetchOnWindowFocus: false,
  });
};
