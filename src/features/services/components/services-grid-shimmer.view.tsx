import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";

type ServicesGridShimmerProps = {
  count?: number;
  cols?: 3 | 4;
};

export const ServicesGridShimmer = ({
  count = 6,
  cols = 3,
}: ServicesGridShimmerProps) => (
  <div
    className={cn(
      "grid justify-items-center gap-x-2 gap-y-4 py-1",
      cols === 4 ? "grid-cols-4" : "grid-cols-3",
    )}
  >
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="flex flex-col items-center gap-1.5">
        <Shimmer className="size-[3.6rem] rounded-full" delayMs={index * 45} />
        <Shimmer className="h-2.5 w-14 rounded-full" delayMs={index * 45 + 20} />
      </div>
    ))}
  </div>
);
