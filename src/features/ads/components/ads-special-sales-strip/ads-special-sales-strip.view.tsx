"use client";

import { useClassifiedSpecialSales } from "@/features/ads/api/use-classified-special-sales.api";
import { SpecialSalesStrip } from "@/features/special-sales/components/special-sales-strip.view";

export const AdsSpecialSalesStrip = () => {
  const { data: items = [], isLoading } = useClassifiedSpecialSales(6);

  return (
    <SpecialSalesStrip
      items={items}
      seeAllHref="/special-sales?tab=ads&hideBanner=true&hideTabs=true"
      isLoading={isLoading}
    />
  );
};
