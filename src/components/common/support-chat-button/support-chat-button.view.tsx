import Link from "next/link";
import { MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { SupportChatButtonProps } from "@/components/common/support-chat-button/types";

export const SupportChatButton = ({
  variant = "drawer",
  onBeforeOpen,
  className,
}: SupportChatButtonProps) => {
  const handleClick = () => {
    onBeforeOpen?.();
  };

  if (variant === "floating") {
    return (
      <Button
        asChild
        size="icon"
        className={cn("size-12 rounded-full shadow-lg", className)}
      >
        <Link href="/support/chat" onClick={handleClick} aria-label="پشتیبانی">
          <MessageCircle className="size-5" />
        </Link>
      </Button>
    );
  }

  return (
    <Button
      asChild
      className={cn(
        "w-full py-6 text-base font-semibold",
        className,
      )}
    >
      <Link href="/support/chat" onClick={handleClick}>
        <MessageCircle className="size-5" />
        گفتگو با پشتیبانی
      </Link>
    </Button>
  );
};
