import { Shimmer } from "@/components/ui/shimmer";

export const ArticlesFeedShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-white pb-20" aria-hidden>
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <Shimmer rounded="full" className="h-10 w-10" />
          <Shimmer className="h-5 w-16" delayMs={40} />
          <div className="w-10" />
        </div>
      </div>

      <Shimmer className="mx-4 mt-3 h-10 w-[calc(100%-2rem)] rounded-lg" delayMs={80} />

      <div className="mt-4 flex items-center gap-2 px-3">
        <Shimmer className="h-5 w-1 rounded-full" delayMs={100} />
        <Shimmer className="h-5 w-24" delayMs={120} />
      </div>
      <Shimmer className="mt-2 h-[245px] w-full" delayMs={140} />

      <div className="mt-4 flex items-center gap-2 px-3">
        <Shimmer className="h-5 w-1 rounded-full" delayMs={160} />
        <Shimmer className="h-5 w-28" delayMs={180} />
      </div>

      <div className="mt-2 divide-y divide-gray-100 border-t border-gray-100">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex gap-2.5 px-3 py-2">
            <div className="flex-1 space-y-2 py-1">
              <Shimmer className="h-4 w-full" delayMs={index * 50} />
              <Shimmer className="h-4 w-3/4" delayMs={index * 50 + 20} />
              <Shimmer className="h-3 w-16" delayMs={index * 50 + 40} />
            </div>
            <Shimmer className="h-24 w-24 shrink-0" delayMs={index * 50 + 30} />
          </div>
        ))}
      </div>
    </div>
  );
};
