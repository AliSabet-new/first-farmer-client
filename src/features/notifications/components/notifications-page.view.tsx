"use client";

import { useRouter } from "next/navigation";
import { Bell, CheckCheck, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatRelativeListingTime } from "@/features/ads/utils/format-relative-time";
import {
  useBulkDeleteNotifications,
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/features/notifications/api/use-notifications.api";
import { getNotificationVisual, notificationToneClass } from "@/features/notifications/notifications.utils";
import type { NotificationApiItem } from "@/features/notifications/api/notifications.types";

export const NotificationsPageView = () => {
  const router = useRouter();
  const { items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage } =
    useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const deleteOne = useDeleteNotification();
  const bulkDelete = useBulkDeleteNotifications();

  const hasUnread = items.some((item) => item.status === "UNREAD");
  const hasRead = items.some((item) => item.status === "READ");

  const handleDelete = (item: NotificationApiItem, event: React.MouseEvent) => {
    event.stopPropagation();
    deleteOne.mutate(item.id, {
      onSuccess: () => toast.success("اعلان حذف شد."),
      onError: () => toast.error("حذف اعلان ناموفق بود."),
    });
  };

  const handleDeleteRead = () => {
    bulkDelete.mutate(
      { readOnly: true },
      {
        onSuccess: (response) => {
          const deleted = Number(response.data?.deleted ?? 0);
          toast.success(
            deleted > 0
              ? `${deleted.toLocaleString("fa-IR")} اعلان خوانده‌شده حذف شد.`
              : "اعلان خوانده‌شده‌ای برای حذف نبود.",
          );
        },
        onError: () => toast.error("حذف اعلان‌ها ناموفق بود."),
      },
    );
  };

  const markItemRead = (item: NotificationApiItem) => {
    if (item.status === "UNREAD") markRead.mutate(item.id);
  };

  const handleOpenAction = (item: NotificationApiItem, event?: React.MouseEvent) => {
    event?.stopPropagation();
    markItemRead(item);
    if (item.actionUrl) router.push(item.actionUrl);
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-foreground">
            اعلان‌ها
          </h1>
          <button
            type="button"
            onClick={() => markAll.mutate()}
            disabled={!hasUnread || markAll.isPending}
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full transition",
              hasUnread
                ? "text-primary hover:bg-primary/10"
                : "cursor-not-allowed text-muted-foreground/40",
            )}
            aria-label="خواندن همه"
            title="علامت‌گذاری همه به‌عنوان خوانده‌شده"
          >
            <CheckCheck className="size-5" />
          </button>
        </div>
        {hasRead ? (
          <div className="border-t border-border/60 px-3 py-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 w-full gap-2 text-xs"
              disabled={bulkDelete.isPending}
              onClick={handleDeleteRead}
            >
              <Trash2 className="size-3.5" />
              حذف همه اعلان‌های خوانده‌شده
            </Button>
          </div>
        ) : null}
      </header>

      <main className="min-w-0 px-3 py-3">
        {isInitialLoading ? <NotificationsSkeleton /> : null}

        {isEmpty ? (
          <section className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Bell className="size-7" strokeWidth={1.5} />
            </span>
            <h2 className="text-base font-bold text-foreground">اعلانی ندارید</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-muted-foreground">
              اعلان‌های مربوط به محصولات، آگهی‌ها و حساب شما اینجا نمایش داده می‌شوند.
            </p>
          </section>
        ) : null}

        {!isInitialLoading && !isEmpty ? (
          <div className="space-y-2">
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {items.map((item, index) => (
                <NotificationRow
                  key={item.id}
                  item={item}
                  last={index === items.length - 1}
                  onClick={() => markItemRead(item)}
                  onOpenAction={(event) => handleOpenAction(item, event)}
                  onDelete={(event) => handleDelete(item, event)}
                  deleting={deleteOne.isPending && deleteOne.variables === item.id}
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
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const NotificationRow = ({
  item,
  last,
  onClick,
  onOpenAction,
  onDelete,
  deleting,
}: {
  item: NotificationApiItem;
  last: boolean;
  onClick: () => void;
  onOpenAction: (event: React.MouseEvent) => void;
  onDelete: (event: React.MouseEvent) => void;
  deleting?: boolean;
}) => {
  const visual = getNotificationVisual(item.type);
  const Icon = visual.icon;
  const isUnread = item.status === "UNREAD";
  const timeLabel = formatRelativeListingTime(item.createdAt);
  const hasAction = Boolean(item.actionUrl);

  return (
    <div
      className={cn(
        "flex w-full min-w-0 items-start gap-2 px-4 py-3.5 transition",
        !last && "border-b border-border/60",
        isUnread ? "bg-primary/[0.035]" : "bg-card",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          onClick={onClick}
          className={cn(
            "relative flex size-10 shrink-0 items-center justify-center rounded-full",
            notificationToneClass[visual.tone],
            isUnread && "hover:opacity-90",
          )}
          aria-label={isUnread ? "علامت به‌عنوان خوانده‌شده" : undefined}
        >
          <Icon className="size-5" strokeWidth={1.75} />
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onClick}
            className={cn(
              "w-full text-right",
              isUnread ? "hover:opacity-90" : "cursor-default",
            )}
          >
            <span className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                {item.title}
              </span>
              {isUnread ? (
                <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden />
              ) : null}
            </span>
            <span className="mt-1 block whitespace-pre-line text-xs leading-6 text-muted-foreground">
              {item.message}
            </span>
          </button>

          <div className="mt-1.5 flex items-center justify-between gap-3">
            {timeLabel ? (
              <span className="text-[11px] text-muted-foreground/70">{timeLabel}</span>
            ) : null}
            {hasAction ? (
              <button
                type="button"
                onClick={onOpenAction}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-primary transition hover:opacity-80"
              >
                بیشتر
                <ChevronLeft className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onDelete}
        disabled={deleting}
        className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
        aria-label="حذف اعلان"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
};

const NotificationsSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border bg-card">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="flex items-start gap-3 border-b border-border/60 px-4 py-3.5 last:border-0">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2 py-1">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </div>
    ))}
  </div>
);
