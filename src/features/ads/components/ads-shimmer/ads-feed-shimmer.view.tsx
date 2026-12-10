import { Shimmer } from "@/components/ui/shimmer";

import { AdListShimmer } from "@/features/ads/components/ads-shimmer/ad-list-card-shimmer.view";
import { SpecialSalesStripShimmer } from "@/features/special-sales/components/special-sales-strip.view";

export const AdsSearchBarShimmer = () => {
  return (
    <div className="flex w-full items-center gap-2" dir="rtl" aria-hidden>
      <div className="flex min-w-0 flex-1 flex-row-reverse items-center rounded-lg border border-gray-200 bg-white shadow-sm">
        <Shimmer rounded="none" className="h-9 w-[30%] shrink-0 rounded-l-lg" />
        <span className="shrink-0 px-1 text-gray-200">|</span>
        <Shimmer rounded="full" className="mx-2 my-1.5 h-7 min-w-0 flex-1" />
      </div>
      <Shimmer rounded="lg" className="h-[38px] w-[4.75rem] shrink-0" />
    </div>
  );
};

export const AdsListingTypeGridShimmer = () => {
  return (
    <div
      className="grid grid-cols-3 gap-x-1 gap-y-3 border-t border-gray-100 bg-white px-3 py-3"
      aria-hidden
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex flex-col items-center gap-1.5 py-1">
          <Shimmer rounded="lg" className="size-10" />
          <Shimmer rounded="md" className="h-2.5 w-9" />
        </div>
      ))}
    </div>
  );
};

export const AdsFilterBarShimmer = () => {
  return (
    <div className="flex items-center gap-2 px-3 py-2" aria-hidden>
      <Shimmer rounded="xl" className="h-9 w-9 shrink-0" />

      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
        {["w-14", "w-16", "w-20", "w-[4.5rem]", "w-24"].map((width, index) => (
          <Shimmer
            key={index}
            rounded="full"
            className={`h-8 shrink-0 ${width}`}
          />
        ))}
      </div>
    </div>
  );
};

export const AdsPageFilterBarShimmer = () => {
  return (
    <div
      className="flex items-center justify-between gap-3 px-4 py-2"
      aria-hidden
    >
      <div className="flex flex-1 items-center gap-4 overflow-hidden">
        <Shimmer className="h-4 w-16" />
        <Shimmer className="h-4 w-20" />
        <Shimmer className="h-4 w-20" />
      </div>
      <Shimmer className="h-4 w-14" />
    </div>
  );
};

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
    <div className="min-h-screen bg-gray-50 pb-24">
      {showSearchBar && (
        <div className="sticky top-0 z-50 bg-white px-3 pb-2 pt-2 shadow-sm">
          <AdsSearchBarShimmer />
        </div>
      )}

      <div className={showSearchBar ? "pt-0" : "pt-2"}>
        {showSpecialSales && <SpecialSalesStripShimmer />}

        <AdsListingTypeGridShimmer />

        <div className="sticky top-0 z-40 w-full border-t border-gray-100 bg-gray-50/95 shadow-sm backdrop-blur-sm">
          <AdsPageFilterBarShimmer />
        </div>

        <AdListShimmer count={cardCount} />
      </div>
    </div>
  );
};

export const AdsLoadMoreShimmer = () => {
  return (
    <AdListShimmer count={2} className="pt-0 opacity-90" stagger={false} />
  );
};
