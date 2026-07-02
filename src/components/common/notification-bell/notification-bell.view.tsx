"use client";

import Link from "next/link";
import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useUnseenMessages } from "@/hooks/use-unseen-messages";
import { cn } from "@/lib/utils";

import type { NotificationBellProps } from "@/components/common/notification-bell/types";

export const NotificationBell = ({ className }: NotificationBellProps) => {
  const { data: unseenCount = 0 } = useUnseenMessages();
  const showBadge = unseenCount > 0;

  return (
    <Button
      asChild
      variant="outline"
      size="icon"
      className={cn("relative size-10 shrink-0 rounded-full", className)}
    >
      <Link href="/chats" aria-label="اعلان‌ها">
        <Bell className="size-5" />
        {showBadge && (
          <span className="absolute -top-1 -left-1 flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
            {unseenCount > 99 ? "99+" : unseenCount}
          </span>
        )}
      </Link>
    </Button>
  );
};
