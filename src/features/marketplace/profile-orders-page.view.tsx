"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Package, ShieldCheck, Store, Wallet } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPrice,
  MARKETPLACE_ORDER_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import type { MarketplaceOrder, MarketplaceOrderStatus } from "@/features/businesses/types";
import { useMyMarketplaceOrders } from "@/features/marketplace/api/use-marketplace.api";
import {
  MetaRow,
  StatusPill,
} from "@/features/marketplace/components/marketplace-request-card.view";
import { marketplaceOrderStatusTone } from "@/features/marketplace/marketplace-order-status.utils";
import {
  buildContractDetailHref,
  buildRequestDetailHref,
} from "@/features/marketplace/marketplace-urls.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "ACTIVE" | "PENDING_PAYMENT" | "COMPLETED" | "CANCELLED";

const STATUS_OPTIONS: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "همه" },
  { id: "ACTIVE", label: "فعال" },
  { id: "PENDING_PAYMENT", label: "در انتظار پرداخت" },
  { id: "COMPLETED", label: "تکمیل شده" },
  { id: "CANCELLED", label: "لغو شده" },
];

const ACTIVE_STATUSES: MarketplaceOrderStatus[] = [
  "PENDING",
  "ACCEPTED",
  "ACTIVE",
  "CONFIRMED",
  "AWAITING_DELIVERY",
];

const PAYMENT_STATUSES: MarketplaceOrderStatus[] = [
  "PENDING_PAYMENT",
  "AWAITING_FINAL_PAYMENT",
  "INSPECTION_PENDING",
  "PAYOUT_PENDING",
];

const CANCELLED_STATUSES: MarketplaceOrderStatus[] = ["CANCELLED", "DISPUTED", "PENALIZED"];

const parseStatus = (value: string | null): StatusFilter => {
  if (
    value === "ACTIVE" ||
    value === "PENDING_PAYMENT" ||
    value === "COMPLETED" ||
    value === "CANCELLED"
  ) {
    return value;
  }
  return "all";
};

const matchesStatusFilter = (order: MarketplaceOrder, filter: StatusFilter) => {
  if (filter === "all") return true;
  if (filter === "ACTIVE") return ACTIVE_STATUSES.includes(order.status);
  if (filter === "PENDING_PAYMENT") return PAYMENT_STATUSES.includes(order.status);
  if (filter === "COMPLETED") return order.status === "COMPLETED";
  return CANCELLED_STATUSES.includes(order.status);
};

export const ProfileOrdersPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const goBack = useNavigateBack("/profile");
  const status = parseStatus(searchParams.get("status"));
  const { items, isInitialLoading } = useMyMarketplaceOrders("buyer");

  const filteredItems = useMemo(() => {
    if (status === "all") return items;
    return items.filter((item) => matchesStatusFilter(item, status));
  }, [items, status]);

  const counts = useMemo(() => {
    const byStatus = (filter: StatusFilter) =>
      filter === "all" ? items.length : items.filter((item) => matchesStatusFilter(item, filter)).length;
    return {
      all: items.length,
      ACTIVE: byStatus("ACTIVE"),
      PENDING_PAYMENT: byStatus("PENDING_PAYMENT"),
      COMPLETED: byStatus("COMPLETED"),
      CANCELLED: byStatus("CANCELLED"),
    };
  }, [items]);

  const isEmpty = !isInitialLoading && filteredItems.length === 0;

  const setStatus = (next: StatusFilter) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") params.delete("status");
    else params.set("status", next);
    const qs = params.toString();
    router.replace(qs ? `/profile/orders?${qs}` : "/profile/orders", { scroll: false });
  };

  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
      <header
        className="fixed inset-x-0 top-0 z-20 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 truncate text-center text-[15px] font-bold">قراردادهای من</h1>
          <div className="size-9 shrink-0" aria-hidden />
        </div>

        <div className="flex gap-1 overflow-x-auto px-3 pb-2.5 pt-1 scrollbar-none">
          {STATUS_OPTIONS.map((option) => {
            const active = status === option.id;
            const count = counts[option.id];
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setStatus(option.id)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                  active
                    ? "bg-foreground text-background"
                    : "bg-muted/70 text-muted-foreground hover:bg-muted",
                )}
              >
                {option.label}
                <span className="ms-1 tabular-nums opacity-80">
                  {count.toLocaleString("fa-IR")}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="space-y-3 px-4 py-4 pt-[calc(6.5rem+env(safe-area-inset-top))]">
        {isInitialLoading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </div>
        ) : null}

        {!isInitialLoading && isEmpty ? (
          <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Package className="size-7" />
            </span>
            <h2 className="mt-4 text-[15px] font-bold text-foreground">
              {items.length === 0 ? "قراردادی ندارید" : "قراردادی در این وضعیت نیست"}
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
              {items.length === 0
                ? "بعد از پذیرش پیشنهاد روی درخواست شما، قرارداد اینجا دیده می‌شود."
                : "فیلتر دیگری را انتخاب کنید یا همه قراردادها را ببینید."}
            </p>
            {items.length === 0 ? (
              <Button asChild className="mt-5 rounded-2xl px-6" variant="outline">
                <Link href="/profile/requests">درخواست‌های من</Link>
              </Button>
            ) : (
              <Button
                type="button"
                className="mt-5 rounded-2xl px-6"
                variant="outline"
                onClick={() => setStatus("all")}
              >
                مشاهده همه
              </Button>
            )}
          </section>
        ) : null}

        {!isInitialLoading && filteredItems.length > 0 ? (
          <div className="mt-4 space-y-2.5">
            {filteredItems.map((order) => (
              <OrderCard
                key={`${order.businessKind ?? "PRODUCT"}-${order.id}`}
                order={order}
              />
            ))}
          </div>
        ) : null}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const primaryAction = (order: MarketplaceOrder, stack: "PRODUCT" | "INPUTS") => {
  const detailHref = buildContractDetailHref(order.id, { stack });

  if (order.mode === "ESCROW" && order.status === "PENDING_PAYMENT") {
    return { href: detailHref, label: "پرداخت اولیه", icon: Wallet };
  }
  if (order.mode === "ESCROW" && order.status === "AWAITING_FINAL_PAYMENT") {
    return { href: detailHref, label: "پرداخت نهایی", icon: Wallet };
  }
  return { href: detailHref, label: "مشاهده قرارداد", icon: ChevronLeft };
};

