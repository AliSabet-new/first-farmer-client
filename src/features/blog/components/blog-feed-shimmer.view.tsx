import { Shimmer } from "@/components/ui/shimmer";

export const BlogFeedShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-[#f4f5f7] pb-24" aria-hidden>
      <div className="border-b border-gray-100 bg-white px-3 pb-2 pt-2.5">
        <Shimmer className="h-10 w-full rounded-xl" />
      </div>

      <Shimmer className="h-10 w-full" delayMs={80} />

      <div className="mt-1.5 flex w-full flex-col gap-1.5">
        <Shimmer className="aspect-[2.35/1] w-full rounded-lg" delayMs={100} />

        <div className="grid aspect-3/2 w-full grid-cols-[2fr_1fr] grid-rows-2 gap-1.5">
          <Shimmer className="row-span-2 size-full rounded-lg" delayMs={120} />
          <Shimmer className="size-full rounded-lg" delayMs={140} />
          <Shimmer className="size-full rounded-lg" delayMs={160} />
        </div>

        <div className="grid w-full grid-cols-3 gap-1.5">
          {Array.from({ length: 3 }).map((_, index) => (
            <Shimmer
              key={index}
              className="aspect-square w-full rounded-lg"
              delayMs={index * 40 + 180}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
