import { cn } from "@/lib/utils";

import type { BottomNavNotchBorderProps } from "@/components/icons/bottom-nav-notch-border/types";

export const BottomNavNotchBorder = ({
  className,
  stroke,
}: BottomNavNotchBorderProps) => {
  return (
    <svg
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full",
        className,
      )}
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d="M0 0 L0.36 0 C0.39 0 0.415 0.12 0.43 0.24 C0.445 0.38 0.46 0.55 0.5 0.55 C0.54 0.55 0.555 0.38 0.57 0.24 C0.585 0.12 0.61 0 0.64 0 L1 0 L1 1 L0 1 Z"
        fill="none"
        stroke={stroke}
            strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};
