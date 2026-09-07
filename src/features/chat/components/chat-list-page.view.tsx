"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, ChevronRight, MessagesSquare, MoreVertical, Trash2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Shimmer } from "@/components/ui/shimmer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";

import { useConversations } from "@/features/chat/api/use-conversations.api";
import { DeleteConversationDialog } from "@/features/chat/components/delete-conversation-dialog.view";
import {
  conversationAvatarUrl,
  conversationInitials,
  conversationTitle,
  formatInboxTime,
  messagePreview,
} from "@/features/chat/api/chat.utils";
import { stripRichText } from "@/features/chat/api/rich-text";
import { useConversationTyping } from "@/features/chat/hooks/chat-realtime-provider";
import type { InboxConversation } from "@/features/chat/api/chat.types";
import { getUnseenMessages } from "@/features/chat/api/unseen-messages";
import { useQuery } from "@tanstack/react-query";
import { PriceInquiriesPanel } from "@/features/marketplace/price-inquiries-panel.view";
import { usePriceInquiryUnreadCount } from "@/features/marketplace/api/use-marketplace.api";

type MainTab = "chats" | "inquiries";

export const ChatListPageShimmer = () => (
  <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <Shimmer className="size-9 shrink-0" rounded="full" />
        <div className="flex flex-1 justify-center">
          <Shimmer className="h-4 w-16" rounded="md" />
        </div>
        <span className="size-9 shrink-0" />
      </div>
      <div className="grid grid-cols-2 gap-1 px-3 pb-2.5">
        <Shimmer className="h-10 w-full" rounded="xl" />
        <Shimmer className="h-10 w-full" rounded="xl" delayMs={60} />
      </div>
    </header>
    <main className="min-w-0 px-3 py-3">
      <ChatListSkeleton />
    </main>
  </div>
);

