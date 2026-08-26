"use client";

import Link from "next/link";
import { ChevronLeft, Package, ShieldCheck, Wallet } from "lucide-react";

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
import { marketplaceOrderStatusTone } from "@/features/marketplace/marketplace-order-status.utils";
import {
  buildContractDetailHref,
  buildRequestDetailHref,
} from "@/features/marketplace/marketplace-urls.utils";

type BusinessIncomingOrdersSectionProps = {
  kind: BusinessKind;
  enabled?: boolean;
};

export const BusinessIncomingOrdersSection = ({
  kind,
  enabled = true,
}: BusinessIncomingOrdersSectionProps) => {
  const { items, isInitialLoading, isEmpty } = useMyMarketplaceOrders("supplier", kind, enabled);

  if (isInitialLoading) {
    return (
      <div className="space-y-2.5">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-36 w-full rounded-2xl" />
      </div>
    );
  }

  if (isEmpty) {
    return (
      <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <Package className="size-7" />
        </span>
        <h2 className="mt-4 text-[15px] font-bold text-foreground">قراردادی ندارید</h2>
        <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
          وقتی پیشنهاد شما پذیرفته شود، قرارداد اینجا دیده می‌شود.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-2.5">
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
  const detailHref = buildContractDetailHref(order.id, { role: "supplier", stack });
  const requestHref = buildRequestDetailHref(order.requestId, {
    stack,
    from: "business",
    fromTab: "contracts",
  });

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
          <Link href={detailHref} className="inline-flex items-center justify-center gap-1">
            {needsDeliver ? "ثبت تحویل" : "مشاهده قرارداد"}
            <ChevronLeft className="size-3.5 opacity-80" />
          </Link>
        </Button>
      </div>
    </article>
  );
};
