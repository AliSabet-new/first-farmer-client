"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  Info,
  Package,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { BusinessKind } from "@/features/businesses/business-kind";
import type {
  MarketplaceOrder,
  MarketplaceOrderStatus,
} from "@/features/businesses/types";
import {
  formatPrice,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useMyMarketplaceOrders } from "@/features/marketplace/api/use-marketplace.api";
import {
  isMarketplaceOrderInProgress,
  marketplaceOrderCardStatusLabel,
  marketplaceOrderStatusTone,
} from "@/features/marketplace/marketplace-order-status.utils";
import {
  buildContractDetailHref,
  buildRequestDetailHref,
} from "@/features/marketplace/marketplace-urls.utils";
import { formatMarketplaceDate } from "@/features/marketplace/marketplace-request.utils";
import { cn } from "@/lib/utils";

type BusinessIncomingOrdersSectionProps = {
  kind: BusinessKind;
  enabled?: boolean;
};

type OrderFilter = "all" | "active" | "completed" | "cancelled";

const FILTERS: Array<{ id: OrderFilter; label: string }> = [
  { id: "all", label: "همه" },
  { id: "active", label: "در حال انجام" },
  { id: "completed", label: "تکمیل‌شده" },
  { id: "cancelled", label: "لغوشده" },
];

const CANCELLED_STATUSES: MarketplaceOrderStatus[] = [
  "CANCELLED",
  "DISPUTED",
  "PENALIZED",
];

const matchesFilter = (order: MarketplaceOrder, filter: OrderFilter) => {
  if (filter === "all") return true;
  if (filter === "completed") return order.status === "COMPLETED";
  if (filter === "cancelled") return CANCELLED_STATUSES.includes(order.status);
  return isMarketplaceOrderInProgress(order.status);
};

export const BusinessIncomingOrdersSection = ({
  kind,
  enabled = true,
}: BusinessIncomingOrdersSectionProps) => {
  const { items, isInitialLoading, isEmpty } = useMyMarketplaceOrders(
    "supplier",
    kind,
    enabled,
  );
  const [filter, setFilter] = useState<OrderFilter>("all");

  const counts = useMemo(() => {
    const next = { all: items.length, active: 0, completed: 0, cancelled: 0 };
    for (const order of items) {
      if (order.status === "COMPLETED") next.completed += 1;
      else if (CANCELLED_STATUSES.includes(order.status)) next.cancelled += 1;
      else if (isMarketplaceOrderInProgress(order.status)) next.active += 1;
    }
    return next;
  }, [items]);

  const filtered = useMemo(
    () => items.filter((order) => matchesFilter(order, filter)),
    [items, filter],
  );

  if (isInitialLoading) {
    return (
      <div className="space-y-3.5">
        <Skeleton className="h-9 w-full rounded-full" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (isEmpty) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
          <Package className="size-7" />
        </span>
        <h2 className="mt-4 text-[15px] font-bold text-slate-900">سفارشی ندارید</h2>
        <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-slate-500">
          وقتی پیشنهاد شما پذیرفته شود، سفارش اینجا دیده می‌شود.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-3.5">
      <section className="pt-0.5">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-1 text-xs">
          {FILTERS.map((option) => {
            const active = filter === option.id;
            const count = counts[option.id];
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium transition active:scale-95",
                  active
                    ? "bg-[#00875A] text-white shadow-sm"
                    : "border border-gray-200/90 bg-white text-gray-700 hover:bg-gray-50",
                )}
              >
                {option.label} ({count.toLocaleString("fa-IR")})
              </button>
            );
          })}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="rounded-2xl border border-slate-100 bg-white px-4 py-8 text-center shadow-sm">
          <p className="text-[13px] text-slate-500">
            سفارشی در این فیلتر نیست
          </p>
        </section>
      ) : (
        <section className="space-y-3.5 pt-1">
          {filtered.map((order) => (
            <SupplierOrderCard
              key={`${kind}-${order.id}`}
              order={order}
              stack={kind}
            />
          ))}
        </section>
      )}
    </div>
  );
};

const statusBadgeClass = (tone: ReturnType<typeof marketplaceOrderStatusTone>) => {
  if (tone === "success")
    return "border-emerald-200/60 bg-emerald-50 text-emerald-700";
  if (tone === "danger") return "border-rose-200/70 bg-rose-50 text-rose-700";
  if (tone === "warning") return "border-amber-200/70 bg-amber-50 text-amber-700";
  if (tone === "info") return "border-sky-200/50 bg-sky-50 text-sky-700";
  return "border-slate-200 bg-slate-50 text-slate-600";
};

