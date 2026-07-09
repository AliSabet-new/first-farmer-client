"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronRight, Headphones, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { dayKey, formatDaySeparator } from "@/features/chat/api/chat.utils";

import { useTicketDetail } from "@/features/tickets/api/use-ticket-detail.api";
import { useCloseTicket, useSendTicketMessage } from "@/features/tickets/api/use-ticket-actions.api";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  isTicketClosed,
} from "@/features/tickets/api/ticket.utils";
import { TicketCloseConfirmDialog } from "@/features/tickets/components/ticket-close-confirm-dialog.view";
import { TicketComposer } from "@/features/tickets/components/ticket-composer.view";
import { TicketMessageBubble } from "@/features/tickets/components/ticket-message-bubble.view";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge.view";

type Props = {
  ticketId: number;
};

export const TicketDetailPageView = ({ ticketId }: Props) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const currentUserId = profile?.id;
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);

  const { data: ticket, isLoading, isError } = useTicketDetail(ticketId);
  const sendMessage = useSendTicketMessage(ticketId);
  const closeTicket = useCloseTicket(ticketId);

  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initialScrollDoneRef = useRef(false);

  const messages = ticket?.messages ?? [];
  const closed = isTicketClosed(ticket?.status);

  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container || messages.length === 0) return;

    if (!initialScrollDoneRef.current) {
      container.scrollTop = container.scrollHeight;
      initialScrollDoneRef.current = true;
      return;
    }

    const nearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 260;
    const lastIsOwn = messages[messages.length - 1]?.senderId === currentUserId;
    if (nearBottom || lastIsOwn) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, currentUserId]);

  useEffect(() => {
    initialScrollDoneRef.current = false;
  }, [ticketId]);

  return (
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-muted/20" dir="rtl">
      <header className="z-20 shrink-0 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="flex items-center gap-2 px-2 py-2">
          <button
            type="button"
            onClick={() => router.push("/support/tickets")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Headphones className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              {isLoading ? (
                <Skeleton className="h-4 w-32" />
              ) : (
                <>
                  <p className="truncate text-sm font-semibold text-foreground">
                    {ticket?.subject ?? "تیکت پشتیبانی"}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground" dir="ltr">
                    {ticket?.ticketNumber}
                  </p>
                </>
              )}
            </div>
          </div>

          {ticket ? <TicketStatusBadge status={ticket.status} /> : null}
        </div>

        {ticket ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-3 py-2">
            <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
              <span>{TICKET_CATEGORY_LABELS[ticket.category]}</span>
              <span>•</span>
              <span>اولویت {TICKET_PRIORITY_LABELS[ticket.priority]}</span>
            </div>
            {!closed ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 rounded-lg px-2 text-[11px] text-muted-foreground hover:text-foreground"
                onClick={() => setCloseDialogOpen(true)}
              >
                <CheckCircle2 className="size-3.5" />
                بستن تیکت
              </Button>
            ) : null}
          </div>
        ) : null}
      </header>

      <div ref={scrollRef} className="scrollbar-none min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3">
        {isError ? (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
            تیکت یافت نشد یا دسترسی ندارید.
          </div>
        ) : null}

        {isLoading ? <MessagesSkeleton /> : null}

        {!isLoading && !isError && ticket ? (
          <>
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                <p className="text-sm font-medium text-foreground">تیکت ثبت شد</p>
                <p className="text-xs leading-6 text-muted-foreground">
                  پیام اول شما ارسال شده است. به زودی پاسخ پشتیبانی اینجا نمایش داده می‌شود.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {messages.map((message, index) => {
                  const prev = messages[index - 1];
                  const showDay = !prev || dayKey(prev.createdAt) !== dayKey(message.createdAt);
                  const isOwn = message.senderId === currentUserId;

                  return (
                    <Fragment key={message.id}>
                      {showDay ? (
                        <div className="flex justify-center py-2">
                          <span className="rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground">
                            {formatDaySeparator(message.createdAt)}
                          </span>
                        </div>
                      ) : null}
                      <TicketMessageBubble
                        body={message.body}
                        createdAt={message.createdAt}
                        isOwn={isOwn}
                        senderLabel={isOwn ? undefined : "پشتیبانی"}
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

      {!isError && !closed ? (
        <TicketComposer
          onSend={(body) => sendMessage.mutate(body)}
          disabled={isLoading}
          isPending={sendMessage.isPending}
        />
      ) : null}

      {!isError && closed ? (
        <div className="shrink-0 border-t border-border/60 bg-background/95 px-4 py-3.5 backdrop-blur-md">
          <p className="flex items-center justify-center gap-1.5 text-center text-[12px] text-muted-foreground">
            <Lock className="size-3.5" />
            این تیکت بسته شده و امکان ارسال پیام جدید وجود ندارد.
          </p>
        </div>
      ) : null}

      <TicketCloseConfirmDialog
        open={closeDialogOpen}
        onOpenChange={setCloseDialogOpen}
        isPending={closeTicket.isPending}
        onConfirm={() => {
          closeTicket.mutate(undefined, {
            onSuccess: () => setCloseDialogOpen(false),
          });
        }}
      />
    </div>
  );
};

const MessagesSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className={cn("flex", index % 2 === 0 ? "justify-end" : "justify-start")}>
        <Skeleton className={cn("h-10 rounded-2xl", index % 3 === 0 ? "w-52" : "w-36")} />
      </div>
    ))}
  </div>
);
