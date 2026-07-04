import { Shimmer } from "@/components/ui/shimmer";

export const AdsLocationSheetShimmer = () => {
  return (
    <div className="space-y-3 px-3 pb-4" aria-hidden>
      {[0, 1].map((index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
        >
          <Shimmer rounded="xl" className="h-11 w-11 shrink-0" delayMs={index * 70} />
          <div className="min-w-0 flex-1 space-y-2">
            <Shimmer className="h-3 w-10" delayMs={index * 70 + 30} />
            <Shimmer className="h-4 w-28" delayMs={index * 70 + 60} />
          </div>
        </div>
      ))}
      <Shimmer rounded="lg" className="mt-2 h-11 w-full" delayMs={160} />
    </div>
  );
};
