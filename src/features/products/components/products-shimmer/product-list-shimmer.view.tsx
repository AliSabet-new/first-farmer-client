import { cn } from "@/lib/utils";

import { Shimmer } from "@/components/ui/shimmer";

type ProductListCardShimmerProps = {
  className?: string;
  delayMs?: number;
};

export const ProductListCardShimmer = ({ className, delayMs = 0 }: ProductListCardShimmerProps) => {
  return (
    <div
      dir="rtl"
      className={cn("flex w-full items-start gap-2.5 bg-white p-0", className)}
      aria-hidden
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3">
        <Shimmer className="h-4 w-full" delayMs={delayMs} />
        <Shimmer className="h-4 w-4/5" delayMs={delayMs + 40} />
        <Shimmer className="h-5 w-24" delayMs={delayMs + 80} />
        <Shimmer className="h-3.5 w-32" delayMs={delayMs + 120} />
        <Shimmer className="h-3 w-28" delayMs={delayMs + 160} />
      </div>
      <Shimmer rounded="none" className="h-[133px] w-[133px] shrink-0" delayMs={delayMs + 60} />
    </div>
  );
};

type ProductListShimmerProps = {
  count?: number;
  className?: string;
  stagger?: boolean;
};

export const ProductListShimmer = ({ count = 8, className, stagger = true }: ProductListShimmerProps) => {
  return (
    <div className={cn("flex w-full flex-col gap-[2px] overflow-hidden", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <ProductListCardShimmer key={index} delayMs={stagger ? index * 70 : 0} />
      ))}
    </div>
  );
};
