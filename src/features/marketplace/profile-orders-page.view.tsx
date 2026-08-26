"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Package,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPrice,
  MARKETPLACE_ORDER_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import type { MarketplaceOrder } from "@/features/businesses/types";
import {
  MetaRow,
  StatusPill,
} from "@/features/marketplace/components/marketplace-request-card.view";
import { useMyMarketplaceOrders } from "@/features/marketplace/api/use-marketplace.api";

/** Buyer (request sender) contracts only — supplier contracts live under business manage. */
export const ProfileOrdersPageView = () => {
  const router = useRouter();
  const { items, isInitialLoading, isEmpty } = useMyMarketplaceOrders("buyer");

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-10" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-[15px] font-bold">قراردادهای من</h1>
            <p className="text-[11px] text-muted-foreground">
              قراردادهایی که از درخواست‌های شما ساخته شده
            </p>
          </div>
        </div>
      </header>

      <main className="space-y-3 px-4 py-4">
        {isInitialLoading ? (
          <>
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </>
        ) : null}

        {!isInitialLoading && isEmpty ? (
          <div className="rounded-3xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
            <Package className="mx-auto size-10 text-muted-foreground/40" />
            <p className="mt-3 text-sm font-medium">قراردادی ندارید</p>
            <p className="mt-1 text-xs text-muted-foreground">
              بعد از پذیرش پیشنهاد روی درخواست شما، قرارداد اینجا دیده می‌شود.
            </p>
            <Button asChild className="mt-5 h-11 rounded-xl" variant="outline">
              <Link href="/profile/requests">درخواست‌های من</Link>
            </Button>
          </div>
        ) : null}

        {items.map((order) => (
          <OrderCard
            key={`${order.businessKind ?? "PRODUCT"}-${order.id}`}
            order={order}
          />
        ))}
      </main>
    </div>
  );
};

const statusTone = (
  status: MarketplaceOrder["status"],
): "neutral" | "success" | "warning" | "danger" | "info" => {
  if (status === "COMPLETED") return "success";
  if (status === "CANCELLED" || status === "PENALIZED" || status === "DISPUTED") return "danger";
  if (
    status === "PENDING_PAYMENT" ||
    status === "AWAITING_FINAL_PAYMENT" ||
    status === "INSPECTION_PENDING" ||
    status === "PAYOUT_PENDING"
  ) {
    return "warning";
  }
  if (
    status === "ACTIVE" ||
    status === "ACCEPTED" ||
    status === "CONFIRMED" ||
    status === "AWAITING_DELIVERY"
  ) {
    return "info";
  }
  return "neutral";
};

const primaryAction = (order: MarketplaceOrder, stack: string) => {
  const detailHref = `/profile/orders/${order.id}?role=buyer&stack=${stack}`;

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
  const requestHref =
    stack === "INPUTS"
      ? `/profile/requests/${order.requestId}?stack=INPUTS`
      : `/profile/requests/${order.requestId}`;
  const qtyLabel = order.quantity
    ? `${Number(order.quantity).toLocaleString("fa-IR")}${
        order.unit ? ` ${PRICE_UNIT_LABELS[order.unit] ?? order.unit}` : ""
      }`
    : null;
  const action = primaryAction(order, stack);
  const ActionIcon = action.icon;

  return (
    <article className="rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusPill
              label={MARKETPLACE_ORDER_STATUS_LABELS[order.status] ?? order.status}
              tone={statusTone(order.status)}
            />
            <StatusPill
              label={order.mode === "ESCROW" ? "پرداخت امن" : "تماس مستقیم"}
              tone={order.mode === "ESCROW" ? "success" : "neutral"}
            />
            <StatusPill label={stack === "INPUTS" ? "نهاده" : "محصول"} tone="neutral" />
          </div>
          <h3 className="mt-2 line-clamp-2 text-[14px] font-semibold leading-6 text-foreground">
            {order.requestTitle || `قرارداد #${order.id.toLocaleString("fa-IR")}`}
          </h3>
        </div>
      </div>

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
          label="شماره قرارداد"
          value={`#${order.id.toLocaleString("fa-IR")}`}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button
          asChild
          variant="outline"
          className="h-10 rounded-xl text-[12px] font-semibold"
        >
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
