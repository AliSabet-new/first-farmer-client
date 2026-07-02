import Image from "next/image";

import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

import type { FabButtonProps } from "@/components/common/mobile-tab-bar/types";

export const FabButton = ({
  label,
  iconSrc,
  ariaLabel,
  maxWidth = "max-w-md",
  onClick,
}: FabButtonProps) => {
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 w-full",
      )}
      style={{ zIndex: Z_INDEX.mobileTabBarFab }}
    >
      <div className={cn("relative mx-auto h-16 w-full", maxWidth)}>
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel}
          className={cn(
            "pointer-events-auto absolute bottom-8 left-1/2 flex size-12 -translate-x-1/2 items-center justify-center",
            "overflow-hidden rounded-full bg-primary shadow-lg",
            "transition-transform duration-300 hover:scale-105 active:scale-95",
            "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2",
          )}
        >
          <Image
            src={iconSrc}
            alt=""
            width={36}
            height={36}
            className="object-cover"
            aria-hidden
          />
        </button>

        <span
          className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-white"
          dir="rtl"
        >
          {label}
        </span>
      </div>
    </div>
  );
};
