import { Shimmer } from "@/components/ui/shimmer";

export const ServicesGridShimmer = () => (
  <div className="grid grid-cols-3 gap-4">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="flex flex-col items-center gap-2">
        <Shimmer className="size-[72px] rounded-full" />
        <Shimmer className="h-3 w-16 rounded-full" />
      </div>
    ))}
  </div>
);
