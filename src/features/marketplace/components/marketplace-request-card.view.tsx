"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Pin, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import type {
  MarketplaceOrder,
  MarketplaceOrderStatus,
  MarketplaceRequest,
} from "@/features/businesses/types";
import {
  MARKETPLACE_ORDER_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { marketplaceOrderStatusTone } from "@/features/marketplace/marketplace-order-status.utils";
import {
  formatMarketplaceDate,
  getActiveRequestPromoLabel,
  marketplaceRequestCardStatusLabel,
  marketplaceRequestCardStatusTone,
  type MarketplaceRequestStatusTone,
} from "@/features/marketplace/marketplace-request.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

export const formatRequestQuantity = (request: MarketplaceRequest) => {
  if (request.quantity == null || request.quantity === "") return null;
  const amount = Number(request.quantity).toLocaleString("fa-IR");
  const unit = request.unit
    ? (PRICE_UNIT_LABELS[request.unit] ?? request.unit)
    : "";
  return unit ? `${amount} ${unit}` : amount;
};

export const requestKindLabel = (request: MarketplaceRequest) =>
  request.businessKind === "INPUTS" ? "نهاده" : "محصول";

type StatusTone = MarketplaceRequestStatusTone;

const STATUS_TONE_STYLES: Record<
  StatusTone,
  { shell: string; dot: string; glow: string }
> = {
  success: {
    shell:
      "border-emerald-200/90 bg-gradient-to-l from-emerald-50/95 via-white to-emerald-50/40 text-emerald-800",
    dot: "bg-emerald-500",
    glow: "shadow-[0_0_0_3px_rgba(16,185,129,0.14)]",
  },
  warning: {
    shell:
      "border-amber-200/90 bg-gradient-to-l from-amber-50/95 via-white to-amber-50/40 text-amber-900",
    dot: "bg-amber-500",
    glow: "shadow-[0_0_0_3px_rgba(245,158,11,0.14)]",
  },
  danger: {
    shell:
      "border-rose-200/90 bg-gradient-to-l from-rose-50/95 via-white to-rose-50/40 text-rose-700",
    dot: "bg-rose-500",
    glow: "shadow-[0_0_0_3px_rgba(244,63,94,0.12)]",
  },
  info: {
    shell:
      "border-sky-200/90 bg-gradient-to-l from-sky-50/95 via-white to-sky-50/40 text-sky-800",
    dot: "bg-sky-500",
    glow: "shadow-[0_0_0_3px_rgba(14,165,233,0.12)]",
  },
  neutral: {
    shell:
      "border-border/80 bg-gradient-to-l from-muted/70 via-card to-muted/30 text-muted-foreground",
    dot: "bg-muted-foreground/50",
    glow: "shadow-[0_1px_2px_rgba(15,23,42,0.05)]",
  },
};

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

export const RequestStatusBadge = ({
  label,
  tone = "neutral",
  unread = false,
}: {
  label: string;
  tone?: StatusTone;
  unread?: boolean;
}) => {
  const styles = STATUS_TONE_STYLES[tone];

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold leading-none backdrop-blur-sm",
        styles.shell,
        styles.glow,
        unread && "ring-2 ring-primary/20",
      )}
    >
      <span
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          styles.dot,
          unread && "animate-pulse shadow-[0_0_8px_currentColor]",
        )}
        aria-hidden
      />
      <span className="truncate">{label}</span>
    </span>
  );
};

const RequestPromoBadge = ({ label }: { label: string }) => {
  const isPinned = label === "پین شده";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[9px] font-bold leading-none",
        isPinned
          ? "border-violet-200/90 bg-gradient-to-l from-violet-50 to-white text-violet-700 shadow-[0_0_0_3px_rgba(139,92,246,0.1)]"
          : "border-orange-200/90 bg-gradient-to-l from-orange-50 to-white text-orange-700 shadow-[0_0_0_3px_rgba(249,115,22,0.1)]",
      )}
    >
      {isPinned ? <Pin className="size-2.5" /> : <Zap className="size-2.5" />}
      {label}
    </span>
  );
};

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
        MARKETPLACE_ORDER_STATUS_LABELS[status as MarketplaceOrderStatus] ??
        status
      }
      tone={marketplaceOrderStatusTone(status)}
    />
    {mode === "ESCROW" ? (
      <StatusPill label="پرداخت امن" tone="success" />
    ) : null}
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
  const quantity = formatRequestQuantity(request);
  const title = request.supplierProduct?.title ?? request.title;
  const imageUrl =
    resolveStorageUrl(request.referenceImagePath) ??
    resolveStorageUrl(request.supplierProduct?.coverImagePath);
  const location =
    [request.cityName, request.provinceName].filter(Boolean).join("، ") || null;
  const expiresLabel = formatMarketplaceDate(
    request.expiresAt ?? request.deadlineAt,
  );
  const party =
    mode === "inquiry-sent" ||
    (mode === "outgoing" && request.visibility === "DIRECT")
      ? request.targetBusiness?.name
      : null;
  const proposalsLabel =
    mode === "outgoing" && (request.proposalsCount ?? 0) > 0
      ? `${(request.proposalsCount ?? 0).toLocaleString("fa-IR")} پیشنهاد`
      : null;

  const showKindChip = mode === "outgoing" && request.businessKind === "INPUTS";
  const statusLabel = marketplaceRequestCardStatusLabel(request);
  const statusTone = marketplaceRequestCardStatusTone(request);
  const promoLabel =
    mode === "incoming" ? getActiveRequestPromoLabel(request) : null;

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
        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-black/5">
          <Image
            src={imageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="56px"
            unoptimized
          />
        </div>
      ) : (
        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-muted/80 text-[11px] font-semibold text-muted-foreground ring-1 ring-black/5">
          {request.businessKind === "INPUTS" ? "نهاده" : "محصول"}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <RequestStatusBadge
            label={statusLabel}
            tone={statusTone}
            unread={unread}
          />
          {promoLabel ? <RequestPromoBadge label={promoLabel} /> : null}
        </div>

        <h3
          className={cn(
            "mt-2 line-clamp-2 text-[14px] leading-6 text-foreground",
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
      className={cn(
        shellClass,
        "block transition hover:border-border hover:bg-muted/20 active:scale-[0.99]",
      )}
    >
      {body}
    </Link>
  );
};
