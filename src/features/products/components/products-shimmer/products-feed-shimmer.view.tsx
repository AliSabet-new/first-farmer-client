"use client";

import {
  AdsPageFilterBarShimmer,
  AdsSearchBarShimmer,
} from "@/features/ads/components/ads-shimmer/ads-feed-shimmer.view";
import { SpecialSalesStripShimmer } from "@/features/special-sales/components/special-sales-strip.view";
import {
  ProductGridCardShimmer,
  ProductGridShimmer,
} from "@/features/products/components/products-shimmer/product-list-shimmer.view";

type ProductsFeedShimmerProps = {
  showSpecialSales?: boolean;
  showSearchBar?: boolean;
  cardCount?: number;
};

export const ProductsFeedShimmer = ({
  showSpecialSales = true,
  showSearchBar = true,
  cardCount = 8,
}: ProductsFeedShimmerProps) => {
  return (
    <div className="min-h-screen bg-slate-50/80 pb-24">
      {showSearchBar && (
        <div className="sticky top-0 z-50 bg-white px-3 pb-2 pt-2 shadow-sm">
          <AdsSearchBarShimmer />
        </div>
      )}

      <div className={showSearchBar ? "pt-0" : "pt-2"}>
        {showSpecialSales && <SpecialSalesStripShimmer />}

        <div className="sticky z-40 top-0 w-full border-t border-gray-100 bg-slate-50/95 shadow-sm backdrop-blur-sm">
          <AdsPageFilterBarShimmer />
        </div>

        <ProductGridShimmer count={cardCount} />
      </div>
    </div>
  );
};

export const ProductsLoadMoreShimmer = () => {
  return (
    <div className="grid grid-cols-2 gap-2 px-3 py-1">
      <ProductGridCardShimmer />
      <ProductGridCardShimmer delayMs={70} />
    </div>
  );
};
