import { Shimmer } from "@/components/ui/shimmer";

type SearchSelectOptionsShimmerProps = {
  count?: number;
};

export const SearchSelectOptionsShimmer = ({ count = 6 }: SearchSelectOptionsShimmerProps) => {
  return (
    <div className="py-2" aria-hidden>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="px-4 py-3">
          <Shimmer
            className="h-4"
            style={{ width: `${68 + ((index * 17) % 28)}%` }}
            delayMs={index * 55}
          />
        </div>
      ))}
    </div>
  );
};
