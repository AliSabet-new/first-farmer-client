"use client";

import {
  AdsFilterBarShimmer,
  AdsSearchBarShimmer,
  AdsSpecialSalesStripShimmer,
} from "@/features/ads/components/ads-shimmer/ads-feed-shimmer.view";
import {
  ProductListCardShimmer,
  ProductListShimmer,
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
        {showSpecialSales && <AdsSpecialSalesStripShimmer />}

        <div className="sticky z-40 top-0 w-full border-t border-gray-100 bg-slate-50/95 shadow-sm backdrop-blur-sm">
          <AdsFilterBarShimmer />
        </div>

        <ProductListShimmer count={cardCount} />
      </div>
    </div>
  );
};

export const ProductsLoadMoreShimmer = () => {
  return (
    <div className="flex w-full flex-col gap-[2px] py-1">
      <ProductListCardShimmer />
      <ProductListCardShimmer delayMs={70} />
    </div>
  );
};
