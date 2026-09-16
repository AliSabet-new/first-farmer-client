"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Calendar,
  Clock,
  Loader2,
  MapPin,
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
import { useCancelMarketplaceRequest } from "@/features/marketplace/api/use-marketplace.api";
import { formatSupplyRequestType } from "@/features/marketplace/components/supply-request-form.shared";
import { marketplaceOrderStatusTone } from "@/features/marketplace/marketplace-order-status.utils";
import {
  formatMarketplaceDateTime,
  formatMarketplaceQuantity,
  getActiveRequestPromoLabel,
  getSupplyAcceptedQuantity,
  getSupplyFulfillmentProgress,
  getSupplyRemainingQuantity,
  isPriceInquiryRequest,
  marketplaceRequestCardStatusLabel,
  marketplaceRequestCardStatusTone,
  resolveSupplyFulfillmentPhase,
  type MarketplaceRequestStatusTone,
} from "@/features/marketplace/marketplace-request.utils";
import { parseSupplyStack } from "@/features/marketplace/marketplace-urls.utils";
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
  /** History: open create form prefilled from this request. */
  againHref?: string | null;
  /** Active outgoing: show cancel control on the card. */
  showCancel?: boolean;
};

export const MarketplaceRequestCard = ({
  request,
  href,
  mode,
  unread = false,
  onOpenDetails,
  onPropose,
  againHref,
  showCancel = false,
}: MarketplaceRequestCardProps) => {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const stack = parseSupplyStack(request.businessKind);
  const cancelRequest = useCancelMarketplaceRequest(request.id, stack);
  const isInquiry = isPriceInquiryRequest(request);
  const canCancel =
    showCancel &&
    mode === "outgoing" &&
    !isInquiry &&
    request.status === "OPEN";
  const quantity = formatRequestQuantity(request);
  const titlePrefix = isInquiry ? "استعلام قیمت" : "درخواست تأمین";
  const title = request.supplierProduct?.title ?? request.title;
  const displayTitle = title
    ? `${titlePrefix} ${title}`
    : titlePrefix;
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
  const locationLabel =
    request.locationLabel?.trim() ||
    [request.cityName, request.provinceName].filter(Boolean).join("، ") ||
    null;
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
  const fulfillmentPhase = !isInquiry
    ? resolveSupplyFulfillmentPhase(request)
    : null;
  const unitLabel = request.unit
    ? (PRICE_UNIT_LABELS[request.unit] ?? request.unit)
    : "";
  const acceptedQty = getSupplyAcceptedQuantity(request);
  const remainingQty = getSupplyRemainingQuantity(request);
  const progressPct = getSupplyFulfillmentProgress(request);
  const showFulfillmentStrip =
    !isInquiry &&
    Boolean(quantity) &&
    (fulfillmentPhase === "AWAITING" ||
      fulfillmentPhase === "IN_PROGRESS" ||
      fulfillmentPhase === "COMPLETED");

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
            {displayTitle}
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
        <div
          className={cn(
            "mb-3 flex items-center justify-between gap-2 rounded-2xl border p-3",
            fulfillmentPhase === "IN_PROGRESS"
              ? "border-sky-100 bg-sky-50/70"
              : fulfillmentPhase === "COMPLETED"
                ? "border-emerald-100 bg-emerald-50/70"
                : "border-emerald-100 bg-emerald-50/60",
          )}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className={cn(
                "shrink-0 text-xs font-semibold",
                fulfillmentPhase === "IN_PROGRESS"
                  ? "text-sky-700"
                  : fulfillmentPhase === "COMPLETED"
                    ? "text-emerald-700"
                    : "text-emerald-700",
              )}
            >
              {isInquiry
                ? "استعلام:"
                : mode === "incoming"
                  ? request.unit === "KG"
                    ? "وزن مورد نیاز:"
                    : "مقدار مورد نیاز:"
                  : showFulfillmentStrip
                    ? "مقدار کل مورد نیاز:"
                    : "مقدار مورد نیاز:"}
            </span>
            <span
              className={cn(
                "truncate text-sm font-extrabold",
                fulfillmentPhase === "IN_PROGRESS"
                  ? "text-sky-800"
                  : "text-emerald-700",
              )}
            >
              {quantity ?? "—"}
            </span>
          </div>
          <span
            className={cn(
              "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold",
              statusTone === "success" &&
                "border-emerald-500/30 bg-emerald-50 text-emerald-700",
              statusTone === "warning" &&
                "border-amber-500/30 bg-amber-50 text-amber-600",
              statusTone === "danger" &&
                "border-rose-200 bg-rose-50 text-rose-700",
              statusTone === "info" &&
                "border-sky-200 bg-sky-50 text-sky-700",
              statusTone === "neutral" &&
                "border-slate-200 bg-slate-50 text-slate-600",
              unread && "ring-2 ring-emerald-500/20",
            )}
          >
            {statusLabel}
          </span>
        </div>
      )}

      {showFulfillmentStrip && fulfillmentPhase !== "AWAITING" ? (
        <div className="mb-3 space-y-1.5 rounded-2xl border border-slate-100 bg-slate-50/60 px-3 py-2.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                fulfillmentPhase === "COMPLETED"
                  ? "bg-emerald-600"
                  : "bg-sky-500",
              )}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold">
            <span className="text-slate-600">
              {fulfillmentPhase === "COMPLETED"
                ? "کاملاً تأمین شد"
                : `${formatMarketplaceQuantity(acceptedQty, unitLabel)} تأمین‌شده`}
            </span>
            {fulfillmentPhase !== "COMPLETED" && remainingQty > 0 ? (
              <span className="text-slate-500">
                باقی {formatMarketplaceQuantity(remainingQty, unitLabel)}
              </span>
            ) : (
              <span className="tabular-nums text-slate-500">
                {progressPct.toLocaleString("fa-IR")}٪
              </span>
            )}
          </div>
        </div>
      ) : null}

      {locationLabel && mode !== "incoming" ? (
        <div className="mb-3 flex items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-600">
          <MapPin className="size-3.5 shrink-0 text-emerald-600" aria-hidden />
          <span className="min-w-0 truncate">
            <span className="font-medium text-slate-500">محل تحویل: </span>
            <span className="font-bold text-slate-800">{locationLabel}</span>
          </span>
        </div>
      ) : null}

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

  if (mode === "incoming" && onOpenDetails) {
    const canPropose = Boolean(onPropose) && !request.hasMyPendingBid;
    return (
      <article className={shellClass}>
        {content}
        {request.hasMyPendingBid ? (
          <p className="mb-2 rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-center text-[11px] font-medium leading-5 text-amber-900">
            پیشنهاد شما در انتظار تأیید خریدار است
          </p>
        ) : null}
        <div
          className={cn(
            "grid gap-2.5 pt-0.5",
            canPropose ? "grid-cols-5" : "grid-cols-1",
          )}
        >
          {canPropose ? (
            <Button
              type="button"
              className="col-span-3 h-auto rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
              onClick={onPropose}
            >
              <Plus className="size-4" strokeWidth={2.5} />
              پیشنهاد تأمین
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className={cn(
              "h-auto rounded-xl border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50",
              canPropose ? "col-span-2" : "w-full",
            )}
            onClick={onOpenDetails}
          >
            جزئیات
          </Button>
        </div>
      </article>
    );
  }

  if (againHref || canCancel) {
    const cancelLabel =
      acceptedQty > 0 ? "بستن باقی‌مانده درخواست" : "لغو درخواست";
    return (
      <article className={shellClass}>
        <Link href={href} className="block">
          {content}
        </Link>
        {againHref ? (
          <Button
            asChild
            variant="outline"
            className="mt-1 h-auto w-full rounded-xl border-emerald-200 bg-emerald-50/70 py-3 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
          >
            <Link href={againHref}>درخواست مجدد</Link>
          </Button>
        ) : null}
        {canCancel ? (
          confirmCancel ? (
            <div className="mt-3 space-y-3 rounded-xl border border-rose-100 bg-rose-50/60 p-3">
              <p className="text-[12px] leading-5 text-rose-900/90">
                {acceptedQty > 0 ? (
                  <>
                    بخشی از این درخواست (
                    <strong className="font-bold">
                      {formatMarketplaceQuantity(acceptedQty, unitLabel)}
                    </strong>
                    ) قبلاً تأمین شده. با بستن باقی‌مانده، پیشنهادهای جدید
                    پذیرفته نمی‌شوند؛ سفارش‌های قبلی پابرجا می‌مانند.
                  </>
                ) : (
                  "مطمئن هستید؟ بعد از لغو، پیشنهاد جدید پذیرفته نمی‌شود."
                )}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 bg-white"
                  disabled={cancelRequest.isPending}
                  onClick={() => setConfirmCancel(false)}
                >
                  انصراف
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  className="flex-1"
                  disabled={cancelRequest.isPending}
                  onClick={() =>
                    cancelRequest.mutate(undefined, {
                      onSuccess: () => setConfirmCancel(false),
                    })
                  }
                >
                  {cancelRequest.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : null}
                  {acceptedQty > 0 ? "تأیید بستن" : "تأیید لغو"}
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="mt-2 w-full py-2 text-[13px] font-medium text-rose-600"
              onClick={() => setConfirmCancel(true)}
            >
              {cancelLabel}
            </button>
          )
        ) : null}
      </article>
    );
  }

  return (
    <Link href={href} className={cn(shellClass, "block")}>
      {content}
    </Link>
  );
};
