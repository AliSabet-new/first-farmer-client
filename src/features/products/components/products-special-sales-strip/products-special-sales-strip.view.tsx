"use client";

import { useProductSpecialSales } from "@/features/products/api/use-product-special-sales.api";
import { SpecialSalesStrip } from "@/features/special-sales/components/special-sales-strip.view";

export const ProductsSpecialSalesStrip = () => {
  const { data: items = [], isLoading } = useProductSpecialSales(6);

  return (
    <SpecialSalesStrip
      items={items}
      seeAllHref="/special-sales?tab=products&hideBanner=true&hideTabs=true"
      isLoading={isLoading}
    />
  );
};
