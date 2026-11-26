"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";

import { useRoutePrefetch } from "@/hooks/use-route-prefetch";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

import type { TabBarItemProps } from "@/components/mobile-tab-bar/types";

const formatBadgeCount = (count: number) => (count > 99 ? "99+" : count);

const TabPendingHighlight = () => {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-hidden
      className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary/70"
    />
  );
};

export const TabBarItem = ({
  item,
  active,
  badgeCount,
  authStatus,
  dark = false,
}: TabBarItemProps) => {
  const prefetch = useRoutePrefetch(true);
  const showBadge =
    item.badgeKey === "unseen-messages" &&
    typeof badgeCount === "number" &&
    badgeCount > 0;

  const content = (withPending: boolean) => (
    <>
      <div
        className={cn(
          "relative flex items-center justify-center",
          dark && !active && "opacity-80 brightness-125",
        )}
      >
        {active ? (item.activeIcon ?? item.icon) : item.icon}

        {showBadge ? (
          <div
            className={cn(
              "absolute -top-1.5 -left-1.5 z-10",
              "flex h-[17px] min-w-[17px] items-center justify-center px-1",
              "rounded-full bg-red-500 text-[9px] font-bold leading-none text-white",
              dark ? "ring-2 ring-[#0d130f]" : "ring-2 ring-white",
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
          active
            ? "font-bold text-primary"
            : dark
              ? "font-medium text-gray-400"
              : "font-medium text-gray-500",
        )}
      >
        {item.label}
      </span>
      {withPending ? <TabPendingHighlight /> : null}
    </>
  );

  const itemClassName = cn(
    "relative flex min-w-0 flex-1 touch-manipulation select-none flex-col items-center justify-center gap-1 transition-[transform,background-color,opacity] duration-100 active:scale-95",
    dark ? "active:bg-white/5" : "active:bg-gray-100",
  );

  if (item.href) {
    const href =
      item.requiresAuth && authStatus === "unauthenticated"
        ? withReturnQuery("/auth/signin", item.href)
        : item.href;

    return (
      <Link
        href={href}
        prefetch={prefetch}
        className={itemClassName}
        aria-label={item.label}
      >
        {content(true)}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={itemClassName}
      style={{ WebkitTapHighlightColor: "transparent" }}
      aria-label={item.label}
    >
      {content(false)}
    </button>
  );
};
