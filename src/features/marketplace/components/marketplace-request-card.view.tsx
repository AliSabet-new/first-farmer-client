"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { MarketplaceRequest } from "@/features/businesses/types";
import {
  MARKETPLACE_REQUEST_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { isMarketplaceRequestExpired } from "@/features/marketplace/marketplace-request.utils";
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

const MetaChip = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex max-w-full truncate rounded-lg bg-muted/70 px-2 py-1 text-[11px] font-medium text-muted-foreground">
    {children}
  </span>
);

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
  const party =
    mode === "inquiry-sent" || mode === "outgoing"
      ? request.targetBusiness?.name
      : null;
  const proposalsLabel =
    mode === "outgoing" && request.proposalsCount != null
      ? `${request.proposalsCount.toLocaleString("fa-IR")} پیشنهاد`
      : null;
  const hasMeta = Boolean(quantity || proposalsLabel || party);

  const body = (
    <div className="flex items-start gap-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {unread ? (
            <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="خوانده‌نشده" />
          ) : null}
          <StatusPill
            label={requestStatusLabel(request, expired)}
            tone={requestStatusTone(request, expired)}
          />
          {isPromotionActive(request, "PINNED") ? (
            <StatusPill label="پین" tone="warning" />
          ) : isPromotionActive(request, "QUICK") ? (
            <StatusPill label="فوری" tone="info" />
          ) : null}
          <StatusPill label={requestKindLabel(request)} tone="neutral" />
        </div>

        <h3
          className={cn(
            "mt-2 line-clamp-2 text-[14px] leading-6 text-foreground",
            unread ? "font-bold" : "font-semibold",
          )}
        >
          {title}
        </h3>

        {hasMeta ? (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {quantity ? <MetaChip>{quantity}</MetaChip> : null}
            {proposalsLabel ? <MetaChip>{proposalsLabel}</MetaChip> : null}
            {party ? <MetaChip>{party}</MetaChip> : null}
          </div>
        ) : null}
      </div>

      {mode !== "incoming" ? (
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted/70 text-muted-foreground">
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
