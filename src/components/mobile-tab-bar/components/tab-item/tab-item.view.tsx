import Link from "next/link";

import { cn } from "@/lib/utils";

import type { TabBarItemProps } from "@/components/mobile-tab-bar/types";

const formatBadgeCount = (count: number) => (count > 99 ? "99+" : count);

export const TabBarItem = ({ item, active, badgeCount }: TabBarItemProps) => {
  const showBadge =
    item.badgeKey === "unseen-messages" &&
    typeof badgeCount === "number" &&
    badgeCount > 0;

  const content = (
    <>
      <div className="relative flex items-center justify-center">
        <div
          className={cn(
            "rounded-full px-3 py-0.5 transition-colors duration-200",
            active && "bg-white shadow-sm shadow-black/10",
          )}
        >
          {active ? item.activeIcon ?? item.icon : item.icon}
        </div>

        {showBadge ? (
          <div
            className={cn(
              "absolute -top-1 -left-1 z-10",
              "flex h-[18px] min-w-[18px] items-center justify-center px-1",
              "rounded-full bg-red-500 text-[9px] font-bold leading-none text-white",
              "ring-2 ring-[#008c45] shadow-sm",
            )}
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {formatBadgeCount(badgeCount)}
          </div>
        ) : null}
      </div>

      <span
        className={cn(
          "mt-0.5 max-w-[4.5rem] truncate text-center text-[9px] leading-tight",
          active ? "font-bold text-white" : "font-medium text-white/75",
        )}
      >
        {item.label}
      </span>
    </>
  );

  const itemClassName =
    "flex h-full min-w-0 flex-1 touch-manipulation flex-col items-center justify-center gap-0.5 select-none transition-opacity active:opacity-80";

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
