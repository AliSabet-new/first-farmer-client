"use client";

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useProfile } from "@/features/profile/api/use-profile.api";

import { useConversation } from "@/features/chat/api/use-conversation.api";
import { useMessages } from "@/features/chat/api/use-messages.api";
import {
  useMarkConversationRead,
  useSendMessage,
} from "@/features/chat/api/use-chat-actions.api";
import {
  conversationAvatarUrl,
  conversationInitials,
  conversationTitle,
  dayKey,
  formatDaySeparator,
  getAttachment,
  isImageAttachment,
  listingHrefForContext,
  resolveAttachmentUrl,
} from "@/features/chat/api/chat.utils";
import { ChatComposer } from "@/features/chat/components/chat-composer.view";
import { ChatImageViewer } from "@/features/chat/components/chat-image-viewer.view";
import { MessageBubble } from "@/features/chat/components/message-bubble.view";
import { useChatImageViewer } from "@/features/chat/hooks/use-chat-image-viewer";
import type { ChatMessage } from "@/features/chat/api/chat.types";

type ChatConversationPageViewProps = {
  publicId: string;
};

export const ChatConversationPageView = ({ publicId }: ChatConversationPageViewProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const currentUserId = profile?.id;

  const { data: detail, isLoading: isDetailLoading, isError: isDetailError } = useConversation(publicId);
  const {
    messages,
    isInitialLoading,
    canLoadOlder,
    fetchNextPage,
    isFetchingNextPage,
  } = useMessages(publicId);

  const { sendText, sendImage } = useSendMessage(publicId, currentUserId);
  const markRead = useMarkConversationRead(publicId);

  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(0);
  const prevScrollHeightRef = useRef(0);
  const loadingOlderRef = useRef(false);
  const initialScrollDoneRef = useRef(false);

  const imageMessages = useMemo(
    () => messages.filter((message) => isImageAttachment(message)),
    [messages],
  );
  const imageUrls = useMemo(
    () =>
      imageMessages
        .map((message) => resolveAttachmentUrl(getAttachment(message)?.filePath))
        .filter((url): url is string => Boolean(url)),
    [imageMessages],
  );
  const viewer = useChatImageViewer(imageUrls.length);

  const openImage = (message: ChatMessage) => {
    const index = imageMessages.findIndex((item) => item.id === message.id);
    if (index >= 0) viewer.open(index);
  };

  // Keep scroll pinned to bottom on new messages; preserve position when loading older.
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const count = messages.length;
    if (count === 0) return;

    if (!initialScrollDoneRef.current) {
      container.scrollTop = container.scrollHeight;
      initialScrollDoneRef.current = true;
      prevCountRef.current = count;
      return;
    }

    if (loadingOlderRef.current) {
      const delta = container.scrollHeight - prevScrollHeightRef.current;
      container.scrollTop += delta;
      loadingOlderRef.current = false;
      prevCountRef.current = count;
      return;
    }

    if (count > prevCountRef.current) {
      const nearBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight < 260;
      const lastIsOwn = messages[count - 1]?.senderUserId === currentUserId;
      if (nearBottom || lastIsOwn) {
        container.scrollTop = container.scrollHeight;
      }
    }
    prevCountRef.current = count;
  }, [messages, currentUserId]);

  // Mark the newest message as read whenever the thread has unread items.
  useEffect(() => {
    if (!detail || messages.length === 0) return;
    if (detail.unreadCount <= 0) return;

    const newest = messages[messages.length - 1];
    if (newest.id <= 0) return;
    if (detail.lastReadMessageId && newest.id <= detail.lastReadMessageId) return;

    markRead.mutate(newest.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail?.unreadCount, messages.length]);

  const handleLoadOlder = () => {
    const container = scrollRef.current;
    if (container) prevScrollHeightRef.current = container.scrollHeight;
    loadingOlderRef.current = true;
    void fetchNextPage();
  };

  const title = detail ? conversationTitle(detail) : "گفتگو";
  const avatarUrl = detail ? conversationAvatarUrl(detail) : null;
  const listingHref = detail ? listingHrefForContext(detail) : null;
  const subtitle =
    detail?.context?.title && detail.peer
      ? `درباره: ${detail.context.title}`
      : detail?.kind === "SUPPORT"
        ? "گفتگو با پشتیبانی"
        : detail?.peer
          ? "گفتگوی مستقیم"
          : "";

  return (
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-muted/20" dir="rtl">
      <header className="z-20 shrink-0 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="flex items-center gap-2 px-2 py-2">
          <button
            type="button"
            onClick={() => router.push("/chats")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <Avatar className="size-9 shrink-0 border border-border/60">
              {avatarUrl ? <AvatarImage src={avatarUrl} alt={title} /> : null}
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {detail ? conversationInitials(detail) : "گ"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              {isDetailLoading ? (
                <Skeleton className="h-4 w-24" />
              ) : (
                <p className="truncate text-sm font-semibold text-foreground">{title}</p>
              )}
              {subtitle ? (
                <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>
              ) : null}
            </div>
          </div>

          {listingHref ? (
            <Link
              href={listingHref}
              className="shrink-0 rounded-full border border-border px-3 py-1 text-[11px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              مشاهده آگهی
            </Link>
          ) : null}
        </div>
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3">
        {isDetailError ? (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
            گفتگو یافت نشد یا دسترسی ندارید.
          </div>
        ) : null}

        {isInitialLoading ? <MessagesSkeleton /> : null}

        {!isInitialLoading && !isDetailError ? (
          <>
            {canLoadOlder ? (
              <div className="flex justify-center pb-3">
                <button
                  type="button"
                  onClick={handleLoadOlder}
                  disabled={isFetchingNextPage}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[11px] text-muted-foreground transition hover:bg-muted"
                >
                  {isFetchingNextPage ? <Loader2 className="size-3 animate-spin" /> : null}
                  پیام‌های قبلی
                </button>
              </div>
            ) : null}

            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                <p className="text-sm font-medium text-foreground">شروع گفتگو</p>
                <p className="text-xs leading-6 text-muted-foreground">
                  اولین پیام خود را ارسال کنید.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {messages.map((message, index) => {
                  const prev = messages[index - 1];
                  const showDay = !prev || dayKey(prev.createdAt) !== dayKey(message.createdAt);
                  const isOwn = message.senderUserId === currentUserId;
                  return (
                    <Fragment key={message.clientMessageId ?? message.id}>
                      {showDay ? (
                        <div className="flex justify-center py-2">
                          <span className="rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground">
                            {formatDaySeparator(message.createdAt)}
                          </span>
                        </div>
                      ) : null}
                      <MessageBubble
                        message={message}
                        isOwn={isOwn}
                        isRead={false}
                        onOpenImage={openImage}
                      />
                    </Fragment>
                  );
                })}
              </div>
            )}
          </>
        ) : null}

        <div ref={bottomRef} />
      </div>

      {!isDetailError ? (
        <ChatComposer
          onSendText={(body) => sendText.mutate({ body })}
          onSendImage={(file, caption) => sendImage.mutate({ file, body: caption })}
        />
      ) : null}

      <ChatImageViewer
        images={imageUrls}
        index={viewer.index}
        onIndexChange={viewer.changeIndex}
        onClose={viewer.close}
      />
    </div>
  );
};

const MessagesSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: 8 }).map((_, index) => (
      <div key={index} className={cn("flex", index % 2 === 0 ? "justify-start" : "justify-end")}>
        <Skeleton className={cn("h-10 rounded-2xl", index % 3 === 0 ? "w-52" : "w-36")} />
      </div>
    ))}
  </div>
);
