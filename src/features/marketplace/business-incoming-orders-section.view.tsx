"use client";

import Link from "next/link";
import { ChevronLeft, Package, ShieldCheck, Store, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { BusinessKind } from "@/features/businesses/business-kind";
import type { MarketplaceOrder } from "@/features/businesses/types";
import {
  formatPrice,
  MARKETPLACE_ORDER_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import {
  MetaRow,
  StatusPill,
} from "@/features/marketplace/components/marketplace-request-card.view";
import { useMyMarketplaceOrders } from "@/features/marketplace/api/use-marketplace.api";

type BusinessIncomingOrdersSectionProps = {
  kind: BusinessKind;
  enabled?: boolean;
};

const statusTone = (
  status: MarketplaceOrder["status"],
): "neutral" | "success" | "warning" | "danger" | "info" => {
  if (status === "COMPLETED") return "success";
  if (status === "CANCELLED" || status === "PENALIZED" || status === "DISPUTED") return "danger";
  if (
    status === "PENDING_PAYMENT" ||
    status === "AWAITING_FINAL_PAYMENT" ||
    status === "INSPECTION_PENDING"
  ) {
    return "warning";
  }
  if (status === "ACTIVE" || status === "ACCEPTED" || status === "CONFIRMED" || status === "AWAITING_DELIVERY") {
    return "info";
  }
  return "neutral";
};

export const BusinessIncomingOrdersSection = ({
  kind,
  enabled = true,
}: BusinessIncomingOrdersSectionProps) => {
  const { items, isInitialLoading, isEmpty } = useMyMarketplaceOrders("supplier", kind, enabled);

  if (isInitialLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-36 w-full rounded-2xl" />
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="rounded-2xl bg-white/80 px-4 py-8 text-center ring-1 ring-black/[0.04]">
        <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Package className="size-5" />
        </span>
        <p className="mt-3 text-[13px] text-muted-foreground">قراردادی ندارید</p>
        <p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-muted-foreground/80">
          وقتی خریدار پیشنهاد شما را بپذیرد، قرارداد اینجا دیده می‌شود.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((order) => (
        <SupplierOrderCard key={`${kind}-${order.id}`} order={order} stack={kind} />
      ))}
    </div>
  );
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
  const detailHref = `/profile/orders/${order.id}?role=supplier&stack=${stack}`;

  return (
    <article className="rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm">
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusPill
          label={MARKETPLACE_ORDER_STATUS_LABELS[order.status] ?? order.status}
          tone={statusTone(order.status)}
        />
        <StatusPill
          label={order.mode === "ESCROW" ? "پرداخت امن" : "تماس مستقیم"}
          tone={order.mode === "ESCROW" ? "success" : "neutral"}
        />
      </div>

      <h3 className="mt-2 line-clamp-2 text-[14px] font-semibold leading-6 text-foreground">
        {order.requestTitle || `قرارداد #${order.id.toLocaleString("fa-IR")}`}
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
          <MetaRow icon={<Store className="size-3.5" />} label="طرف قرارداد" value={order.business.name} />
        ) : null}
        <MetaRow
          icon={<ShieldCheck className="size-3.5" />}
          label="شماره"
          value={`#${order.id.toLocaleString("fa-IR")}`}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button
          asChild
          variant="outline"
          className="h-10 rounded-xl text-[12px] font-semibold"
        >
          <Link href={`/profile/requests/${order.requestId}?from=business&stack=${stack}`}>
            جزئیات درخواست
          </Link>
        </Button>
        <Button asChild className="h-10 rounded-xl text-[12px] font-bold">
          <Link href={detailHref} className="inline-flex items-center justify-center gap-1">
            {needsDeliver ? "ثبت تحویل" : "مشاهده قرارداد"}
            <ChevronLeft className="size-3.5 opacity-80" />
          </Link>
        </Button>
      </div>
    </article>
  );
};
