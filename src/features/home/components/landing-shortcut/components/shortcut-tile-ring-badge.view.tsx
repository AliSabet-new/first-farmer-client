"use client";

import { cn } from "@/lib/utils";

type ShortcutTileRingBadgeProps = {
  label: string;
  children: React.ReactNode;
  className?: string;
};

/** Basalam-style pill sitting on the bottom of a colored ring */
export const ShortcutTileRingBadge = ({
  label,
  children,
  className,
}: ShortcutTileRingBadgeProps) => {
  return (
    <div className={cn("relative inline-flex pb-1", className)}>
      <span className="rounded-full border-2 border-[#ff8f6b] bg-background p-[2.5px]">
        {children}
      </span>

      <span
        className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2 translate-y-[35%] whitespace-nowrap rounded-[5px] bg-[#ff5722] px-[7px] py-[3px] text-[9px] font-bold leading-none text-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] ring-[2.5px] ring-card"
        aria-hidden
      >
        {label}
      </span>
    </div>
  );
};
