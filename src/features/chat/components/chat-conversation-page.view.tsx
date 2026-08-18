"use client";

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, ChevronRight, Loader2, Lock, MoreVertical, Trash2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { isAdminRole } from "@/features/profile/profile.utils";

import { useConversation } from "@/features/chat/api/use-conversation.api";
import { useMessages } from "@/features/chat/api/use-messages.api";
import {
  useDeleteMessage,
  useMarkConversationRead,
  useSendMessage,
} from "@/features/chat/api/use-chat-actions.api";
import {
  dayKey,
  formatDaySeparator,
  getAttachment,
  getConversationParty,
  isImageAttachment,
  listingHrefForContext,
  resolveAttachmentUrl,
} from "@/features/chat/api/chat.utils";
import { ChatComposer } from "@/features/chat/components/chat-composer.view";
import { ChatImageViewer } from "@/features/chat/components/chat-image-viewer.view";
import { MessageBubble } from "@/features/chat/components/message-bubble.view";
import { TypingBubble } from "@/features/chat/components/typing-bubble.view";
import { DeleteConversationDialog } from "@/features/chat/components/delete-conversation-dialog.view";
import { useChatImageViewer } from "@/features/chat/hooks/use-chat-image-viewer";
import { useChatSocket } from "@/features/chat/hooks/chat-realtime-provider";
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
  const deleteMessage = useDeleteMessage(publicId);
  const markRead = useMarkConversationRead(publicId);
  const { emitTyping, typingByConversation, setActiveConversation } = useChatSocket();
  const isPeerTyping = (typingByConversation[publicId] ?? []).some((id) => id !== currentUserId);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(0);
  const prevScrollHeightRef = useRef(0);
  const loadingOlderRef = useRef(false);
  const initialScrollDoneRef = useRef(false);
  const lastMarkedIdRef = useRef(0);
  const messagesRef = useRef(messages);

  useLayoutEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const imageMessages = useMemo(
    () => messages.filter((message) => isImageAttachment(message)),
    [messages],
  );
  const imageUrls = useMemo(
    () =>
      imageMessages
        .map((message) => {
          const url = resolveAttachmentUrl(getAttachment(message)?.filePath);
          if (!url) return null;
          return { src: url, caption: message.body };
        })
        .filter((item): item is { src: string; caption: string | null } => Boolean(item)),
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

  // Tell the server this room is open so live messages are not counted as unread.
  useEffect(() => {
    setActiveConversation(publicId);
    return () => {
      const newest = [...messagesRef.current].reverse().find((message) => message.id > 0);
      if (newest) markRead.mutate(newest.id);
      setActiveConversation(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicId]);

  useEffect(() => {
    if (detail?.lastReadMessageId) {
      lastMarkedIdRef.current = Math.max(lastMarkedIdRef.current, detail.lastReadMessageId);
    }
  }, [detail?.lastReadMessageId]);

  // Mark the newest persisted message as read while this room is open.
  useEffect(() => {
    const newest = [...messages].reverse().find((message) => message.id > 0);
    if (!newest) return;
    if (newest.senderUserId === currentUserId) {
      lastMarkedIdRef.current = Math.max(lastMarkedIdRef.current, newest.id);
      return;
    }
    if (newest.id <= lastMarkedIdRef.current) return;
    lastMarkedIdRef.current = newest.id;
    markRead.mutate(newest.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, currentUserId, publicId]);

  // Reveal the typing bubble if the user is already near the bottom.
  useEffect(() => {
    if (!isPeerTyping) return;
    const container = scrollRef.current;
    if (!container) return;
    const nearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 260;
    if (nearBottom) container.scrollTop = container.scrollHeight;
  }, [isPeerTyping]);

  const handleLoadOlder = () => {
    const container = scrollRef.current;
    if (container) prevScrollHeightRef.current = container.scrollHeight;
    loadingOlderRef.current = true;
    void fetchNextPage();
  };

  const isBroadcast = detail?.kind === "BROADCAST";
  const isAdmin = isAdminRole(profile?.role);
  const canPost = !isBroadcast || isAdmin;
  const canDeleteMessage = isBroadcast && isAdmin;

  const party = detail ? getConversationParty(detail) : null;
  const title = party?.name ?? "گفتگو";
  const avatarUrl = party?.avatarUrl ?? null;
  const listingHref = detail ? listingHrefForContext(detail) : null;
  const baseSubtitle = isBroadcast
    ? "کانال رسمی اول کشاورز"
    : detail?.context?.title
      ? `درباره: ${detail.context.title}`
      : detail?.kind === "SUPPORT"
        ? "گفتگو با پشتیبانی"
        : detail?.peer
          ? "گفتگوی مستقیم"
          : "";
  const subtitle = isPeerTyping ? "در حال نوشتن..." : baseSubtitle;

  return (
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-background" dir="rtl">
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
                {party?.initials ?? "گ"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              {isDetailLoading ? (
                <Skeleton className="h-4 w-24" />
              ) : (
                <p className="flex items-center gap-1 truncate text-sm font-semibold text-foreground">
                  <span className="truncate">{title}</span>
                  {isBroadcast ? (
                    <BadgeCheck className="size-4 shrink-0 fill-primary text-background" />
                  ) : null}
                </p>
              )}
              {subtitle ? (
                <p
                  className={cn(
                    "truncate text-[11px]",
                    isPeerTyping ? "font-medium text-primary" : "text-muted-foreground",
                  )}
                >
                  {subtitle}
                </p>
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

          {isBroadcast ? null : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="گزینه‌ها"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <MoreVertical className="size-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-36">
                <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDeleteOpen(true)}>
                  <Trash2 className="size-4" />
                  حذف گفتگو
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </header>

      <DeleteConversationDialog
        publicId={publicId}
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        onDeleted={() => router.push("/chats")}
      />

      <div
        ref={scrollRef}
        className="scrollbar-none min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[url('/chat/chat-bg.webp')] bg-repeat bg-[length:320px_auto] bg-center px-2 py-3"
      >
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
                  className="flex items-center gap-1.5 rounded-full border border-border/60 bg-background/85 px-3 py-1 text-[11px] text-muted-foreground shadow-sm backdrop-blur-sm transition hover:bg-background"
                >
                  {isFetchingNextPage ? <Loader2 className="size-3 animate-spin" /> : null}
                  پیام‌های قبلی
                </button>
              </div>
            ) : null}

            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                <div className="rounded-2xl bg-background/80 px-5 py-4 shadow-sm backdrop-blur-sm">
                  <p className="text-sm font-medium text-foreground">شروع گفتگو</p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    اولین پیام خود را ارسال کنید.
                  </p>
                </div>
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
                          <span className="rounded-full bg-background/85 px-3 py-1 text-[11px] text-muted-foreground shadow-sm backdrop-blur-sm">
                            {formatDaySeparator(message.createdAt)}
                          </span>
                        </div>
                      ) : null}
                      <MessageBubble
                        message={message}
                        isOwn={isOwn}
                        isRead={false}
                        onOpenImage={openImage}
                        onDelete={canDeleteMessage ? (target) => deleteMessage.mutate(target.id) : undefined}
                      />
                    </Fragment>
                  );
                })}
              </div>
            )}

            {isPeerTyping ? (
              <div className="pt-1.5">
                <TypingBubble
                  avatarUrl={avatarUrl}
                  initials={party?.initials ?? "گ"}
                />
              </div>
            ) : null}
          </>
        ) : null}

        <div ref={bottomRef} />
      </div>

      {!isDetailError && canPost ? (
        <ChatComposer
          onSendText={(body) => sendText.mutate({ body })}
          onSendImage={(file, caption) => sendImage.mutate({ file, body: caption })}
          onTyping={(isTyping) => emitTyping(publicId, isTyping)}
        />
      ) : null}

      {!isDetailError && !canPost ? (
        <div className="shrink-0 border-t border-border/60 bg-background/95 px-4 py-3.5 backdrop-blur-md">
          <p className="flex items-center justify-center gap-1.5 text-center text-[12px] text-muted-foreground">
            <Lock className="size-3.5" />
            فقط مدیران می‌توانند در این کانال پیام ارسال کنند.
          </p>
        </div>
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
