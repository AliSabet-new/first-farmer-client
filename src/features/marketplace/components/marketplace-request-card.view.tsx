"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import type {
  MarketplaceOrder,
  MarketplaceOrderStatus,
  MarketplaceRequest,
} from "@/features/businesses/types";
import {
  MARKETPLACE_ORDER_STATUS_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { marketplaceOrderStatusTone } from "@/features/marketplace/marketplace-order-status.utils";
import {
  formatMarketplaceDate,
  isMarketplaceRequestExpired,
} from "@/features/marketplace/marketplace-request.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

const isPromotionActive = (
  request: MarketplaceRequest,
  tier: "QUICK" | "PINNED",
) => {
  if (request.promotionTier !== tier) return false;
  const until = tier === "PINNED" ? request.pinUntil : request.quickUntil;
  if (!until) return false;
  return new Date(until).getTime() > Date.now();
};

export const formatRequestQuantity = (request: MarketplaceRequest) => {
  if (request.quantity == null || request.quantity === "") return null;
  const amount = Number(request.quantity).toLocaleString("fa-IR");
  const unit = request.unit ? PRICE_UNIT_LABELS[request.unit] ?? request.unit : "";
  return unit ? `${amount} ${unit}` : amount;
};

export const requestKindLabel = (request: MarketplaceRequest) =>
  request.businessKind === "INPUTS" ? "نهاده" : "محصول";

type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";

export const StatusPill = ({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: StatusTone;
}) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold",
      tone === "success" && "bg-emerald-500/12 text-emerald-800",
      tone === "warning" && "bg-amber-500/15 text-amber-900",
      tone === "danger" && "bg-destructive/10 text-destructive",
      tone === "info" && "bg-sky-500/12 text-sky-800",
      tone === "neutral" && "bg-muted text-muted-foreground",
    )}
  >
    {label}
  </span>
);

/** Order cards: status + escrow only (no contact-mode or stack/kind chips). */
export const OrderContractBadges = ({
  status,
  mode,
}: {
  status: MarketplaceOrderStatus | string;
  mode?: MarketplaceOrder["mode"] | string | null;
}) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <StatusPill
      label={
        MARKETPLACE_ORDER_STATUS_LABELS[status as MarketplaceOrderStatus] ?? status
      }
      tone={marketplaceOrderStatusTone(status)}
    />
    {mode === "ESCROW" ? <StatusPill label="پرداخت امن" tone="success" /> : null}
  </div>
);

export const MetaRow = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex items-start gap-2 text-[12px] leading-5">
    <span className="mt-0.5 shrink-0 text-muted-foreground/70">{icon}</span>
    <span className="min-w-0 flex-1">
      <span className="text-muted-foreground">{label}: </span>
      <span className="font-medium text-foreground">{value}</span>
    </span>
  </div>
);

const requestStatusTone = (
  request: MarketplaceRequest,
  expired: boolean,
): StatusTone => {
  if (expired && request.status === "OPEN") return "danger";
  if (request.kind === "PRICE_INQUIRY") {
    if (
      request.status === "CLOSED" ||
      (request.proposals?.length ?? 0) > 0 ||
      (request.proposalsCount ?? 0) > 0
    ) {
      return "success";
    }
    if (request.status === "OPEN") return "warning";
    if (request.status === "CANCELLED") return "danger";
  }
  if (request.status === "CLOSED" || request.status === "FULFILLED" || request.status === "ORDERED") {
    return "success";
  }
  if (request.status === "CANCELLED" || request.status === "EXPIRED") return "danger";
  if (request.approvalStatus === "PENDING" || request.status === "PENDING_ADMIN") return "warning";
  if (request.approvalStatus === "REJECTED") return "danger";
  return "info";
};

const requestStatusLabel = (request: MarketplaceRequest, expired: boolean) => {
  if (expired || request.status === "EXPIRED") return "منقضی";
  if (request.status === "ORDERED" || request.status === "FULFILLED") return "تکمیل شده";
  if (request.kind === "PRICE_INQUIRY") {
    if (
      request.status === "CLOSED" ||
      (request.proposals?.length ?? 0) > 0 ||
      (request.proposalsCount ?? 0) > 0
    ) {
      return "پاسخ‌داده‌شده";
    }
    if (request.status === "CANCELLED") return "حذف‌شده";
    if (request.status === "OPEN") return "منتظر پاسخ";
  }
  return (
    MARKETPLACE_REQUEST_STATUS_LABELS[request.status] ??
    (request.status === "PENDING_ADMIN" ? "در حال بررسی" : "نامشخص")
  );
};

