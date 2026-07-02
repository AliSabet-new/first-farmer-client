import { BottomNavNotchBorder } from "@/components/icons/bottom-nav-notch-border";
import { BottomNavNotchClip } from "@/components/icons/bottom-nav-notch-clip";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

import type { NotchShellProps } from "@/components/common/mobile-tab-bar/types";

export const NotchShell = ({
  dark = false,
  maxWidth = "max-w-md",
  children,
}: NotchShellProps) => {
  return (
    <>
      <BottomNavNotchClip />

      <nav
        className={cn(
          "fixed inset-x-0 bottom-0 w-full",
        )}
        style={{ zIndex: Z_INDEX.mobileTabBar }}
      >
        <div className={cn("relative mx-auto h-16 w-full", maxWidth)}>
          <div
            className={cn(
              "u-notch absolute inset-0",
              dark ? "bg-muted-foreground/80" : "bg-primary",
            )}
          />

          <BottomNavNotchBorder
            stroke={dark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.12)"}
          />

          <div className="relative z-30 flex h-full items-center px-3">
            {children}
          </div>
        </div>
      </nav>
    </>
  );
};
