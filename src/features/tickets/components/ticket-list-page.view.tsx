"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Headphones, LifeBuoy, Plus } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { useMyTickets } from "@/features/tickets/api/use-my-tickets.api";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  ticketNeedsUserAttention,
} from "@/features/tickets/api/ticket.utils";
import type { TicketStatus, TicketSummary } from "@/features/tickets/api/ticket.types";

const formatTicketDateTime = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const day = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: "Asia/Tehran",
  }).format(date);

  const time = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Tehran",
  }).format(date);

  return `${day} | ${time}`;
};

const statusBadgeClass = (status: TicketStatus) => {
  switch (status) {
    case "CLOSED":
    case "RESOLVED":
      return "bg-red-50 text-red-700 ring-red-100";
    case "WAITING_USER":
      return "bg-amber-50 text-amber-800 ring-amber-100";
    case "IN_PROGRESS":
      return "bg-sky-50 text-sky-800 ring-sky-100";
    case "OPEN":
    default:
      return "bg-emerald-50 text-emerald-800 ring-emerald-100";
  }
};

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
                  درخواست پشتیبانی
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
            <h2 className="text-base font-bold text-foreground">هنوز درخواستی ندارید</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-muted-foreground">
              برای پیگیری مشکلات، سوالات یا گزارش خطا، اولین درخواست خود را ثبت کنید.
            </p>
            <Button asChild className="mt-6 rounded-2xl">
              <Link href="/support/tickets/new">درخواست پشتیبانی جدید</Link>
            </Button>
          </section>
        ) : null}

        {!isInitialLoading && !isEmpty ? (
          <div className="space-y-3">
            {items.map((item) => (
              <TicketCard key={item.id} ticket={item} />
            ))}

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

const TicketCard = ({ ticket }: { ticket: TicketSummary }) => {
  const needsAttention = ticketNeedsUserAttention(ticket.status);
  const categoryLabel = TICKET_CATEGORY_LABELS[ticket.category] ?? ticket.category;
  const priorityLabel = TICKET_PRIORITY_LABELS[ticket.priority] ?? ticket.priority;
  const statusLabel = TICKET_STATUS_LABELS[ticket.status] ?? ticket.status;

  return (
    <Link
      href={`/support/tickets/${ticket.id}`}
      className="block rounded-2xl border border-border/80 bg-card p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:border-border hover:bg-muted/20 active:bg-muted/30"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3
            className={cn(
              "line-clamp-2 text-[13px] leading-6 text-foreground",
              needsAttention ? "font-bold" : "font-semibold",
            )}
          >
            {ticket.subject}
          </h3>
          <span className="mt-2 inline-flex max-w-full items-center rounded-full border border-border/80 bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
            <span className="shrink-0">شماره درخواست :</span>
            <span className="ms-1 truncate font-medium text-foreground" dir="ltr">
              {ticket.ticketNumber}
            </span>
          </span>
        </div>

        <span className="mt-1 flex shrink-0 items-center gap-1.5">
          {needsAttention ? (
            <span className="size-2 rounded-full bg-red-500" aria-hidden />
          ) : (
            <span className="size-2 rounded-full bg-muted-foreground/30" aria-hidden />
          )}
          <ChevronLeft className="size-4 text-muted-foreground/70" />
        </span>
      </div>

      <div className="my-3 h-px w-full bg-border/70" />

      <div className="space-y-2 text-[12px] leading-6">
        <p className="text-muted-foreground">
          دسته‌بندی:{" "}
          <span className="font-medium text-foreground/90">{categoryLabel}</span>
        </p>
        <p className="text-muted-foreground">
          اولویت: <span className="font-medium text-foreground/90">{priorityLabel}</span>
        </p>

        <div className="flex items-center justify-between gap-3">
          <span className="shrink-0 text-muted-foreground">آخرین به‌روزرسانی:</span>
          <span className="min-w-0 truncate text-left font-medium text-foreground/90" dir="ltr">
            {formatTicketDateTime(ticket.updatedAt)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <span className="shrink-0 text-muted-foreground">وضعیت:</span>
          <span
            className={cn(
              "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset",
              statusBadgeClass(ticket.status),
            )}
          >
            {statusLabel}
          </span>
        </div>
      </div>
    </Link>
  );
};

const TicketListSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: 3 }).map((_, index) => (
      <div key={index} className="rounded-2xl border border-border/80 bg-card p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-6 w-40 rounded-full" />
          </div>
          <Skeleton className="mt-1 size-4 rounded-full" />
        </div>
        <div className="my-3 h-px w-full bg-border/60" />
        <div className="space-y-2">
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);
