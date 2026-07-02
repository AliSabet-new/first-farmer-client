import Link from "next/link";

import { cn } from "@/lib/utils";

import type { TabBarItemProps } from "@/components/common/mobile-tab-bar/types";

const formatBadgeCount = (count: number) => (count > 99 ? "99+" : count);

export const TabBarItem = ({ item, active, badgeCount }: TabBarItemProps) => {
  const showBadge =
    item.badgeKey === "unseen-messages" &&
    typeof badgeCount === "number" &&
    badgeCount > 0;

  const content = (
    <>
      <div className="relative">
        <div
          className={cn(
            "rounded-full px-[18px] py-1 transition-all duration-200",
            active ? "bg-white text-emerald-600" : "text-gray-400",
          )}
        >
          {active ? item.activeIcon ?? item.icon : item.icon}
        </div>

        {showBadge && (
          <div
            className={cn(
              "absolute -top-1.5 -left-1.5 z-10",
              "flex h-5 min-w-5 items-center justify-center px-1.5",
              "rounded-full bg-gradient-to-br from-red-500 to-red-600 text-[10px] font-bold leading-none text-white",
              "ring-2 ring-[#008f39] shadow-[0_2px_6px_rgba(220,38,38,0.5)]",
              "animate-in fade-in zoom-in duration-300",
            )}
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {formatBadgeCount(badgeCount)}
          </div>
        )}
      </div>

      <span
        className={cn(
          "mt-0.5 text-[10px] font-medium text-white",
          active && "font-extrabold",
        )}
      >
        {item.label}
      </span>
    </>
  );

  const itemClassName =
    "flex h-full min-w-0 flex-1 touch-manipulation flex-col items-center justify-center select-none";

  if (item.href) {
    return (
      <Link href={item.href} className={itemClassName}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={itemClassName}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      {content}
    </button>
  );
};
