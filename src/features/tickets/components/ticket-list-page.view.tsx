"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Headphones, LifeBuoy, Plus } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatInboxTime } from "@/features/chat/api/chat.utils";

import { useMyTickets } from "@/features/tickets/api/use-my-tickets.api";
import {
  TICKET_CATEGORY_LABELS,
  ticketNeedsUserAttention,
} from "@/features/tickets/api/ticket.utils";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge.view";
import type { TicketSummary } from "@/features/tickets/api/ticket.types";

export const TicketListPageView = () => {
  const router = useRouter();
  const { items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage } =
    useMyTickets();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 text-center text-sm font-semibold text-foreground">
            پشتیبانی
          </h1>
          <Button asChild size="icon" variant="ghost" className="size-9 shrink-0 rounded-full">
            <Link href="/support/tickets/new" aria-label="تیکت جدید">
              <Plus className="size-5" />
            </Link>
          </Button>
        </div>
      </header>

      <main className="min-w-0 space-y-4 px-3 py-4">
        <section className="rounded-2xl border border-primary/15 bg-primary/5 p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <Headphones className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-foreground">گفتگو با پشتیبانی</h2>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">
                مشکل خود را ثبت کنید و با تیم پشتیبانی گفتگو کنید. پاسخ‌ها در همین صفحه نمایش داده
                می‌شوند.
              </p>
              <Button asChild size="sm" className="mt-3 rounded-xl">
                <Link href="/support/tickets/new">
                  <Plus className="size-4" />
                  تیکت جدید
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {isInitialLoading ? <TicketListSkeleton /> : null}

        {isEmpty ? (
          <section className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <LifeBuoy className="size-7" strokeWidth={1.5} />
            </span>
            <h2 className="text-base font-bold text-foreground">هنوز تیکتی ندارید</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-muted-foreground">
              برای پیگیری مشکلات، سوالات یا گزارش خطا، اولین تیکت خود را ثبت کنید.
            </p>
            <Button asChild className="mt-6 rounded-2xl">
              <Link href="/support/tickets/new">ثبت تیکت جدید</Link>
            </Button>
          </section>
        ) : null}

        {!isInitialLoading && !isEmpty ? (
          <div className="space-y-2">
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {items.map((item, index) => (
                <TicketRow key={item.id} ticket={item} last={index === items.length - 1} />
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
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const TicketRow = ({ ticket, last }: { ticket: TicketSummary; last: boolean }) => {
  const needsAttention = ticketNeedsUserAttention(ticket.status);

  return (
    <Link
      href={`/support/tickets/${ticket.id}`}
      className={cn(
        "flex w-full min-w-0 items-center gap-3 px-3.5 py-3.5 text-right transition hover:bg-muted/40 active:bg-muted/60",
        !last && "border-b border-border/60",
      )}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <LifeBuoy className="size-5" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-sm",
              needsAttention ? "font-bold text-foreground" : "font-semibold text-foreground",
            )}
          >
            {ticket.subject}
          </span>
          <span className="shrink-0 text-[11px] text-muted-foreground/70">
            {formatInboxTime(ticket.updatedAt)}
          </span>
        </span>

        <span className="mt-1 flex flex-wrap items-center gap-2">
          <TicketStatusBadge status={ticket.status} />
          <span className="text-[11px] text-muted-foreground">
            {TICKET_CATEGORY_LABELS[ticket.category]}
          </span>
        </span>

        <span className="mt-1 block truncate text-[11px] text-muted-foreground/70" dir="ltr">
          {ticket.ticketNumber}
        </span>
      </span>
    </Link>
  );
};

const TicketListSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border bg-card">
    {Array.from({ length: 5 }).map((_, index) => (
      <div
        key={index}
        className="flex items-center gap-3 border-b border-border/60 px-3.5 py-3.5 last:border-0"
      >
        <Skeleton className="size-12 shrink-0 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);
