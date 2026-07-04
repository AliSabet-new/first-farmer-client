import { cn } from "@/lib/utils";

import { Shimmer } from "@/components/ui/shimmer";

type AdGridCardShimmerProps = {
  className?: string;
  delayMs?: number;
};

export const AdGridCardShimmer = ({ className, delayMs = 0 }: AdGridCardShimmerProps) => {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-md border border-gray-200/80 bg-white shadow-sm",
        className,
      )}
      aria-hidden
    >
      <Shimmer rounded="none" className="aspect-[4/3] w-full shrink-0" delayMs={delayMs} />

      <div className="flex flex-1 flex-col gap-2 p-2">
        <Shimmer className="h-3.5 w-full" delayMs={delayMs + 40} />
        <Shimmer className="h-3.5 w-4/5" delayMs={delayMs + 80} />

        <div className="flex items-center gap-1.5">
          <Shimmer rounded="full" className="h-2.5 w-2.5 shrink-0" delayMs={delayMs + 120} />
          <Shimmer className="h-2.5 w-16" delayMs={delayMs + 120} />
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-gray-100 pt-1.5">
          <Shimmer className="h-2 w-12" delayMs={delayMs + 160} />
          <Shimmer className="h-3.5 w-14" delayMs={delayMs + 160} />
        </div>
      </div>
    </div>
  );
};

type AdGridShimmerProps = {
  count?: number;
  className?: string;
  stagger?: boolean;
};

export const AdGridShimmer = ({ count = 6, className, stagger = true }: AdGridShimmerProps) => {
  return (
    <div className={cn("grid grid-cols-2 gap-1.5 px-1.5 pt-2", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <AdGridCardShimmer
          key={index}
          delayMs={stagger ? index * 90 : 0}
        />
      ))}
    </div>
  );
};
