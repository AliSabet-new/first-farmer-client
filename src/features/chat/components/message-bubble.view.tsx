"use client";

import { useMemo } from "react";
import { Image } from "@/components/app-image";
import { AlertCircle, CheckCheck, Clock, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";

import {
  formatMessageTime,
  getAttachment,
  resolveAttachmentUrl,
} from "@/features/chat/api/chat.utils";
import { renderRichText } from "@/features/chat/api/rich-text";
import type { ChatMessage } from "@/features/chat/api/chat.types";

type MessageBubbleProps = {
  message: ChatMessage;
  isOwn: boolean;
  isRead: boolean;
  onOpenImage?: (message: ChatMessage) => void;
  onDelete?: (message: ChatMessage) => void;
};

export const MessageBubble = ({
  message,
  isOwn,
  isRead,
  onOpenImage,
  onDelete,
}: MessageBubbleProps) => {
  // Parse formatting once per message body (not on every re-render/scroll).
  const formattedBody = useMemo(
    () => renderRichText(message.body),
    [message.body],
  );

  if (message.kind === "SYSTEM") {
    return (
      <div className="flex justify-center py-1">
        <span className="max-w-[80%] rounded-full bg-muted px-3 py-1 text-center text-[11px] leading-5 text-muted-foreground">
          {message.body}
        </span>
      </div>
    );
  }

  const attachment =
    message.kind === "ATTACHMENT" ? getAttachment(message) : null;
  const imageUrl = attachment
    ? resolveAttachmentUrl(attachment.filePath)
    : null;
  const canDelete =
    Boolean(onDelete) && !message.pending && !message.failed && message.id > 0;

  return (
    <div
      className={cn(
        "group flex w-full items-center gap-1.5 px-1",
        isOwn ? "justify-end" : "justify-start",
      )}
    >
      {canDelete ? (
        <button
          type="button"
          onClick={() => onDelete?.(message)}
          aria-label="حذف پیام"
          className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground/60 transition hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-3.5" />
        </button>
      ) : null}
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
            <Image
              src={imageUrl}
              alt={attachment?.fileName ?? "تصویر"}
              width={400}
              height={288}
              unoptimized
              className="max-h-72 w-full min-w-44 cursor-zoom-in bg-muted object-cover"
            />
          </button>
        ) : null}

        {message.body ? (
          <p
            className={cn(
              "whitespace-pre-wrap break-words px-3 py-2 leading-6",
              // Keep caption formatting readable under image attachments.
              imageUrl && "border-t border-black/5 pt-2.5",
              isOwn && imageUrl && "border-white/15",
            )}
          >
            {formattedBody}
          </p>
        ) : null}

        <div
          className={cn(
            "flex items-center gap-1 px-2 pb-1.5 text-[10px]",
            imageUrl && !message.body
              ? "absolute bottom-1 left-1 rounded-full bg-black/45 px-1.5 py-0.5 text-white"
              : "",
            isOwn
              ? "justify-start text-primary-foreground/70"
              : "justify-end text-muted-foreground/70",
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

const MessageStatus = ({
  message,
  isRead,
}: {
  message: ChatMessage;
  isRead: boolean;
}) => {
  if (message.failed) return <AlertCircle className="size-3 text-red-300" />;
  if (message.pending) return <Clock className="size-3" />;
  return <CheckCheck className={cn("size-3.5", isRead && "text-sky-300")} />;
};
