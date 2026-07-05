import { BottomNavNotchBorder } from "@/components/icons/bottom-nav-notch-border";
import { BottomNavNotchClip } from "@/components/icons/bottom-nav-notch-clip";
import {
  BOTTOM_NAV_HEIGHT_CLASS,
  BOTTOM_NAV_NOTCH_STROKE,
  BOTTOM_NAV_NOTCH_STROKE_DARK,
  BOTTOM_NAV_SURFACE_CLASS,
  BOTTOM_NAV_SURFACE_DARK_CLASS,
} from "@/components/mobile-tab-bar/constants";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

import type { NotchShellProps } from "@/components/mobile-tab-bar/types";

export const NotchShell = ({
  dark = false,
  maxWidth = "max-w-md",
  children,
}: NotchShellProps) => {
  return (
    <>
      <BottomNavNotchClip />

      <nav
        className="fixed inset-x-0 bottom-0 w-full pb-[env(safe-area-inset-bottom,0px)]"
        style={{ zIndex: Z_INDEX.mobileTabBar }}
      >
        <div className={cn("relative mx-auto w-full", BOTTOM_NAV_HEIGHT_CLASS, maxWidth)}>
          <div
            className={cn(
              "u-notch absolute inset-0",
              dark ? BOTTOM_NAV_SURFACE_DARK_CLASS : BOTTOM_NAV_SURFACE_CLASS,
            )}
          />

          <BottomNavNotchBorder
            stroke={dark ? BOTTOM_NAV_NOTCH_STROKE_DARK : BOTTOM_NAV_NOTCH_STROKE}
          />

          <div className="relative z-30 flex h-full items-center px-1.5 sm:px-2">
            {children}
          </div>
        </div>
      </nav>
    </>
  );
};
