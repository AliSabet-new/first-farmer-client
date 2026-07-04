import { Shimmer } from "@/components/ui/shimmer";

export const EventsFeedShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-[#f8f9fa] pb-20" aria-hidden>
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <Shimmer rounded="full" className="h-10 w-10" />
          <Shimmer className="h-5 w-20" delayMs={40} />
          <div className="w-10" />
        </div>
      </div>

      <div className="space-y-5 px-4 py-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex gap-4">
            <div className="flex w-14 shrink-0 flex-col items-center">
              <Shimmer rounded="full" className="h-12 w-12" delayMs={index * 60} />
              {index < 3 ? <Shimmer className="mt-3 h-24 w-px" delayMs={index * 60 + 30} /> : null}
            </div>
            <div className="flex-1 space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <Shimmer className="h-4 w-28" delayMs={index * 60 + 20} />
              <Shimmer className="h-5 w-full" delayMs={index * 60 + 40} />
              <Shimmer className="h-4 w-3/4" delayMs={index * 60 + 60} />
              <Shimmer rounded="lg" className="aspect-[16/10] w-full" delayMs={index * 60 + 80} />
              <Shimmer className="h-4 w-24" delayMs={index * 60 + 100} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