const SupplierOrderCard = ({
  order,
  stack,
}: {
  order: MarketplaceOrder;
  stack: BusinessKind;
}) => {
  const qtyLabel = order.quantity
    ? `${Number(order.quantity).toLocaleString("fa-IR")}${
        order.unit ? ` ${PRICE_UNIT_LABELS[order.unit] ?? order.unit}` : ""
      }`
    : null;
  const needsDeliver =
    order.mode === "ESCROW" &&
    (order.status === "ACTIVE" || order.status === "AWAITING_DELIVERY");
  const isCancelled = order.status === "CANCELLED";
  const isCompleted = order.status === "COMPLETED";
  const detailHref = buildContractDetailHref(order.id, {
    role: "supplier",
    stack,
  });
  const requestHref = buildRequestDetailHref(order.requestId, {
    stack,
    from: "business",
    fromTab: "contracts",
  });
  const statusLabel = marketplaceOrderCardStatusLabel(order.status);
  const tone = marketplaceOrderStatusTone(order.status);
  const title =
    order.requestTitle ||
    order.contractRef ||
    `سفارش #${order.id.toLocaleString("fa-IR")}`;
  const contractId =
    order.contractRef || `OR-${order.id.toLocaleString("fa-IR")}`;
  const categoryHint =
    stack === "INPUTS"
      ? "سفارش نهاده"
      : stack === "EQUIPMENT"
        ? "سفارش تجهیزات"
        : "سفارش تأمین";
  const priceLabel = isCompleted ? "مبلغ دریافتی:" : "مبلغ توافقی:";
  const qtyRowLabel = isCompleted ? "حجم تحویل‌شده:" : "مقدار سفارش:";

  return (
    <article
      className={cn(
        "space-y-3 rounded-2xl border border-gray-200/70 bg-white p-4 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] transition hover:border-gray-300",
        isCancelled && "opacity-90",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
            statusBadgeClass(tone),
          )}
        >
          {tone === "success" ? (
            <Check className="size-3" strokeWidth={3} aria-hidden />
          ) : tone === "danger" ? (
            <X className="size-3 text-rose-600" strokeWidth={2.5} aria-hidden />
          ) : (
            <span
              className={cn(
                "size-1.5 rounded-full",
                tone === "info" ? "animate-pulse bg-sky-500" : "bg-amber-500",
              )}
              aria-hidden
            />
          )}
          {statusLabel}
        </span>
        <span className="text-[11px] font-normal text-gray-400">
          {categoryHint}
        </span>
      </div>

      <div className="text-right">
        <h3 className="text-sm font-bold leading-snug text-gray-900">{title}</h3>
      </div>

      <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50/90 p-3 text-xs">
        <div className="flex items-center justify-between text-gray-700">
          <div className="flex items-center gap-1.5 font-medium text-gray-500">
            <Wallet className="size-4 text-gray-500" aria-hidden />
            <span>{priceLabel}</span>
          </div>
          <span className="font-bold text-gray-900">
            {formatPrice(order.agreedPrice)}
          </span>
        </div>
        {qtyLabel ? (
          <div className="flex items-center justify-between text-gray-700">
            <div className="flex items-center gap-1.5 font-medium text-gray-500">
              <Package className="size-4 text-gray-500" aria-hidden />
              <span>{qtyRowLabel}</span>
            </div>
            <span className="font-semibold text-gray-900">{qtyLabel}</span>
          </div>
        ) : null}
        <div className="flex items-center justify-between border-t border-gray-200/60 pt-1 text-[11px] text-gray-700">
          <div className="flex min-w-0 items-center gap-1.5 text-gray-500">
            {isCancelled ? (
              <>
                <Info className="size-3.5 shrink-0 text-rose-500" aria-hidden />
                <span className="font-medium text-rose-600">
                  این سفارش لغو شده است
                </span>
              </>
            ) : isCompleted ? (
              <>
                <ShieldCheck
                  className="size-3.5 shrink-0 text-emerald-600"
                  aria-hidden
                />
                <span>
                  تحویل قطعی:{" "}
                  {formatMarketplaceDate(order.updatedAt ?? order.createdAt) ??
                    "—"}
                </span>
              </>
            ) : (
              <>
                <ShieldCheck
                  className="size-3.5 shrink-0 text-gray-400"
                  aria-hidden
                />
                <span className="truncate">
                  خریدار:{" "}
                  <span className="font-medium text-gray-700">
                    {order.requester?.name?.trim() || "—"}
                  </span>
                </span>
              </>
            )}
          </div>
          <div className="shrink-0 font-mono tracking-wider text-gray-600">
            <span>شناسه: </span>
            <span dir="ltr">{contractId}</span>
          </div>
        </div>
      </div>

      {isCancelled || isCompleted ? (
        <div className="pt-1">
          <Button
            asChild
            className="h-auto w-full rounded-xl bg-gray-100 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-200"
          >
            <Link href={detailHref}>
              {isCancelled
                ? "مشاهده جزئیات سفارش لغوشده"
                : "مشاهده سوابق و فاکتور نهایی"}
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            asChild
            className="h-auto rounded-xl bg-[#00875A] py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#006644]"
          >
            <Link
              href={detailHref}
              className="inline-flex items-center justify-center gap-1.5"
            >
              <span>{needsDeliver ? "ثبت تحویل" : "مشاهده سفارش"}</span>
              <ChevronLeft className="size-4 opacity-90" strokeWidth={2.5} />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-auto rounded-xl border-gray-200 bg-white py-2.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
          >
            <Link href={requestHref}>جزئیات درخواست</Link>
          </Button>
        </div>
      )}
    </article>
  );
};
