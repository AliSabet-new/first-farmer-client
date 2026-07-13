import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingCounts,
  LandingCountsApiResponse,
  LandingCountTickerItem,
} from "@/features/home/components/landing-search-bar/api/landing-counts.types";

const formatCount = (n: number) => n.toLocaleString("fa-IR");

export const buildLandingCountTickerItems = (
  counts: LandingCounts | null | undefined,
): LandingCountTickerItem[] => {
  if (!counts) return [];

  return [
    {
      id: "ads",
      countLabel: formatCount(counts.classifiedListings),
      suffix: "آگهی ثبت‌شده موفق",
    },
    {
      id: "products",
      countLabel: formatCount(counts.ownerProducts),
      suffix: "محصول ثبت‌شده موفق",
    },
    {
      id: "users",
      countLabel: formatCount(counts.activeUsers),
      suffix: "کاربر فعال",
    },
  ];
};

export const useLandingCounts = () => {
  return useQuery({
    queryKey: ["landing", "counts"],
    queryFn: async (): Promise<LandingCounts> => {
      if (!API_URL) {
        return { classifiedListings: 0, ownerProducts: 0, activeUsers: 0 };
      }

      const response = await apiRequest<undefined, LandingCountsApiResponse>(
        `${API_URL}/landing/counts`,
        "GET",
      );

      const data = response.data;

      return {
        classifiedListings: Number(data?.classifiedListings ?? 0),
        ownerProducts: Number(data?.ownerProducts ?? 0),
        activeUsers: Number(data?.activeUsers ?? 0),
      };
    },
    staleTime: 1000 * 60 * 5,
  });
};
