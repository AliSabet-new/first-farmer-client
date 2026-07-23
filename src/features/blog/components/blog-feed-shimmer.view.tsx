import { Shimmer } from "@/components/ui/shimmer";

export const BlogFeedShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-gray-50 pb-24" aria-hidden>
      <div className="border-b border-gray-100 bg-white px-3 pb-2 pt-2.5">
        <Shimmer className="h-10 w-full rounded-xl" />
        <div className="mt-1.5 flex gap-1.5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Shimmer key={index} className="h-8 w-16 shrink-0 rounded-full" delayMs={index * 40} />
          ))}
        </div>
      </div>

      <Shimmer className="mx-3 mt-2 h-10 rounded-xl" delayMs={80} />

      <div className="mt-3 grid grid-cols-3 gap-1.5 px-3">
        <Shimmer className="col-span-2 h-65 rounded-lg" delayMs={120} />
        <div className="col-span-1 grid grid-rows-2 gap-1.5">
          <Shimmer className="h-full rounded-lg" delayMs={140} />
          <Shimmer className="h-full rounded-lg" delayMs={160} />
        </div>
      </div>

      <div className="mt-1.5 grid grid-cols-3 gap-1.5 px-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-lg border border-gray-100 bg-white">
            <Shimmer className="aspect-[4/3] w-full" delayMs={index * 40 + 180} />
            <div className="space-y-1.5 p-2">
              <Shimmer className="h-3 w-full" delayMs={index * 40 + 200} />
              <Shimmer className="h-3 w-2/3" delayMs={index * 40 + 220} />
            </div>
          </div>
        ))}
      </div>

      <Shimmer className="mx-3 mt-1.5 aspect-[16/7] rounded-lg" delayMs={320} />

      <div className="mt-1.5 grid grid-cols-3 gap-1.5 px-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={`b-${index}`} className="overflow-hidden rounded-lg border border-gray-100 bg-white">
            <Shimmer className="aspect-[4/3] w-full" delayMs={index * 40 + 360} />
            <div className="space-y-1.5 p-2">
              <Shimmer className="h-3 w-full" delayMs={index * 40 + 380} />
              <Shimmer className="h-3 w-2/3" delayMs={index * 40 + 400} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
