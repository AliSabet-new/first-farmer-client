"use client";

import { AlertCircle, CheckCheck, Clock } from "lucide-react";

import { cn } from "@/lib/utils";

import { formatMessageTime, getAttachment, resolveAttachmentUrl } from "@/features/chat/api/chat.utils";
import type { ChatMessage } from "@/features/chat/api/chat.types";

type MessageBubbleProps = {
  message: ChatMessage;
  isOwn: boolean;
  isRead: boolean;
  onOpenImage?: (message: ChatMessage) => void;
};

export const MessageBubble = ({ message, isOwn, isRead, onOpenImage }: MessageBubbleProps) => {
  if (message.kind === "SYSTEM") {
    return (
      <div className="flex justify-center py-1">
        <span className="max-w-[80%] rounded-full bg-muted px-3 py-1 text-center text-[11px] leading-5 text-muted-foreground">
          {message.body}
        </span>
      </div>
    );
  }

  const attachment = message.kind === "ATTACHMENT" ? getAttachment(message) : null;
  const imageUrl = attachment ? resolveAttachmentUrl(attachment.filePath) : null;

  return (
    <div className={cn("flex w-full px-1", isOwn ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "relative max-w-[78%] overflow-hidden rounded-2xl text-sm shadow-sm",
          isOwn
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md border border-border bg-card text-foreground",
          message.pending && "opacity-70",
        )}
      >
        {imageUrl ? (
          <button
            type="button"
            onClick={() => onOpenImage?.(message)}
            className="block w-full"
            aria-label="مشاهده تصویر"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={attachment?.fileName ?? "تصویر"}
              className="max-h-72 w-full min-w-44 cursor-zoom-in bg-muted object-cover"
              loading="lazy"
            />
          </button>
        ) : null}

        {message.body ? (
          <p className={cn("whitespace-pre-wrap break-words px-3 py-2 leading-6", imageUrl && "pt-2")}>
            {message.body}
          </p>
        ) : null}

        <div
          className={cn(
            "flex items-center gap-1 px-2 pb-1.5 text-[10px]",
            imageUrl && !message.body ? "absolute bottom-1 left-1 rounded-full bg-black/45 px-1.5 py-0.5 text-white" : "",
            isOwn ? "justify-start text-primary-foreground/70" : "justify-end text-muted-foreground/70",
            imageUrl && !message.body ? "justify-center text-white" : "",
          )}
        >
          <span>{formatMessageTime(message.createdAt)}</span>
          {isOwn ? <MessageStatus message={message} isRead={isRead} /> : null}
        </div>
      </div>
    </div>
  );
};

const MessageStatus = ({ message, isRead }: { message: ChatMessage; isRead: boolean }) => {
  if (message.failed) return <AlertCircle className="size-3 text-red-300" />;
  if (message.pending) return <Clock className="size-3" />;
  return <CheckCheck className={cn("size-3.5", isRead && "text-sky-300")} />;
};
