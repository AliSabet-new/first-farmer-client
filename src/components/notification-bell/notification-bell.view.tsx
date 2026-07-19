"use client";

import { Bell } from "lucide-react";

import { Link } from "@/components/link";
import { Button } from "@/components/ui/button";
import { useUnreadNotificationsCount } from "@/features/notifications/api/use-notifications.api";
import { cn } from "@/lib/utils";

import type { NotificationBellProps } from "@/components/notification-bell/types";

export const NotificationBell = ({ className }: NotificationBellProps) => {
  const { data: unreadCount = 0 } = useUnreadNotificationsCount();
  const showBadge = unreadCount > 0;
  const badgeLabel = unreadCount > 99 ? "۹۹+" : unreadCount.toLocaleString("fa-IR");

  return (
    <Button
      asChild
      variant="outline"
      size="icon"
      className={cn("relative size-10 shrink-0 overflow-visible rounded-full", className)}
    >
      <Link
        href="/notifications"
        aria-label={showBadge ? `اعلان‌ها، ${badgeLabel} خوانده‌نشده` : "اعلان‌ها"}
        className="relative overflow-visible"
      >
        <Bell className="size-5" />
        {showBadge ? (
          <span className="absolute -top-1 -inset-s-1 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-none text-white tabular-nums shadow-sm">
            {badgeLabel}
          </span>
        ) : null}
      </Link>
    </Button>
  );
};
