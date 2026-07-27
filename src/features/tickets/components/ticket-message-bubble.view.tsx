"use client";

import { useMemo } from "react";

import { cn } from "@/lib/utils";
import { formatMessageTime } from "@/features/chat/api/chat.utils";
import { renderRichText } from "@/features/chat/api/rich-text";

type Props = {
  body: string;
  createdAt: string;
  isOwn: boolean;
  variant?: "default" | "internal";
  senderLabel?: string;
};

export const TicketMessageBubble = ({
  body,
  createdAt,
  isOwn,
  variant = "default",
  senderLabel,
}: Props) => {
  const formattedBody = useMemo(() => renderRichText(body), [body]);

  if (variant === "internal") {
    return (
      <div className="flex justify-center py-1">
        <div className="max-w-[90%] rounded-xl border border-dashed border-amber-500/40 bg-amber-500/10 px-3 py-2 text-center">
          <p className="text-[10px] font-medium text-amber-800">
            یادداشت داخلی
          </p>
          <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-6 text-foreground">
            {formattedBody}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground">
            {formatMessageTime(createdAt)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full px-1",
        isOwn ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "max-w-[82%] overflow-hidden rounded-2xl text-sm shadow-sm",
          isOwn
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md border border-border bg-card text-foreground",
        )}
      >
        {!isOwn && senderLabel ? (
          <p className="px-3 pt-2 text-[10px] font-medium text-muted-foreground">
            {senderLabel}
          </p>
        ) : null}
        <p className="whitespace-pre-wrap break-words px-3 py-2 leading-6">
          {formattedBody}
        </p>
        <div
          className={cn(
            "flex justify-end px-2 pb-1.5 text-[10px]",
            isOwn ? "text-primary-foreground/70" : "text-muted-foreground/70",
          )}
        >
          <span>{formatMessageTime(createdAt)}</span>
        </div>
      </div>
    </div>
  );
};
