import { Shimmer } from "@/components/ui/shimmer";

export const BlogFeedShimmer = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-muted pb-24" aria-hidden>
      <div className="flex items-center justify-between border-b border-border bg-background px-4 py-2.5">
        <Shimmer className="h-5 w-36 rounded-md" delayMs={40} />
        <Shimmer className="size-8 rounded-full" delayMs={70} />
      </div>

      <div className="flex gap-3 overflow-hidden px-4 pb-2 pt-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex w-16 shrink-0 flex-col items-center gap-1.5">
            <Shimmer className="size-14 rounded-full" delayMs={index * 30 + 90} />
            <Shimmer className="h-3 w-10 rounded-md" delayMs={index * 30 + 110} />
          </div>
        ))}
      </div>

      <div className="flex gap-2 overflow-hidden px-4 pt-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Shimmer key={index} className="h-8 w-20 shrink-0 rounded-full" delayMs={index * 30 + 140} />
        ))}
      </div>

      <div className="space-y-4 px-4 pt-5">
        <Shimmer className="h-5 w-28 rounded-md" delayMs={180} />
        <Shimmer className="h-[292px] w-[86%] rounded-[20px]" delayMs={200} />
        <Shimmer className="h-[84px] w-full rounded-[20px]" delayMs={230} />
        <Shimmer className="h-[104px] w-full rounded-[16px]" delayMs={250} />
        <Shimmer className="h-[104px] w-full rounded-[16px]" delayMs={270} />
      </div>
    </div>
  );
};
