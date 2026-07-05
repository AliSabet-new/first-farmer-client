import { Shimmer } from "@/components/ui/shimmer";

export const ArticleDetailShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-white pb-20" aria-hidden>
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <Shimmer rounded="full" className="h-10 w-10" />
          <Shimmer className="h-5 w-24" delayMs={40} />
          <div className="flex gap-2">
            <Shimmer rounded="full" className="h-9 w-9" delayMs={60} />
            <Shimmer rounded="full" className="h-9 w-9" delayMs={80} />
          </div>
        </div>
      </div>
      <Shimmer rounded="none" className="aspect-[16/10] w-full max-h-[320px]" delayMs={100} />
      <div className="space-y-4 px-5 py-6">
        <div className="flex gap-2">
          <Shimmer rounded="full" className="h-7 w-20" delayMs={140} />
          <Shimmer rounded="full" className="h-7 w-24" delayMs={160} />
        </div>
        <Shimmer className="h-7 w-full" delayMs={180} />
        <Shimmer className="h-4 w-full" delayMs={200} />
        <Shimmer className="h-4 w-full" delayMs={220} />
        <Shimmer className="h-4 w-4/5" delayMs={240} />
      </div>
    </div>
  );
};
