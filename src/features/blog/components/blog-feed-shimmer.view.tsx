import { Shimmer } from "@/components/ui/shimmer";

export const BlogFeedShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-white pb-20" aria-hidden>
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <Shimmer className="h-10 w-full rounded-xl" />
      </div>

      <div className="mt-2 flex gap-2 px-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Shimmer key={index} className="h-9 w-20 shrink-0 rounded-full" delayMs={index * 40} />
        ))}
      </div>

      <Shimmer className="mx-2 mt-4 h-48 rounded-xl" delayMs={120} />

      <div className="mt-6 px-2">
        <Shimmer className="mb-2 h-4 w-32" delayMs={140} />
        <Shimmer className="h-36 w-full rounded-xl" delayMs={160} />
      </div>

      <div className="mt-4 space-y-3 px-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Shimmer key={index} className="h-28 rounded-xl" delayMs={index * 50 + 180} />
        ))}
      </div>
    </div>
  );
};
