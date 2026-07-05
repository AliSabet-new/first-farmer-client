import Image from "next/image";

import {
  BOTTOM_NAV_CENTER_FAB_BOTTOM_CLASS,
  BOTTOM_NAV_CENTER_FAB_SIZE_CLASS,
  BOTTOM_NAV_FAB_SHADOW,
  BOTTOM_NAV_HEIGHT_CLASS,
} from "@/components/mobile-tab-bar/constants";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

import type { FabButtonProps } from "@/components/mobile-tab-bar/types";

export const FabButton = ({
  iconSrc,
  ariaLabel,
  maxWidth = "max-w-md",
  onClick,
}: FabButtonProps) => {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 w-full pb-[env(safe-area-inset-bottom,0px)]"
      style={{ zIndex: Z_INDEX.mobileTabBarFab }}
    >
      <div className={cn("relative mx-auto w-full", BOTTOM_NAV_HEIGHT_CLASS, maxWidth)}>
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel}
          className={cn(
            "pointer-events-auto absolute left-1/2 flex -translate-x-1/2 items-center justify-center",
            BOTTOM_NAV_CENTER_FAB_BOTTOM_CLASS,
            BOTTOM_NAV_CENTER_FAB_SIZE_CLASS,
            "overflow-hidden rounded-full bg-primary ring-2 ring-white/25",
            BOTTOM_NAV_FAB_SHADOW,
            "transition-transform duration-150 active:scale-95",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50",
          )}
        >
          <Image
            src={iconSrc}
            alt=""
            width={28}
            height={28}
            className="object-cover"
            aria-hidden
          />
        </button>
      </div>
    </div>
  );
};