type MarketplaceRequestCardProps = {
  request: MarketplaceRequest;
  href: string;
  /** Buyer sent / supplier received / outgoing RFP / incoming RFP */
  mode: "inquiry-sent" | "inquiry-received" | "outgoing" | "incoming";
  unread?: boolean;
  onOpenDetails?: () => void;
  onPropose?: () => void;
};

export const MarketplaceRequestCard = ({
  request,
  href,
  mode,
  unread = false,
  onOpenDetails,
  onPropose,
}: MarketplaceRequestCardProps) => {
  const expired =
    request.status === "EXPIRED" ||
    isMarketplaceRequestExpired(request.expiresAt ?? request.deadlineAt);
  const quantity = formatRequestQuantity(request);
  const title = request.supplierProduct?.title ?? request.title;
  const imageUrl =
    resolveStorageUrl(request.referenceImagePath) ??
    resolveStorageUrl(request.supplierProduct?.coverImagePath);
  const location = [request.cityName, request.provinceName].filter(Boolean).join("، ") || null;
  const expiresLabel = formatMarketplaceDate(request.expiresAt ?? request.deadlineAt);
  const party =
    mode === "inquiry-sent" || (mode === "outgoing" && request.visibility === "DIRECT")
      ? request.targetBusiness?.name
      : null;
  const proposalsLabel =
    mode === "outgoing" && (request.proposalsCount ?? 0) > 0
      ? `${(request.proposalsCount ?? 0).toLocaleString("fa-IR")} پیشنهاد`
      : null;
  const promoLabel = isPromotionActive(request, "PINNED")
    ? "پین"
    : isPromotionActive(request, "QUICK")
      ? "فوری"
      : null;

  // Inbox is OPEN-only — status/kind badges add noise. Outgoing/inquiry keep one status.
  const showStatus = mode !== "incoming";
  const showKindChip = mode === "outgoing" && request.businessKind === "INPUTS";
  const statusLabel = showStatus ? requestStatusLabel(request, expired) : null;
  const statusTone = showStatus ? requestStatusTone(request, expired) : "neutral";

  const metaBits = [
    quantity,
    location && mode === "incoming" ? location : null,
    expiresLabel && mode === "incoming" ? `تا ${expiresLabel}` : null,
    proposalsLabel,
    party,
    showKindChip ? "نهاده" : null,
  ].filter(Boolean) as string[];

  const body = (
    <div className="flex items-start gap-3">
      {imageUrl ? (
        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
          <Image src={imageUrl} alt="" fill className="object-cover" sizes="56px" unoptimized />
        </div>
      ) : (
        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-muted/80 text-[11px] font-semibold text-muted-foreground">
          {request.businessKind === "INPUTS" ? "نهاده" : "محصول"}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {unread ? (
            <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="خوانده‌نشده" />
          ) : null}
          {statusLabel ? <StatusPill label={statusLabel} tone={statusTone} /> : null}
          {promoLabel ? (
            <StatusPill label={promoLabel} tone={promoLabel === "پین" ? "warning" : "info"} />
          ) : null}
        </div>

        <h3
          className={cn(
            "line-clamp-2 text-[14px] leading-6 text-foreground",
            statusLabel || promoLabel || unread ? "mt-1.5" : "mt-0.5",
            unread ? "font-bold" : "font-semibold",
          )}
        >
          {title}
        </h3>

        {metaBits.length > 0 ? (
          <p className="mt-1.5 line-clamp-1 text-[11px] leading-5 text-muted-foreground">
            {metaBits.join(" · ")}
          </p>
        ) : null}
      </div>

      {mode !== "incoming" ? (
        <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted/70 text-muted-foreground">
          <ChevronLeft className="size-3.5" />
        </span>
      ) : null}
    </div>
  );

  const shellClass = cn(
    "rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm",
    unread && "border-primary/25 bg-primary/[0.02] ring-1 ring-primary/15",
  );

  if (mode === "incoming" && onOpenDetails && onPropose) {
    return (
      <article className={shellClass}>
        {body}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-9 rounded-xl text-[12px] font-semibold"
            onClick={onOpenDetails}
          >
            جزئیات
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-9 rounded-xl text-[12px] font-bold"
            onClick={onPropose}
          >
            پیشنهاد تأمین
          </Button>
        </div>
      </article>
    );
  }

  return (
    <Link
      href={href}
      className={cn(shellClass, "block transition hover:border-border hover:bg-muted/20 active:scale-[0.99]")}
    >
      {body}
    </Link>
  );
};
