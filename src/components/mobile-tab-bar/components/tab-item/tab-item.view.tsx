import Link from "next/link";

import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

import type { TabBarItemProps } from "@/components/mobile-tab-bar/types";

const formatBadgeCount = (count: number) => (count > 99 ? "99+" : count);

export const TabBarItem = ({ item, active, badgeCount, authStatus }: TabBarItemProps) => {
  const showBadge =
    item.badgeKey === "unseen-messages" &&
    typeof badgeCount === "number" &&
    badgeCount > 0;

  const isAuthLoading = Boolean(item.requiresAuth && authStatus === "loading");

  const content = (
    <>
      <div className="relative flex items-center justify-center">
        {active ? item.activeIcon ?? item.icon : item.icon}

        {showBadge ? (
          <div
            className={cn(
              "absolute -top-1.5 -left-1.5 z-10",
              "flex h-[17px] min-w-[17px] items-center justify-center px-1",
              "rounded-full bg-red-500 text-[9px] font-bold leading-none text-white",
              "ring-2 ring-white",
            )}
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {formatBadgeCount(badgeCount)}
          </div>
        ) : null}
      </div>

      <span
        className={cn(
          "max-w-19 truncate text-center text-[10px] leading-none transition-colors",
          active ? "font-bold text-primary" : "font-medium text-gray-500",
          isAuthLoading && "opacity-70",
        )}
      >
        {item.label}
      </span>
    </>
  );

  const itemClassName = cn(
    "flex min-w-0 flex-1 touch-manipulation select-none flex-col items-center justify-center gap-1 transition-[transform,background-color,opacity] duration-100",
    isAuthLoading
      ? "cursor-wait opacity-55 pointer-events-none"
      : "active:scale-95 active:bg-gray-100",
  );

  if (item.href) {
    const href =
      item.requiresAuth && authStatus === "unauthenticated"
        ? withReturnQuery("/auth/signin", item.href)
        : item.href;

    return (
      <Link
        href={href}
        className={itemClassName}
        aria-label={item.label}
        aria-busy={isAuthLoading || undefined}
        onClick={(event) => {
          if (isAuthLoading) {
            event.preventDefault();
          }
        }}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={itemClassName}
      style={{ WebkitTapHighlightColor: "transparent" }}
      aria-label={item.label}
      aria-busy={isAuthLoading || undefined}
      disabled={isAuthLoading}
    >
      {content}
    </button>
  );
};
