"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Loader2, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPrice,
  MARKETPLACE_ORDER_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import type { MarketplaceOrder } from "@/features/businesses/types";
import {
  useMyMarketplaceOrders,
  useUpdateMarketplaceOrderStatus,
} from "@/features/marketplace/api/use-marketplace.api";
import { cn } from "@/lib/utils";

export const ProfileOrdersPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleFilter = searchParams.get("role") === "supplier" ? "supplier" : "buyer";
  const isSupplierView = roleFilter === "supplier";

  const { items, isInitialLoading, isEmpty } = useMyMarketplaceOrders(roleFilter);
  const { mutate: updateStatus, isPending, variables } = useUpdateMarketplaceOrderStatus();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-10" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3">
          <button
            type="button"
            onClick={() =>
              router.push(
                isSupplierView ? "/profile/business" : "/profile",
              )
            }
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-[15px] font-bold">
              {isSupplierView ? "سفارش‌های دریافتی" : "سفارش‌های من"}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {isSupplierView
                ? "سفارش‌هایی که به‌عنوان تأمین‌کننده گرفته‌اید"
                : "سفارش‌هایی که از درخواست‌های ارسال‌شده‌تان ساخته شده"}
            </p>
          </div>
        </div>
      </header>

      <main className="space-y-3 px-4 py-4">
        {isInitialLoading ? (
          <>
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </>
        ) : null}

        {!isInitialLoading && isEmpty ? (
          <div className="rounded-3xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
            <Package className="mx-auto size-10 text-muted-foreground/40" />
            <p className="mt-3 text-sm font-medium">سفارشی ندارید</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isSupplierView
                ? "بعد از پذیرش پیشنهاد شما توسط خریدار، سفارش اینجا دیده می‌شود."
                : "بعد از پذیرش پیشنهاد قیمت، سفارش اینجا ساخته می‌شود."}
            </p>
            <Button asChild className="mt-5" variant="outline">
              <Link
                href={
                  // Hidden until business APIs are ready: isSupplierView ? "/profile/business" :
                  isSupplierView ? "/profile" : "/profile/requests"
                }
              >
                {isSupplierView ? "درخواست‌های ورودی" : "درخواست‌های من"}
              </Link>
            </Button>
          </div>
        ) : null}

        {items.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            busy={isPending && variables?.orderId === order.id}
            onUpdate={(status) => updateStatus({ orderId: order.id, status })}
          />
        ))}
      </main>
    </div>
  );
};

const OrderCard = ({
  order,
  busy,
  onUpdate,
}: {
  order: MarketplaceOrder;
  busy: boolean;
  onUpdate: (status: "CONFIRMED" | "COMPLETED" | "CANCELLED") => void;
}) => {
  const isSupplier = order.role === "SUPPLIER";

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold">{order.requestTitle || `سفارش #${order.id}`}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {isSupplier ? "شما تأمین‌کننده هستید" : "شما خریدار هستید"}
            {order.business?.name ? ` · ${order.business.name}` : ""}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold",
            order.status === "PENDING" && "bg-amber-50 text-amber-700",
            order.status === "CONFIRMED" && "bg-sky-50 text-sky-700",
            order.status === "COMPLETED" && "bg-emerald-50 text-emerald-700",
            order.status === "CANCELLED" && "bg-rose-50 text-rose-700",
          )}
        >
          {MARKETPLACE_ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      <div className="mt-3 space-y-1 text-sm">
        <p className="font-bold text-primary">{formatPrice(order.agreedPrice)}</p>
        {order.quantity ? (
          <p className="text-xs text-muted-foreground">
            مقدار: {order.quantity}
            {order.unit ? ` ${PRICE_UNIT_LABELS[order.unit]}` : ""}
          </p>
        ) : null}
        {order.business?.contactPhone && !isSupplier ? (
          <p className="text-xs text-muted-foreground" dir="ltr">
            تماس: {order.business.contactPhone}
          </p>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {isSupplier && order.status === "PENDING" ? (
          <Button size="sm" disabled={busy} onClick={() => onUpdate("CONFIRMED")}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            تأیید سفارش
          </Button>
        ) : null}
        {(order.status === "PENDING" || order.status === "CONFIRMED") && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => onUpdate("COMPLETED")}
          >
            تکمیل
          </Button>
        )}
        {(order.status === "PENDING" || order.status === "CONFIRMED") && (
          <Button
            size="sm"
            variant="ghost"
            className="text-rose-600"
            disabled={busy}
            onClick={() => onUpdate("CANCELLED")}
          >
            لغو
          </Button>
        )}
        <Button asChild size="sm" variant="ghost">
          <Link href={`/profile/requests/${order.requestId}${isSupplier ? "?from=business" : ""}`}>
            جزئیات درخواست
          </Link>
        </Button>
      </div>
    </div>
  );
};
