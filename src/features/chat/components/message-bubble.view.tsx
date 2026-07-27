"use client";

import { useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import { AlertCircle, CheckCheck, Clock, Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import {
  formatMessageTime,
  getAttachment,
  resolveAttachmentUrl,
} from "@/features/chat/api/chat.utils";
import { renderRichText, stripRichText } from "@/features/chat/api/rich-text";
import type { ChatMessage } from "@/features/chat/api/chat.types";
import { MessageActionsMenu } from "@/features/chat/components/message-actions-menu.view";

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
  const formattedBody = useMemo(
    () => renderRichText(message.body),
    [message.body],
  );
  const plainText = useMemo(
    () => stripRichText(message.body ?? "").trim(),
    [message.body],
  );

  const [menu, setMenu] = useState<{ open: boolean; x: number; y: number }>({
    open: false,
    x: 0,
    y: 0,
  });
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (message.kind === "SYSTEM") {
    return (
      <div className="flex justify-center py-1">
        <span className="max-w-[80%] select-none rounded-full bg-muted px-3 py-1 text-center text-[11px] leading-5 text-muted-foreground">
          {formattedBody}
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
  const canCopy = Boolean(plainText);

  const openMenuAt = (clientX: number, clientY: number) => {
    if (!canCopy && !canDelete) return;
    setMenu({ open: true, x: clientX, y: clientY });
  };

  const clearLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const actions = useMemo(() => {
    const items: Array<{
      id: string;
      label: string;
      icon: React.ReactNode;
      destructive?: boolean;
      onSelect: () => void;
    }> = [];

    if (canCopy) {
      items.push({
        id: "copy",
        label: "کپی",
        icon: <Copy className="size-4" />,
        onSelect: async () => {
          try {
            await navigator.clipboard.writeText(plainText);
            toast.success("پیام کپی شد");
          } catch {
            toast.error("کپی انجام نشد");
          }
        },
      });
    }

    if (canDelete) {
      items.push({
        id: "delete",
        label: "حذف",
        icon: <Trash2 className="size-4" />,
        destructive: true,
        onSelect: () => onDelete?.(message),
      });
    }

    return items;
  }, [canCopy, canDelete, plainText, onDelete, message]);

  return (
    <>
      <div
        className={cn(
          "group flex w-full items-center gap-1.5 px-1",
          isOwn ? "justify-end" : "justify-start",
        )}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={(event) => openMenuAt(event.clientX, event.clientY)}
          onContextMenu={(event) => {
            event.preventDefault();
            openMenuAt(event.clientX, event.clientY);
          }}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            if (!touch) return;
            clearLongPress();
            longPressTimer.current = setTimeout(() => {
              openMenuAt(touch.clientX, touch.clientY);
            }, 420);
          }}
          onTouchEnd={clearLongPress}
          onTouchMove={clearLongPress}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            const rect = event.currentTarget.getBoundingClientRect();
            openMenuAt(rect.left + rect.width / 2, rect.bottom);
          }}
          className={cn(
            "relative max-w-[78%] cursor-pointer select-none overflow-hidden rounded-2xl text-sm shadow-sm outline-none transition active:scale-[0.99]",
            isOwn
              ? "rounded-br-md bg-primary text-primary-foreground"
              : "rounded-bl-md border border-border bg-card text-foreground",
            message.pending && "opacity-70",
          )}
        >
          {imageUrl ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onOpenImage?.(message);
              }}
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
            <div
              className={cn(
                "whitespace-pre-wrap break-words px-3 py-2 leading-6",
                imageUrl && "border-t border-black/5 pt-2.5",
                isOwn && imageUrl && "border-white/15",
              )}
            >
              {formattedBody}
            </div>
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

      <MessageActionsMenu
        open={menu.open}
        x={menu.x}
        y={menu.y}
        onClose={() => setMenu((prev) => ({ ...prev, open: false }))}
        actions={actions}
      />
    </>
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
