import { Shimmer } from "@/components/ui/shimmer";

import { AdGridShimmer } from "@/features/ads/components/ads-shimmer/ad-grid-card-shimmer.view";
import { SpecialSalesStripShimmer } from "@/features/special-sales/components/special-sales-strip.view";

export const AdsSearchBarShimmer = () => {
  return (
    <div
      className="flex w-full flex-row-reverse items-center overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
      aria-hidden
    >
      <Shimmer rounded="none" className="h-10 w-[30%] shrink-0" />
      <div className="h-6 w-px shrink-0 bg-gray-200" />
      <Shimmer rounded="none" className="mx-2 h-8 min-w-0 flex-1" />
    </div>
  );
};

export const AdsFilterBarShimmer = () => {
  return (
    <div className="flex items-center gap-2 px-3 py-2" aria-hidden>
      <Shimmer rounded="xl" className="h-9 w-9 shrink-0" />

      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
        {["w-14", "w-16", "w-20", "w-[4.5rem]", "w-24"].map((width, index) => (
          <Shimmer key={index} rounded="full" className={`h-8 shrink-0 ${width}`} />
        ))}
      </div>
    </div>
  );
};

export const AdsSpecialSalesStripShimmer = SpecialSalesStripShimmer;

type AdsFeedShimmerProps = {
  showSpecialSales?: boolean;
  showSearchBar?: boolean;
  cardCount?: number;
};

export const AdsFeedShimmer = ({
  showSpecialSales = true,
  showSearchBar = true,
  cardCount = 8,
}: AdsFeedShimmerProps) => {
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

        <AdGridShimmer count={cardCount} />
      </div>
    </div>
  );
};

export const AdsLoadMoreShimmer = () => {
  return <AdGridShimmer count={2} className="pt-0 opacity-90" stagger={false} />;
};
