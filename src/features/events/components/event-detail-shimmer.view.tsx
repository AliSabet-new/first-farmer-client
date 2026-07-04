import { Shimmer } from "@/components/ui/shimmer";

export const EventDetailShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-[#f8f9fa] pb-20" aria-hidden>
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <Shimmer rounded="full" className="h-10 w-10" />
          <Shimmer className="h-5 w-24" delayMs={40} />
          <Shimmer rounded="full" className="h-9 w-9" delayMs={80} />
        </div>
      </div>

      <Shimmer rounded="none" className="aspect-[4/3] w-full max-h-[320px]" delayMs={120} />

      <div className="mx-4 -mt-8 space-y-4">
        <Shimmer rounded="full" className="mx-auto h-11 w-[90%]" delayMs={160} />
        <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <Shimmer className="h-6 w-full" delayMs={200} />
          <div className="flex gap-2">
            <Shimmer rounded="full" className="h-7 w-20" delayMs={220} />
            <Shimmer rounded="full" className="h-7 w-24" delayMs={240} />
          </div>
          <Shimmer className="h-4 w-full" delayMs={260} />
          <Shimmer className="h-4 w-full" delayMs={280} />
          <Shimmer className="h-4 w-3/4" delayMs={300} />
        </div>
      </div>
    </div>
  );
};
