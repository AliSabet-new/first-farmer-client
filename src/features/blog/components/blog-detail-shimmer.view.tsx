import { Shimmer } from "@/components/ui/shimmer";

export const BlogDetailShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-white pb-28" aria-hidden>
      <div className="border-b border-gray-100 px-4 py-3">
        <div className="flex items-center justify-between">
          <Shimmer rounded="full" className="h-10 w-10" />
          <Shimmer className="h-5 w-20" delayMs={40} />
          <div className="flex gap-2">
            <Shimmer rounded="full" className="h-9 w-9" delayMs={60} />
            <Shimmer rounded="full" className="h-9 w-9" delayMs={80} />
          </div>
        </div>
      </div>

      <Shimmer className="aspect-[16/10] w-full max-h-[320px]" delayMs={100} />

      <div className="space-y-4 px-5 py-6">
        <Shimmer className="h-4 w-24" delayMs={120} />
        <Shimmer className="h-6 w-full" delayMs={140} />
        <Shimmer className="h-6 w-4/5" delayMs={160} />
        <Shimmer className="h-4 w-40" delayMs={180} />
        {Array.from({ length: 4 }).map((_, index) => (
          <Shimmer key={index} className="h-4 w-full" delayMs={200 + index * 30} />
        ))}
      </div>
    </div>
  );
};
