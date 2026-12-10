"use client";

import { ListingImage } from "@/components/app-image";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  Headphones,
  Loader2,
  RotateCcw,
  Trash2,
  TrendingUp,
} from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Switch } from "@/components/ui/switch";
import { useListingVisibility } from "@/features/profile/listings/api/use-listing-visibility.api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";
import { useDeleteMyAd, useDeleteMyProduct } from "@/features/profile/listings/api/use-delete-listing.api";
import { useListingLifecycle } from "@/features/profile/listings/api/use-listing-lifecycle.api";
import { ListingRejectionNotice } from "@/features/profile/listings/components/listing-rejection-notice.view";
import type { ListingManageDetail } from "@/features/profile/listings/manage/listing-manage.types";

type ListingManagePageViewProps = {
  kind: "products" | "ads";
  listingId: number;
  detail?: ListingManageDetail;
  isLoading: boolean;
  isError: boolean;
};

export const ListingManagePageView = ({
  kind,
  listingId,
  detail,
  isLoading,
  isError,
}: ListingManagePageViewProps) => {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteProduct = useDeleteMyProduct();
  const deleteAd = useDeleteMyAd();
  const visibilityMutation = useListingVisibility(kind, listingId);
  const lifecycle = useListingLifecycle(kind, listingId);

  const labels = useMemo(
    () =>
      kind === "products"
        ? {
            title: "مدیریت محصول",
            listHref: "/profile/products",
            editHref: `/profile/products/${listingId}/edit`,
            upgradeHref: `/profile/products/${listingId}/upgrade`,
            upgradeTitle: "ارتقا و افزایش بازدید محصول",
            entity: "محصول",
          }
        : {
            title: "مدیریت آگهی",
            listHref: "/profile/ads",
            editHref: `/profile/ads/${listingId}/edit`,
            upgradeHref: `/profile/ads/${listingId}/upgrade`,
            upgradeTitle: "ارتقا و افزایش بازدید آگهی",
            entity: "آگهی",
          },
    [kind, listingId],
  );

  const isDeleting = deleteProduct.isPending || deleteAd.isPending;

  const handleDelete = () => {
    if (kind === "products") {
      deleteProduct.mutate(listingId, { onSettled: () => setDeleteOpen(false) });
      return;
    }
    deleteAd.mutate(listingId, { onSettled: () => setDeleteOpen(false) });
  };

  const cover = detail?.media.find((item) => item.mediaKind === "IMAGE") ?? detail?.media[0];

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28 [--listing-manage-header-height:3.5rem]"
      dir="rtl"
    >
      <header
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md border-b border-border/60 bg-background/90 backdrop-blur-md"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push(labels.listHref)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-foreground">
            {labels.title}
          </h1>
          <div className="size-9 shrink-0" aria-hidden />
        </div>
      </header>

      <div className="pt-[var(--listing-manage-header-height)]">
      {isLoading ? <ManageSkeleton /> : null}

      {isError ? (
        <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
          <p className="text-sm text-muted-foreground">
            {labels.entity} یافت نشد یا دسترسی ندارید.
          </p>
          <button
            type="button"
            onClick={() => router.push(labels.listHref)}
            className="mt-4 text-sm font-medium text-primary"
          >
            بازگشت به لیست
          </button>
        </div>
      ) : null}

      {detail ? (
        <main className="px-4 pt-4">
          <ListingRejectionNotice
            className="mb-4"
            approvalStatus={detail.approvalStatus}
            reason={detail.approvalRejectReason}
            entityLabel={labels.entity}
          />

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted">
            {cover?.url ? (
              <ListingImage
                kind={kind === "ads" ? "ad" : "product"}
                src={cover.url}
                alt={detail.title}
                fill
                className="object-cover"
                sizes="448px"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                بدون تصویر
              </div>
            )}
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                {detail.approvalLabel}
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                {detail.activeLabel}
              </span>
              {detail.categoryName ? (
                <span className="text-xs text-muted-foreground">{detail.categoryName}</span>
              ) : null}
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">نمایش در سایت</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {detail.isExpired
                    ? "مدت نمایش به پایان رسیده است"
                    : detail.isArchived
                    ? "آرشیو شده و در سایت دیده نمی‌شود"
                    : detail.publishPending
                    ? "زمان انتشار هنوز نرسیده است"
                    : detail.approvalStatus !== "APPROVED"
                    ? "پس از تأیید ادمین، با فعال بودن این گزینه در سایت دیده می‌شود"
                    : detail.status === "ACTIVE"
                      ? "آیتم شما در سایت قابل مشاهده است"
                      : "آیتم شما در سایت مخفی است"}
                </p>
              </div>
              <Switch
                checked={detail.status === "ACTIVE" && !detail.isExpired && !detail.isArchived}
                disabled={
                  visibilityMutation.isPending ||
                  !detail.canToggleVisibility ||
                  detail.isExpired ||
                  detail.isArchived
                }
                onCheckedChange={(checked) =>
                  visibilityMutation.mutate(checked ? "ACTIVE" : "INACTIVE")
                }
              />
            </div>

            {detail.isArchived ? (
              <div className="rounded-2xl border border-border bg-muted/40 px-3.5 py-3 text-[12px] leading-6 text-muted-foreground">
                این {labels.entity} آرشیو شده و در سایت دیده نمی‌شود. با خروج از آرشیو، اگر مهلت
                نمایش تمام شده باشد باید تمدید شود.
              </div>
            ) : detail.canRenew ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12px] leading-6 text-red-800">
                مدت نمایش این {labels.entity} به پایان رسیده است. تمدید رایگان است و بازدیدها،
                عکس‌ها و متن همین {labels.entity} حفظ می‌شود.
              </div>
            ) : detail.isExpired ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12px] leading-6 text-red-800">
                مدت نمایش این {labels.entity} به پایان رسیده است. امکان ویرایش، ارتقا یا تمدید وجود ندارد.
              </div>
            ) : null}

            <h2 className="text-lg font-bold leading-8 text-foreground">{detail.title}</h2>

            {detail.locationLabel ? (
              <p className="text-xs text-muted-foreground">{detail.locationLabel}</p>
            ) : null}

            <p className="pt-1 text-sm text-foreground">
              <span className="font-semibold">{detail.priceLabel}</span>
              <span className="mx-2 text-muted-foreground/40">·</span>
              <span className="text-muted-foreground">
                {detail.viewCount.toLocaleString("fa-IR")} بازدید
              </span>
              {detail.orderCode ? (
                <>
                  <span className="mx-2 text-muted-foreground/40">·</span>
                  <span className="font-mono text-xs text-muted-foreground">{detail.orderCode}</span>
                </>
              ) : null}
              {detail.weightLabel ? (
                <>
                  <span className="mx-2 text-muted-foreground/40">·</span>
                  <span className="text-muted-foreground">{detail.weightLabel}</span>
                </>
              ) : null}
            </p>
          </div>

          <nav className="mt-8 overflow-hidden rounded-2xl bg-background">
            <ManageRow
              icon={Edit3}
              title={`ویرایش ${labels.entity}`}
              subtitle={
                detail.isArchived
                  ? "آرشیو شده — ابتدا از آرشیو خارج کنید"
                  : detail.isExpired
                    ? "منقضی شده — قابل ویرایش نیست"
                    : undefined
              }
              disabled={!detail.canEdit || lifecycle.isPending}
              onClick={() => router.push(labels.editHref)}
            />
            <ManageRow
              icon={TrendingUp}
              title={labels.upgradeTitle}
              iconClassName="text-red-600"
              disabled={!detail.canUpgrade || lifecycle.isPending}
              onClick={() => router.push(labels.upgradeHref)}
            />
            {detail.canRenew ? (
              <ManageRow
                icon={RotateCcw}
                title={`تمدید ${labels.entity}`}
                subtitle={`رایگان — همین ${labels.entity} و بازدیدها می‌ماند`}
                iconClassName="text-red-600"
                disabled={lifecycle.isPending}
                onClick={() => lifecycle.renew.mutate()}
              />
            ) : null}
            {detail.canArchive ? (
              <ManageRow
                icon={Archive}
                title="آرشیو"
                subtitle="از سایت پنهان می‌شود و حذف نمی‌شود"
                disabled={lifecycle.isPending}
                onClick={() => lifecycle.archive.mutate()}
              />
            ) : null}
            {detail.canUnarchive ? (
              <ManageRow
                icon={Archive}
                title="خروج از آرشیو"
                subtitle={
                  detail.isExpired
                    ? "بعد از خروج، اگر مهلت تمام شده باشد تمدید لازم است"
                    : "دوباره طبق وضعیت فعلی در سایت قرار می‌گیرد"
                }
                disabled={lifecycle.isPending}
                onClick={() => lifecycle.unarchive.mutate()}
              />
            ) : null}
            <ManageRow
              icon={ExternalLink}
              title="مشاهده در سایت"
              subtitle={
                detail.isArchived
                  ? "آرشیو شده و در سایت دیده نمی‌شود"
                  : detail.canViewPublic
                    ? "صفحه عمومی"
                    : (detail.viewPublicDisabledReason ?? `پس از تأیید ${labels.entity}`)
              }
              disabled={!detail.canViewPublic}
              onClick={() => router.push(detail.publicHref)}
            />
            <ManageRow
              icon={Headphones}
              title="پشتیبانی"
              subtitle="۰۷۱-۳۳۷۰۸۲۱۱"
              onClick={() => router.push("/contact")}
              last
            />
          </nav>

          <section className="mt-6">
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3.5 text-sm font-medium text-destructive transition hover:border-destructive/35 hover:bg-destructive/10 active:scale-[0.99]"
            >
              <Trash2 className="size-4" strokeWidth={1.75} />
              حذف {labels.entity}
            </button>
          </section>
        </main>
      ) : null}
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-sm gap-0 overflow-hidden p-0" dir="rtl">
          <div className="flex flex-col items-center px-6 pb-2 pt-8 text-center">
            <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="size-6" strokeWidth={1.75} />
            </span>
            <DialogHeader className="space-y-2 text-center sm:text-center">
              <DialogTitle className="text-base">حذف {labels.entity}</DialogTitle>
              <DialogDescription className="text-sm leading-7">
                {detail ? (
                  <>
                    آیا از حذف{" "}
                    <span className="font-semibold text-foreground">«{detail.title}»</span> مطمئن هستید؟
                    <br />
                    پس از حذف، {labels.entity} از حساب و سایت شما پاک می‌شود.
                  </>
                ) : (
                  <>آیا از حذف این {labels.entity} مطمئن هستید؟ این عمل قابل بازگشت نیست.</>
                )}
              </DialogDescription>
            </DialogHeader>
          </div>

          <DialogFooter className="flex-col gap-2 border-t border-border bg-muted/20 p-4 sm:flex-col sm:space-x-0">
            <Button
              type="button"
              variant="destructive"
              className="h-11 w-full rounded-xl"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  در حال حذف...
                </>
              ) : (
                <>
                  <Trash2 className="size-4" />
                  بله، حذف شود
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 w-full rounded-xl"
              onClick={() => setDeleteOpen(false)}
              disabled={isDeleting}
            >
              انصراف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const ManageRow = ({
  icon: Icon,
  title,
  subtitle,
  iconClassName,
  onClick,
  disabled = false,
  last = false,
}: {
  icon: typeof Edit3;
  title: string;
  subtitle?: string;
  iconClassName?: string;
  onClick: () => void;
  disabled?: boolean;
  last?: boolean;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className={cn(
      "flex w-full min-w-0 items-center gap-3 px-4 py-3.5 text-right transition",
      !last && "border-b border-border/50",
      disabled ? "cursor-not-allowed opacity-45" : "hover:bg-muted/30 active:bg-muted/50",
    )}
  >
    <Icon
      className={cn("size-[18px] shrink-0 text-muted-foreground", iconClassName)}
      strokeWidth={1.75}
    />
    <span className="min-w-0 flex-1">
      <span className="block text-sm text-foreground">{title}</span>
      {subtitle ? <span className="mt-0.5 block text-[11px] text-muted-foreground">{subtitle}</span> : null}
    </span>
    <ChevronLeft className="size-3.5 shrink-0 text-muted-foreground/40" strokeWidth={1.75} />
  </button>
);

const ManageSkeleton = () => (
  <div className="space-y-5 px-4 pt-4">
    <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
    <div className="space-y-2">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-4 w-full" />
    </div>
    <Skeleton className="h-52 w-full rounded-2xl" />
    <Skeleton className="h-11 w-full rounded-2xl" />
  </div>
);
