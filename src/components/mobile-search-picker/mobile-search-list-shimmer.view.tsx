import { Shimmer } from "@/components/ui/shimmer";

export const MobileSearchListShimmer = ({ count = 8 }: { count?: number }) => {
  return (
    <div className="space-y-1 px-1 py-2" aria-hidden>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-xl px-4 py-3.5">
          <Shimmer
            className="h-4"
            style={{ width: `${62 + ((index * 13) % 30)}%` }}
            delayMs={index * 45}
          />
        </div>
      ))}
    </div>
  );
};
