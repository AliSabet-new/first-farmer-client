"use client";

import { useMemo } from "react";

import { useClassifiedSpecialSales } from "@/features/ads/api/use-classified-special-sales.api";
import { toAdsSpecialSalesStripItem } from "@/features/ads/utils/ads-special-sale.utils";
import { usePromotionStyleBadges } from "@/features/special-sales/api/use-promotion-style-badges.api";
import { SpecialSalesStrip } from "@/features/special-sales/components/special-sales-strip.view";

const SEE_ALL_HREF = "/special-sales?tab=ads&hideBanner=true&hideTabs=true";

export const AdsSpecialSalesStrip = () => {
  const { data: items = [], isLoading } = useClassifiedSpecialSales(6);
  const { options: badgeOptions } = usePromotionStyleBadges();

  const stripItems = useMemo(
    () => items.map((item) => toAdsSpecialSalesStripItem(item, badgeOptions)),
    [badgeOptions, items],
  );

  return (
    <SpecialSalesStrip
      items={stripItems}
      seeAllHref={SEE_ALL_HREF}
      isLoading={isLoading}
      title="🔥 فرصت‌های ویژه امروز 🔥"
      subtitle="فرصت‌های خرید، فروش و خدمات در حوزه کشاورزی"
      seeAllLabel="مشاهده همه"
    />
  );
};

export { SpecialSalesStripShimmer as AdsSpecialSalesStripShimmer } from "@/features/special-sales/components/special-sales-strip.view";
