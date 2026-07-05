import { Shimmer } from "@/components/ui/shimmer";

export const PriceCardSkeleton = () => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-2.5 shadow-sm">
      <div className="flex items-center gap-2">
        <Shimmer className="h-8 w-8 shrink-0 rounded-md" />
        <Shimmer className="h-4 w-1/2" />
      </div>
      <div className="mt-3 flex justify-between gap-2">
        <Shimmer className="h-8 w-32 rounded-full" />
        <Shimmer className="h-8 w-28 rounded-full" />
      </div>
      <Shimmer className="mt-3 h-16 w-full rounded-xl" />
      <div className="mt-3 flex justify-between px-1">
        <Shimmer className="h-4 w-36" />
        <Shimmer className="h-4 w-16" />
      </div>
    </div>
  );
};

export const PricesFeedShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-[#f8f9fa] pb-20" aria-hidden>
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <Shimmer rounded="full" className="h-10 w-10" />
          <Shimmer className="h-5 w-28" delayMs={40} />
          <div className="w-10" />
        </div>
      </div>

      <Shimmer className="mx-4 mt-3 h-10 w-[calc(100%-2rem)] rounded-lg" delayMs={80} />

      <div className="mt-4 flex gap-2 px-4">
        <Shimmer className="h-7 w-16 rounded-full" delayMs={100} />
        <Shimmer className="h-7 w-20 rounded-full" delayMs={120} />
        <Shimmer className="h-7 w-20 rounded-full" delayMs={140} />
      </div>

      <div className="mt-4 px-4">
        <Shimmer className="h-5 w-32" delayMs={160} />
        <Shimmer className="mt-2 h-3 w-48" delayMs={180} />
      </div>

      <div className="mt-4 space-y-3 px-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <PriceCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
};