export const ChatListPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const goBack = useNavigateBack("/");
  const initialTab = searchParams.get("tab") === "inquiries" ? "inquiries" : "chats";
  const [tab, setTab] = useState<MainTab>(initialTab);

  useEffect(() => {
    setTab(searchParams.get("tab") === "inquiries" ? "inquiries" : "chats");
  }, [searchParams]);

  const { items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage } =
    useConversations();

  const chatUnreadQuery = useQuery({
    queryKey: ["chatrooms", "unseen"],
    queryFn: () => getUnseenMessages(),
    staleTime: 15_000,
  });
  const inquiryUnread = usePriceInquiryUnreadCount();

  const chatUnread = chatUnreadQuery.data ?? 0;
  const inquiryUnreadTotal = inquiryUnread.data?.buyerUnread ?? 0;

  const selectTab = (next: MainTab) => {
    setTab(next);
    const href = next === "inquiries" ? "/chats?tab=inquiries" : "/chats";
    router.replace(href, { scroll: false });
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 text-center text-sm font-semibold text-foreground">
            پیام‌ها
          </h1>
          <span className="size-9 shrink-0" />
        </div>

        <div className="grid grid-cols-2 gap-1 px-3 pb-2.5">
          <MainTabButton
            active={tab === "chats"}
            label="گفتگوها"
            badge={chatUnread}
            onClick={() => selectTab("chats")}
          />
          <MainTabButton
            active={tab === "inquiries"}
            label="استعلام‌ها"
            badge={inquiryUnreadTotal}
            onClick={() => selectTab("inquiries")}
          />
        </div>
      </header>

      <main className="min-w-0 px-3 py-3">
        {tab === "inquiries" ? (
          <PriceInquiriesPanel />
        ) : (
          <>
            {isInitialLoading ? <ChatListSkeleton /> : null}

            {isEmpty ? (
              <section className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <MessagesSquare className="size-7" strokeWidth={1.5} />
                </span>
                <h2 className="text-base font-bold text-foreground">هنوز گفتگویی ندارید</h2>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-muted-foreground">
                  با فروشندگان محصولات و آگهی‌ها گفتگو کنید تا پیام‌ها اینجا نمایش داده شوند.
                </p>
                <Button asChild className="mt-6 rounded-2xl">
                  <Link href="/">مشاهده آگهی‌ها</Link>
                </Button>
              </section>
            ) : null}

            {!isInitialLoading && !isEmpty ? (
              <div className="space-y-2">
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  {items.map((item, index) => (
                    <ConversationRow
                      key={item.publicId}
                      conversation={item}
                      last={index === items.length - 1}
                    />
                  ))}
                </div>

                {canLoadMore ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full rounded-2xl"
                    disabled={isFetchingNextPage}
                    onClick={() => void fetchNextPage()}
                  >
                    {isFetchingNextPage ? "در حال بارگذاری..." : "نمایش بیشتر"}
                  </Button>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
};

const MainTabButton = ({
  active,
  label,
  badge,
  onClick,
}: {
  active: boolean;
  label: string;
  badge: number;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "relative rounded-2xl py-2.5 text-[13px] font-semibold transition",
      active
        ? "bg-primary text-primary-foreground shadow-sm"
        : "bg-muted/80 text-muted-foreground hover:text-foreground",
    )}
  >
    {label}
    {badge > 0 ? (
      <span
        className={cn(
          "absolute left-2 top-1/2 flex min-w-5 -translate-y-1/2 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
          active ? "bg-background text-primary" : "bg-primary text-primary-foreground",
        )}
      >
        {badge > 99 ? "۹۹+" : badge.toLocaleString("fa-IR")}
      </span>
    ) : null}
  </button>
);

const ConversationRow = ({
  conversation,
  last,
}: {
  conversation: InboxConversation;
  last: boolean;
}) => {
  const title = conversationTitle(conversation);
  const avatarUrl = conversationAvatarUrl(conversation);
  const preview = stripRichText(messagePreview(null, conversation.lastMessagePreview));
  const hasUnread = conversation.unreadCount > 0;
  const isTyping = useConversationTyping(conversation.publicId).length > 0;
  const isBroadcast = conversation.kind === "BROADCAST";
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className={cn("relative", !last && "border-b border-border/60")}>
      <Link
        href={`/chats/${conversation.publicId}`}
        className={cn(
          "flex w-full min-w-0 items-center gap-3 py-3 pr-3.5 text-right transition hover:bg-muted/40 active:bg-muted/60",
          isBroadcast ? "pl-3.5" : "pl-11",
        )}
      >
        <Avatar className="size-12 shrink-0 border border-border/60">
          {avatarUrl ? <AvatarImage src={avatarUrl} alt={title} /> : null}
          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
            {conversationInitials(conversation)}
          </AvatarFallback>
        </Avatar>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "flex min-w-0 flex-1 items-center gap-1 truncate text-sm",
                hasUnread ? "font-bold text-foreground" : "font-semibold text-foreground",
              )}
            >
              <span className="truncate">{title}</span>
              {isBroadcast ? (
                <BadgeCheck className="size-4 shrink-0 fill-primary text-background" />
              ) : null}
            </span>
            <span className="shrink-0 text-[11px] text-muted-foreground/70">
              {formatInboxTime(conversation.lastMessageAt)}
            </span>
          </span>

          <span className="mt-1 flex items-center gap-2">
            {isTyping ? (
              <span className="min-w-0 flex-1 truncate text-xs font-medium leading-6 text-primary">
                در حال نوشتن...
              </span>
            ) : (
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-xs leading-6",
                  hasUnread ? "text-foreground/80" : "text-muted-foreground",
                )}
              >
                {preview || "بدون پیام"}
              </span>
            )}
            {hasUnread ? (
              <span className="flex min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                {conversation.unreadCount > 99
                  ? "۹۹+"
                  : conversation.unreadCount.toLocaleString("fa-IR")}
              </span>
            ) : null}
          </span>

          {conversation.context?.title && conversation.peer ? (
            <span className="mt-1 block truncate text-[11px] text-muted-foreground/60">
              درباره: {conversation.context.title}
            </span>
          ) : null}
        </span>
      </Link>

      {isBroadcast ? null : (
        <>
          <div className="absolute inset-y-0 left-1 flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="گزینه‌ها"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground/70 transition hover:bg-muted hover:text-foreground"
                >
                  <MoreVertical className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-36">
                <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>
                  <Trash2 className="size-4" />
                  حذف گفتگو
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <DeleteConversationDialog
            publicId={conversation.publicId}
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
          />
        </>
      )}
    </div>
  );
};

const ChatListSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border bg-card">
    {Array.from({ length: 7 }).map((_, index) => (
      <div
        key={index}
        className="flex items-center gap-3 border-b border-border/60 px-3.5 py-3 last:border-0"
      >
        <Shimmer className="size-12 shrink-0" rounded="full" delayMs={index * 40} />
        <div className="flex-1 space-y-2">
          <Shimmer className="h-4 w-1/3" rounded="md" delayMs={index * 40} />
          <Shimmer
            className="h-3 w-2/3"
            rounded="md"
            delayMs={index * 40 + 50}
          />
        </div>
      </div>
    ))}
  </div>
);
