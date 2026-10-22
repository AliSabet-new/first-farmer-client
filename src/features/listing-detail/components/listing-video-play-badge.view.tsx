import { Play } from "lucide-react";

import { cn } from "@/lib/utils";

const SIZE = {
  sm: { ring: "size-5 border", icon: "size-2.5" },
  md: { ring: "size-10 border-2", icon: "size-5" },
  lg: { ring: "size-14 border-2", icon: "size-7" },
} as const;

type ListingVideoPlayBadgeProps = {
  size?: keyof typeof SIZE;
  className?: string;
};

/** Transparent white ring + white play icon — shared by list cards and detail galleries. */
export const ListingVideoPlayBadge = ({
  size = "md",
  className,
}: ListingVideoPlayBadgeProps) => {
  const tone = SIZE[size];
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full border-white bg-transparent text-white",
        tone.ring,
        className,
      )}
    >
      <Play
        className={cn("ml-0.5 fill-white text-white", tone.icon)}
        strokeWidth={1.5}
      />
    </span>
  );
};
