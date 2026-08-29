import { Shimmer } from "@/components/ui/shimmer";

export const BlogFeedShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-[#fafaf4] pb-24" aria-hidden>
      <div className="fixed inset-x-0 top-0 mx-auto w-full max-w-md border-b border-gray-100 bg-white px-3 pb-2 pt-2.5">
        <Shimmer className="h-10 w-full rounded-xl" />
      </div>

      <div className="space-y-4 px-4 pt-[72px]">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Shimmer className="h-4 w-32 rounded-md" delayMs={100} />
            <Shimmer className="h-3 w-40 rounded-md" delayMs={120} />
          </div>
          <Shimmer className="h-8 w-24 rounded-lg" delayMs={140} />
        </div>

        <div className="flex gap-2.5 overflow-hidden pb-0.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Shimmer
              key={index}
              className="h-[84px] w-[76px] shrink-0 rounded-xl"
              delayMs={index * 30 + 160}
            />
          ))}
        </div>

        <Shimmer className="h-[320px] w-full rounded-xl" delayMs={200} />
        <Shimmer className="h-[180px] w-full rounded-xl" delayMs={220} />

        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 3 }).map((_, index) => (
            <Shimmer key={index} className="size-[120px] shrink-0 rounded-2xl" delayMs={index * 30 + 240} />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Shimmer key={index} className="h-[180px] rounded-xl" delayMs={index * 30 + 280} />
          ))}
        </div>
      </div>
    </div>
  );
};