const OrderCard = ({ order }: { order: MarketplaceOrder }) => {
  const stack = order.businessKind === "INPUTS" ? "INPUTS" : "PRODUCT";
  const requestHref = buildRequestDetailHref(order.requestId, { stack });
  const qtyLabel = order.quantity
    ? `${Number(order.quantity).toLocaleString("fa-IR")}${
        order.unit ? ` ${PRICE_UNIT_LABELS[order.unit] ?? order.unit}` : ""
      }`
    : null;
  const action = primaryAction(order, stack);
  const ActionIcon = action.icon;

  return (
    <article className="rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm">
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusPill
          label={MARKETPLACE_ORDER_STATUS_LABELS[order.status] ?? order.status}
          tone={marketplaceOrderStatusTone(order.status)}
        />
        <StatusPill
          label={order.mode === "ESCROW" ? "پرداخت امن" : "تماس مستقیم"}
          tone={order.mode === "ESCROW" ? "success" : "neutral"}
        />
        <StatusPill label={stack === "INPUTS" ? "نهاده" : "محصول"} tone="neutral" />
      </div>
      <h3 className="mt-2 line-clamp-2 text-[14px] font-semibold leading-6 text-foreground">
        {order.requestTitle || order.contractRef || `قرارداد #${order.id.toLocaleString("fa-IR")}`}
      </h3>

      <div className="mt-3 space-y-1.5 rounded-xl bg-muted/40 px-3 py-2.5">
        <MetaRow
          icon={<Wallet className="size-3.5" />}
          label="مبلغ توافقی"
          value={formatPrice(order.agreedPrice)}
        />
        {qtyLabel ? (
          <MetaRow icon={<Package className="size-3.5" />} label="مقدار" value={qtyLabel} />
        ) : null}
        {order.business?.name ? (
          <MetaRow
            icon={<Store className="size-3.5" />}
            label="تأمین‌کننده"
            value={order.business.name}
          />
        ) : null}
        <MetaRow
          icon={<ShieldCheck className="size-3.5" />}
          label="شناسه قرارداد"
          value={order.contractRef || `#${order.id.toLocaleString("fa-IR")}`}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button asChild variant="outline" className="h-10 rounded-xl text-[12px] font-semibold">
          <Link href={requestHref}>جزئیات درخواست</Link>
        </Button>
        <Button asChild className="h-10 rounded-xl text-[12px] font-bold">
          <Link href={action.href} className="inline-flex items-center justify-center gap-1">
            {action.label}
            {ActionIcon === ChevronLeft ? (
              <ChevronLeft className="size-3.5 opacity-80" />
            ) : (
              <ActionIcon className="size-3.5 opacity-90" />
            )}
          </Link>
        </Button>
      </div>
    </article>
  );
};
