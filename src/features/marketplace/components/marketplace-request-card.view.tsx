"use client";

import Link from "next/link";
import {
  CalendarClock,
  ChevronLeft,
  MapPin,
  Package,
  Store,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { MarketplaceRequest } from "@/features/businesses/types";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_REQUEST_APPROVAL_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { formatSupplyRequestType } from "@/features/marketplace/components/supply-request-form.shared";
import {
  formatMarketplaceDate,
  isMarketplaceRequestExpired,
} from "@/features/marketplace/marketplace-request.utils";
import { cn } from "@/lib/utils";

const isPromotionActive = (
  request: MarketplaceRequest,
  tier: "QUICK" | "PINNED",
) => {
  if (request.promotionTier !== tier) return false;
  const until =
    tier === "PINNED"
      ? request.pinUntil
      : request.quickUntil;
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
    MARKETPLACE_REQUEST_APPROVAL_LABELS[request.approvalStatus ?? "PENDING"]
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

const outgoingActionLabel = (request: MarketplaceRequest) => {
  if (request.status === "CANCELLED") return "مشاهده جزئیات ←";
  return "مشاهده و مدیریت ←";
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
  const location = [request.provinceName, request.cityName].filter(Boolean).join("، ");
  const title = request.supplierProduct?.title ?? request.title;
  const typeLabel =
    request.kind === "PRICE_INQUIRY"
      ? null
      : formatSupplyRequestType(request.businessKind, request.productType);
  const inquiryAnswered =
    request.kind === "PRICE_INQUIRY" &&
    (request.status === "CLOSED" ||
      (request.proposals?.length ?? 0) > 0 ||
      (request.proposalsCount ?? 0) > 0);

  const secondaryParty =
    mode === "inquiry-sent" || mode === "outgoing"
      ? request.targetBusiness?.name
      : mode === "inquiry-received"
        ? request.targetBusiness?.name
        : null;

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {unread ? (
              <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="خوانده‌نشده" />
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
            {typeLabel ? <StatusPill label={typeLabel} tone="neutral" /> : null}
          </div>
          <h3
            className={cn(
              "mt-2 line-clamp-2 text-[14px] leading-6 text-foreground",
              unread ? "font-bold" : "font-semibold",
            )}
          >
            {title}
          </h3>
        </div>
        {mode === "inquiry-sent" || mode === "inquiry-received" || mode === "outgoing" ? (
          <ChevronLeft className="mt-1 size-4 shrink-0 text-muted-foreground/50" />
        ) : null}
      </div>

      <div className="mt-3 space-y-1.5 rounded-xl bg-muted/40 px-3 py-2.5">
        {quantity ? (
          <MetaRow icon={<Package className="size-3.5" />} label="مقدار" value={quantity} />
        ) : null}
        {secondaryParty ? (
          <MetaRow icon={<Store className="size-3.5" />} label="تأمین‌کننده" value={secondaryParty} />
        ) : null}
        {location ? (
          <MetaRow icon={<MapPin className="size-3.5" />} label="محل" value={location} />
        ) : null}
        {request.deliveryMode ? (
          <MetaRow
            icon={<CalendarClock className="size-3.5" />}
            label="تحویل"
            value={MARKETPLACE_DELIVERY_MODE_LABELS[request.deliveryMode]}
          />
        ) : null}
        {formatMarketplaceDate(request.createdAt) ? (
          <MetaRow
            icon={<CalendarClock className="size-3.5" />}
            label={mode.startsWith("inquiry") ? "تاریخ استعلام" : "تاریخ ثبت"}
            value={formatMarketplaceDate(request.createdAt) ?? ""}
          />
        ) : null}
        {request.status === "OPEN" && formatMarketplaceDate(request.expiresAt) ? (
          <MetaRow
            icon={<CalendarClock className="size-3.5" />}
            label="مهلت"
            value={`تا ${formatMarketplaceDate(request.expiresAt)}`}
          />
        ) : null}
        {request.proposalsCount != null && mode === "outgoing" ? (
          <MetaRow
            icon={<Package className="size-3.5" />}
            label="پیشنهادها"
            value={`${request.proposalsCount.toLocaleString("fa-IR")} مورد`}
          />
        ) : null}
        {request.description?.trim() && mode.startsWith("inquiry") ? (
          <p className="line-clamp-2 border-t border-border/50 pt-2 text-[11px] leading-5 text-muted-foreground">
            {request.description.trim()}
          </p>
        ) : null}
      </div>
    </>
  );

  if (mode === "incoming" && onOpenDetails && onPropose) {
    return (
      <article
        className={cn(
          "rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm",
          unread && "ring-1 ring-primary/25",
        )}
      >
        {body}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-10 rounded-xl text-[12px] font-semibold"
            onClick={onOpenDetails}
          >
            مشاهده جزئیات
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-10 rounded-xl text-[12px] font-semibold"
            onClick={onPropose}
          >
            پیشنهاد تامین
          </Button>
        </div>
      </article>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "block rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm transition active:scale-[0.99]",
        unread && "ring-1 ring-primary/25",
      )}
    >
      {body}
      <p className="mt-3 text-center text-[11px] font-semibold text-primary">
        {mode === "inquiry-received"
          ? inquiryAnswered
            ? "مشاهده وضعیت ←"
            : "پاسخ دادن ←"
          : mode === "inquiry-sent"
            ? "مشاهده وضعیت ←"
            : outgoingActionLabel(request)}
      </p>
    </Link>
  );
};
