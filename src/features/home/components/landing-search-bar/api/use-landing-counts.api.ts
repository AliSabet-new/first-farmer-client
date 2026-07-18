import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingCounts,
  LandingCountsApiResponse,
  LandingCountTickerItem,
} from "@/features/home/components/landing-search-bar/api/landing-counts.types";

const formatCount = (n: number) => n.toLocaleString("fa-IR");

/** Rotating search-bar lines — badge sits beside the active primary. */
export const buildLandingCountTickerItems = (
  counts: LandingCounts | null | undefined,
): LandingCountTickerItem[] => {
  const items: LandingCountTickerItem[] = [
    {
      id: "prompt",
      primary: "🔍 دنبال چه چیزی هستی؟",
    },
    {
      id: "products",
      primary: "هزاران محصول کشاورزی",
      iconSrc: "/icons/verified-products.webp",
      badge: "به‌روز",
    },
  ];

  const ads = counts?.classifiedListings ?? 0;
  if (Number.isFinite(ads) && ads > 0) {
    items.push({
      id: "ads",
      primary: ` ${formatCount(ads)} آگهی منتشر شده`,
      badge: "در حال معامله",
    });
  }

  const users = counts?.activeUsers ?? 0;
  if (Number.isFinite(users) && users > 0) {
    items.push({
      id: "users",
      primary: `${formatCount(users)} عضو فعال`,
      iconSrc: "/icons/verified-users.webp",
      badge: "خرید و فروش بی‌واسطه",
    });
  }

  items.push({
    id: "prompt-farm",
    prefix: "در",
    showLogo: true,
    suffix: "دنبال چه چیزی هستی؟",
  });

  return items;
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
