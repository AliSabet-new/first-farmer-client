import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import {
  FALLBACK_PROMOTION_STYLE_BADGE_OPTIONS,
  mapPromotionStyleBadgeRecord,
  type PromotionStyleBadgeOption,
} from "@/features/special-sales/promotion-style-badge";

export type PromotionStyleBadgeRecord = {
  id: number;
  slug: string;
  label: string;
  iconKey: string;
  className: string;
  sortOrder: number;
  isActive: boolean;
};

export const promotionStyleBadgesQueryKey = (activeOnly = true) =>
  ["promotion-style-badges", activeOnly] as const;

export const fetchPromotionStyleBadges = async (activeOnly = true) => {
  const response = await fetch(
    `${API_URL}/promotion-style-badges?activeOnly=${activeOnly ? "true" : "false"}`,
    { credentials: "include" },
  );

  if (!response.ok) {
    throw new Error("خطا در دریافت برچسب‌های فروش ویژه");
  }

  const json = (await response.json()) as { data?: PromotionStyleBadgeRecord[] };
  return json.data ?? [];
};

export const usePromotionStyleBadges = (activeOnly = true) => {
  const query = useQuery({
    queryKey: promotionStyleBadgesQueryKey(activeOnly),
    queryFn: () => fetchPromotionStyleBadges(activeOnly),
    staleTime: 5 * 60_000,
  });

  const options: PromotionStyleBadgeOption[] =
    query.data && query.data.length > 0
      ? query.data.map(mapPromotionStyleBadgeRecord)
      : FALLBACK_PROMOTION_STYLE_BADGE_OPTIONS;

  return {
    options,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};
