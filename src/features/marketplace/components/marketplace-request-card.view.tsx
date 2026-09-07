"use client";

import Link from "next/link";
import {
  Calendar,
  Clock,
  Pin,
  Plus,
  Tag,
  Zap,
} from "lucide-react";

import { Image } from "@/components/app-image";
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
import { formatSupplyRequestType } from "@/features/marketplace/components/supply-request-form.shared";
import { marketplaceOrderStatusTone } from "@/features/marketplace/marketplace-order-status.utils";
import {
  formatMarketplaceDateTime,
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

export const requestKindLabel = (request: MarketplaceRequest) => {
  if (request.businessKind === "INPUTS") return "نهاده";
  if (request.businessKind === "EQUIPMENT") return "تجهیزات";
  return "محصول";
};

type StatusTone = MarketplaceRequestStatusTone;

export const StatusPill = ({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: StatusTone;
}) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold",
      tone === "success" &&
        "border-emerald-500/30 bg-emerald-50 text-emerald-700",
      tone === "warning" && "border-amber-500/30 bg-amber-50 text-amber-600",
      tone === "danger" && "border-rose-200 bg-rose-50 text-rose-700",
      tone === "info" && "border-sky-200 bg-sky-50 text-sky-700",
      tone === "neutral" && "border-slate-200 bg-slate-50 text-slate-600",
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
}) => (
  <span
    className={cn(
      "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold leading-none",
      tone === "success" &&
        "border-emerald-500/30 bg-emerald-50 text-emerald-700",
      tone === "warning" && "border-amber-500/30 bg-amber-50 text-amber-600",
      tone === "danger" && "border-rose-200 bg-rose-50 text-rose-700",
      tone === "info" && "border-sky-200 bg-sky-50 text-sky-700",
      tone === "neutral" && "border-slate-200 bg-slate-50 text-slate-600",
      unread && "ring-2 ring-primary/20",
    )}
  >
    <span
      className={cn(
        "size-1.5 shrink-0 rounded-full",
        tone === "success" && "bg-emerald-500",
        tone === "warning" && "bg-amber-500",
        tone === "danger" && "bg-rose-500",
        tone === "info" && "bg-sky-500",
        tone === "neutral" && "bg-slate-400",
        unread && "animate-pulse",
      )}
      aria-hidden
    />
    <span className="truncate">{label}</span>
  </span>
);

const RequestPromoBadge = ({ label }: { label: string }) => {
  const isPinned = label === "پین شده";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[9px] font-bold leading-none",
        isPinned
          ? "border-violet-200 bg-violet-50 text-violet-700"
          : "border-orange-200 bg-orange-50 text-orange-700",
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
  const description = request.description?.trim() || null;
  const imageUrl =
    resolveStorageUrl(request.referenceImagePath) ??
    resolveStorageUrl(request.supplierProduct?.coverImagePath);
  const categoryLabel =
    request.productType
      ? formatSupplyRequestType(
          request.businessKind === "INPUTS"
            ? "INPUTS"
            : request.businessKind === "EQUIPMENT"
              ? "EQUIPMENT"
              : "PRODUCT",
          request.productType,
        )
      : requestKindLabel(request);
  const expiresLabel = formatMarketplaceDateTime(
    request.expiresAt ?? request.deadlineAt,
  );
  const createdLabel = formatMarketplaceDateTime(request.createdAt);
  const party =
    mode === "inquiry-sent" ||
    (mode === "outgoing" && request.visibility === "DIRECT")
      ? request.targetBusiness?.name
      : null;
  const proposalsLabel =
    mode === "outgoing" && (request.proposalsCount ?? 0) > 0
      ? `${(request.proposalsCount ?? 0).toLocaleString("fa-IR")} پیشنهاد`
      : null;

  const statusLabel = marketplaceRequestCardStatusLabel(request);
  const statusTone = marketplaceRequestCardStatusTone(request);
  const promoLabel =
    mode === "incoming" ? getActiveRequestPromoLabel(request) : null;

  const shellClass = cn(
    "relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow",
    unread && "border-emerald-200/80 ring-1 ring-emerald-500/15",
    mode === "incoming" ? "hover:shadow-md" : "hover:shadow-md active:scale-[0.99]",
  );

  const content = (
    <>
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
          <Tag className="size-3.5 text-slate-400" aria-hidden />
          <span className="max-w-[10rem] truncate">{categoryLabel}</span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {promoLabel ? <RequestPromoBadge label={promoLabel} /> : null}
          {proposalsLabel ? (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
              {proposalsLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mb-3.5 flex items-center gap-3">
        {imageUrl ? (
          <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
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
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 text-[11px] font-bold text-slate-500 shadow-sm">
            {requestKindLabel(request)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="mb-0.5 line-clamp-2 text-base font-extrabold leading-snug text-slate-900">
            {title}
          </h3>
          {description ? (
            <p className="line-clamp-2 text-xs font-medium leading-relaxed text-slate-500">
              {description}
            </p>
          ) : party ? (
            <p className="text-xs font-medium text-slate-500">{party}</p>
          ) : null}
        </div>
      </div>

      {(quantity || statusLabel) && (
        <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 text-xs font-semibold text-emerald-700">
              {request.kind === "PRICE_INQUIRY" ? "استعلام:" : "مقدار مورد نیاز:"}
            </span>
            <span className="truncate text-sm font-extrabold text-emerald-700">
              {quantity ?? "—"}
            </span>
          </div>
          <RequestStatusBadge
            label={statusLabel}
            tone={statusTone}
            unread={unread}
          />
        </div>
      )}

      {(expiresLabel || createdLabel) && (
        <div className="mb-4 flex flex-col gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 text-xs">
          {expiresLabel ? (
            <div className="flex items-center justify-between gap-2 text-slate-600">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Clock className="size-3.5 text-amber-500" aria-hidden />
                <span className="font-medium">مهلت پیشنهاد:</span>
              </div>
              <span className="text-left font-bold text-slate-800">
                {expiresLabel}
              </span>
            </div>
          ) : null}
          {createdLabel ? (
            <div className="flex items-center justify-between gap-2 text-slate-600">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Calendar className="size-3.5 text-slate-400" aria-hidden />
                <span className="font-medium">تاریخ ثبت:</span>
              </div>
              <span className="text-left font-bold text-slate-800">
                {createdLabel}
              </span>
            </div>
          ) : null}
        </div>
      )}
    </>
  );

  if (mode === "incoming" && onOpenDetails && onPropose) {
    return (
      <article className={shellClass}>
        {content}
        <div className="grid grid-cols-5 gap-2.5 pt-0.5">
          <Button
            type="button"
            className="col-span-3 h-auto rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
            onClick={onPropose}
          >
            <Plus className="size-4" strokeWidth={2.5} />
            پیشنهاد تأمین
          </Button>
          <Button
            type="button"
            variant="outline"
            className="col-span-2 h-auto rounded-xl border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            onClick={onOpenDetails}
          >
            جزئیات
          </Button>
        </div>
      </article>
    );
  }

  return (
    <Link href={href} className={cn(shellClass, "block")}>
      {content}
    </Link>
  );
};
