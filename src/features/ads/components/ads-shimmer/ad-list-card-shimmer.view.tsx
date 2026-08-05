import { cn } from "@/lib/utils";

import { Shimmer } from "@/components/ui/shimmer";

type AdListCardShimmerProps = {
  className?: string;
  delayMs?: number;
};

export const AdListCardShimmer = ({
  className,
  delayMs = 0,
}: AdListCardShimmerProps) => {
  return (
    <div
      className={cn(
        "flex h-32 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm",
        className,
      )}
      aria-hidden
    >
      <Shimmer rounded="none" className="h-full w-1/3 shrink-0" delayMs={delayMs} />
      <div className="flex min-w-0 flex-1">
        <div className="flex flex-1 flex-col justify-center gap-2 p-2">
          <Shimmer className="h-4 w-full" delayMs={delayMs + 40} />
          <Shimmer className="h-4 w-3/4" delayMs={delayMs + 80} />
          <Shimmer className="h-5 w-1/2" delayMs={delayMs + 120} />
          <Shimmer className="h-3 w-2/3" delayMs={delayMs + 160} />
        </div>
        <Shimmer
          rounded="none"
          className="h-full w-14 shrink-0"
          delayMs={delayMs + 80}
        />
      </div>
    </div>
  );
};

type AdListShimmerProps = {
  count?: number;
  className?: string;
  stagger?: boolean;
};

export const AdListShimmer = ({
  count = 6,
  className,
  stagger = true,
}: AdListShimmerProps) => {
  return (
    <div className={cn("space-y-2 px-3 pt-2", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <AdListCardShimmer
          key={index}
          delayMs={stagger ? index * 90 : 0}
        />
      ))}
    </div>
  );
};
