"use client";

import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";

import { Link } from "@/components/link";
import { Button } from "@/components/ui/button";
import { getUnseenMessages } from "@/features/chat/api/unseen-messages";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { getAuthToken } from "@/lib/auth-token";
import { cn } from "@/lib/utils";

import type { NotificationBellProps } from "@/components/notification-bell/types";

export const NotificationBell = ({ className }: NotificationBellProps) => {
  const hasMounted = useHasMounted();
  const token = hasMounted ? getAuthToken() : undefined;
  const { data: unseenCount = 0 } = useQuery({
    queryKey: ["chatrooms", "unseen", token],
    queryFn: () => getUnseenMessages(token as string),
    enabled: Boolean(token),
  });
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
