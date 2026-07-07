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

  return (
    <Button
      asChild
      variant="outline"
      size="icon"
      className={cn("relative size-10 shrink-0 rounded-full", className)}
    >
      <Link href="/notifications" aria-label="اعلان‌ها">
        <Bell className="size-5" />
        {showBadge && (
          <span className="absolute -top-1 -left-1 flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Link>
    </Button>
  );
};
