"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarClock,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  Package,
  Store,
  Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import type {
  MarketplaceProposalStatus,
  MarketplaceRequestStatus,
  PriceUnit,
} from "@/features/businesses/types";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_PRICE_PREFERENCE_LABELS,
  formatPrice,
  MARKETPLACE_PROPOSAL_STATUS_LABELS,
  MARKETPLACE_REQUEST_APPROVAL_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  MARKETPLACE_VISIBILITY_LABELS,
  PRICE_UNIT_LABELS,
  SUPPLIER_ROLE_LABELS,
  categoriesOccupiedByBusiness,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { CreateProposalSheet } from "@/features/marketplace/create-proposal-sheet.view";
import {
  MetaRow,
  StatusPill,
  requestKindLabel,
} from "@/features/marketplace/components/marketplace-request-card.view";
import { formatSupplyRequestType } from "@/features/marketplace/components/supply-request-form.shared";
import {
  useAcceptProposal,
  useCancelMarketplaceRequest,
  useDeletePriceInquiry,
  useMarketplaceRequestDetail,
} from "@/features/marketplace/api/use-marketplace.api";
import { buildDirectSupplyRequestHref } from "@/features/businesses/utils/business-product-card.utils";
import { buildBusinessManageHref } from "@/features/businesses/business-kind";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  canAcceptMarketplaceProposal,
  formatMarketplaceDate,
  formatMarketplaceDateTime,
  formatMarketplaceQuantity,
  isMarketplaceRequestExpired,
  toQuantityNumber,
} from "@/features/marketplace/marketplace-request.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

export type RequestDetailPageViewProps = {
  requestId: number;
};

export const RequestDetailPageView = ({ requestId }: RequestDetailPageViewProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromBusiness = searchParams.get("from") === "business";
  const fromInquiry = searchParams.get("source") === "inquiry";
  const stack = searchParams.get("stack") === "INPUTS" ? "INPUTS" : "PRODUCT";

  const { data: profile } = useProfile();
  const { data: businesses = [] } = useMyBusinesses();
  const { data: hub } = useMyBusinessHub(fromBusiness);
  const { data: request, isLoading, isError } = useMarketplaceRequestDetail(requestId, stack);
  const { mutate: acceptProposal, isPending: accepting, variables: acceptingId } =
    useAcceptProposal(requestId, stack);
  const { mutate: cancelRequest, isPending: cancelling } = useCancelMarketplaceRequest(requestId, stack);
  const { mutate: deleteInquiry, isPending: deleting } = useDeletePriceInquiry(requestId, stack);

  const [proposeOpen, setProposeOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const supplierBusinesses = useMemo(
    () => businesses.filter((b) => b.status === "ACTIVE"),
    [businesses],
  );

  const isPriceInquiry = request?.kind === "PRICE_INQUIRY";
  const manageHref =
    hub?.business?.id != null
      ? buildBusinessManageHref(hub.business.id, stack)
      : "/profile/business";
  const backHref =
    fromInquiry || isPriceInquiry
      ? "/chats?tab=inquiries"
      : fromBusiness
        ? manageHref
        : "/profile/requests";

  if (isLoading) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
        <div className="sticky top-0 z-10 border-b border-border/60 bg-background/95 px-3 py-3 backdrop-blur">
          <div className="flex items-center gap-2">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
        </div>
        <div className="space-y-4 px-4 py-5">
          <Skeleton className="aspect-[4/3] w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="mt-6 h-4 w-28" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">درخواست یافت نشد</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push(backHref)}>
          بازگشت
        </Button>
      </div>
    );
  }

  const isOwner = profile?.id != null && request.requesterUserId === profile.id;
  const proposals = request.proposals ?? [];
  const myPendingProposal = !isOwner
    ? proposals.find((item) => item.status === "PENDING")
    : null;
  const remainingQuantity = toQuantityNumber(
    request.remainingQuantity ??
      Math.max(0, toQuantityNumber(request.quantity) - toQuantityNumber(request.acceptedQuantity)),
  );
  const approvalStatus = request.approvalStatus ?? "PENDING";
  const canCancel = isOwner && request.status === "OPEN" && !isPriceInquiry;
  const canDeleteInquiry = isPriceInquiry;
  const fulfilled = request.status === "FULFILLED" || request.status === "ORDERED";
  const expired =
    request.status === "EXPIRED" ||
    (request.status === "OPEN" &&
      isMarketplaceRequestExpired(request.expiresAt ?? request.deadlineAt));
  const canPropose =
    !isOwner &&
    request.status === "OPEN" &&
    approvalStatus === "APPROVED" &&
    !expired &&
    remainingQuantity > 0 &&
    supplierBusinesses.length > 0 &&
    !myPendingProposal &&
    !(isPriceInquiry && proposals.length > 0);

  const inquiryQuote = isPriceInquiry ? proposals[0] ?? null : null;
  const canStartSupplyFromInquiry =
    isOwner &&
    isPriceInquiry &&
    Boolean(inquiryQuote) &&
    Boolean(request.targetBusiness?.slug) &&
    Boolean(request.supplierProductId || request.supplierProduct?.id);

  const supplyRequestHref = canStartSupplyFromInquiry
    ? buildDirectSupplyRequestHref(
        request.targetBusiness!.slug!,
        {
          id: Number(request.supplierProductId ?? request.supplierProduct?.id),
          title: request.supplierProduct?.title ?? request.title,
          unit: request.unit,
          quantity: request.quantity,
        },
        stack,
      )
    : null;
  const imageUrl = resolveStorageUrl(request.referenceImagePath);
  const displayTitle = request.supplierProduct?.title ?? request.title;
  const unitLabel = request.unit ? PRICE_UNIT_LABELS[request.unit] : "";
  const proposalUnitLabel = (proposalUnit?: PriceUnit | string | null) => {
    const resolved = proposalUnit ?? request.unit;
    return resolved ? PRICE_UNIT_LABELS[resolved as PriceUnit] ?? String(resolved) : "";
  };
  const quantityLabel = request.quantity
    ? formatMarketplaceQuantity(request.quantity, unitLabel)
    : null;
  const totalQuantity = toQuantityNumber(request.quantity);
  const acceptedQuantity = toQuantityNumber(request.acceptedQuantity);
  const fulfillmentProgress =
    !isPriceInquiry && totalQuantity > 0
      ? Math.min(100, Math.round((acceptedQuantity / totalQuantity) * 100))
      : 0;
  const typeLabel =
    !isPriceInquiry && request.productType
      ? formatSupplyRequestType(stack, request.productType)
      : null;
  const locationLabel = [request.provinceName, request.cityName].filter(Boolean).join("، ");
  const rolesLabel = request.targetSupplierRoles?.length
    ? request.targetSupplierRoles.map((role) => SUPPLIER_ROLE_LABELS[role]).join("، ")
    : null;
  const deliveryLabel = request.deliveryMode
    ? request.deliveryMode === "EXACT_DATE" && request.deadlineAt
      ? `${MARKETPLACE_DELIVERY_MODE_LABELS[request.deliveryMode]} · ${formatMarketplaceDate(request.deadlineAt)}`
      : MARKETPLACE_DELIVERY_MODE_LABELS[request.deliveryMode]
    : null;
  const priceLabel = request.pricePreference
    ? request.pricePreference === "HAS_PRICE" && request.budgetPrice
      ? `${MARKETPLACE_PRICE_PREFERENCE_LABELS[request.pricePreference]} · ${formatPrice(request.budgetPrice)}`
      : MARKETPLACE_PRICE_PREFERENCE_LABELS[request.pricePreference]
    : null;

  const inquiryAnswered =
    isPriceInquiry &&
    (request.status === "CLOSED" || proposals.length > 0 || (request.proposalsCount ?? 0) > 0);
  const statusLabel = inquiryAnswered
    ? "پاسخ‌داده‌شده"
    : isPriceInquiry && request.status === "OPEN"
      ? "منتظر پاسخ"
      : isPriceInquiry && request.status === "CANCELLED"
        ? "حذف‌شده"
        : expired
          ? "منقضی"
          : fulfilled
            ? "تکمیل شده"
            : MARKETPLACE_REQUEST_STATUS_LABELS[request.status];

  const headerMeta = [
    isPriceInquiry
      ? isOwner
        ? "استعلام ارسال‌شده"
        : "استعلام دریافتی"
      : isOwner
        ? "درخواست ارسال‌شده"
        : "درخواست ورودی",
    isPriceInquiry ? null : MARKETPLACE_REQUEST_APPROVAL_LABELS[approvalStatus],
    isPriceInquiry ? null : MARKETPLACE_VISIBILITY_LABELS[request.visibility],
    isPriceInquiry
      ? null
      : isOwner
        ? `${proposals.length.toLocaleString("fa-IR")} پیشنهاد`
        : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const statusTone = requestDetailStatusTone(
    expired && request.status === "OPEN" ? "EXPIRED" : inquiryAnswered ? "CLOSED" : request.status,
    inquiryAnswered,
    isPriceInquiry,
  );

  return (
    <div
      className={cn(
        "mx-auto min-h-dvh w-full max-w-md bg-background",
        canPropose || canStartSupplyFromInquiry ? "pb-28" : "pb-10",
      )}
      dir="rtl"
    >
      <header className="sticky top-0 z-10 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push(backHref)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold leading-6">{displayTitle}</h1>
            <p className="truncate text-[11px] text-muted-foreground">{headerMeta}</p>
          </div>
          <StatusPill label={statusLabel} tone={statusTone} />
        </div>
      </header>

      <main className="space-y-4 px-4 py-4">
        {imageUrl ? (
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted/40 ring-1 ring-black/5">
            <Image
              src={imageUrl}
              alt={displayTitle}
              fill
              className="object-cover"
              sizes="(max-width: 448px) 100vw, 448px"
            />
          </div>
        ) : null}

        <section className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusPill
              label={
                isPriceInquiry
                  ? isOwner
                    ? "استعلام ارسالی"
                    : "استعلام دریافتی"
                  : isOwner
                    ? "درخواست ارسالی"
                    : fromBusiness
                      ? "درخواست ورودی"
                      : "درخواست"
              }
              tone="neutral"
            />
            {!isPriceInquiry ? (
              <StatusPill label={requestKindLabel(request)} tone="neutral" />
            ) : null}
            {typeLabel ? <StatusPill label={typeLabel} tone="neutral" /> : null}
            {!isPriceInquiry && isOwner ? (
              <StatusPill
                label={MARKETPLACE_REQUEST_APPROVAL_LABELS[approvalStatus]}
                tone={
                  approvalStatus === "APPROVED"
                    ? "success"
                    : approvalStatus === "REJECTED"
                      ? "danger"
                      : "warning"
                }
              />
            ) : null}
            {!isPriceInquiry && request.promotionTier === "PINNED" ? (
              <StatusPill label="پین" tone="warning" />
            ) : !isPriceInquiry && request.promotionTier === "QUICK" ? (
              <StatusPill label="فوری" tone="info" />
            ) : null}
          </div>

          {!isPriceInquiry && (quantityLabel || remainingQuantity > 0) ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {quantityLabel ? (
                <StatChip label="مقدار درخواست" value={quantityLabel} />
              ) : null}
              {!isPriceInquiry && (isOwner || fromBusiness || approvalStatus === "APPROVED") ? (
                <StatChip
                  label="باقی‌مانده"
                  value={formatMarketplaceQuantity(remainingQuantity, unitLabel)}
                  accent="emerald"
                />
              ) : null}
            </div>
          ) : null}

          {isOwner && !isPriceInquiry && totalQuantity > 0 && acceptedQuantity > 0 ? (
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>پیشرفت تأمین</span>
                <span className="tabular-nums">
                  {formatMarketplaceQuantity(acceptedQuantity, unitLabel)} از {quantityLabel}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${fulfillmentProgress}%` }}
                />
              </div>
            </div>
          ) : null}

          {fromBusiness && !isOwner && !isPriceInquiry && canPropose ? (
            <p className="mt-3 rounded-xl bg-emerald-500/8 px-3 py-2.5 text-[12px] leading-5 text-emerald-900">
              این درخواست هنوز باز است — می‌توانید پیشنهاد قیمت و مقدار قابل تأمین ثبت کنید.
            </p>
          ) : null}
        </section>

        <section className="space-y-1.5 rounded-2xl bg-muted/40 px-3 py-3">
          {isPriceInquiry || request.supplierProduct?.title || request.productType ? (
            <MetaRow
              icon={<Package className="size-3.5" />}
              label={stack === "INPUTS" ? "نهاده" : "محصول"}
              value={
                request.supplierProduct?.title ??
                displayTitle ??
                formatSupplyRequestType(stack, request.productType) ??
                request.productType ??
                "—"
              }
            />
          ) : null}
          {!isPriceInquiry && locationLabel ? (
            <MetaRow icon={<MapPin className="size-3.5" />} label="محل تحویل" value={locationLabel} />
          ) : null}
          {!isPriceInquiry && deliveryLabel ? (
            <MetaRow icon={<Truck className="size-3.5" />} label="زمان تحویل" value={deliveryLabel} />
          ) : null}
          {!isPriceInquiry && priceLabel ? (
            <MetaRow icon={<Package className="size-3.5" />} label="وضعیت قیمت" value={priceLabel} />
          ) : null}
          {!isPriceInquiry && rolesLabel ? (
            <MetaRow
              icon={<Store className="size-3.5" />}
              label="تأمین‌کنندگان هدف"
              value={rolesLabel}
            />
          ) : null}
          {request.targetBusiness?.name ? (
            <MetaRow
              icon={<Store className="size-3.5" />}
              label={isPriceInquiry ? "تأمین‌کننده" : "تأمین‌کننده هدف"}
              value={request.targetBusiness.name}
            />
          ) : null}
          {formatMarketplaceDateTime(request.createdAt) ? (
            <MetaRow
              icon={<CalendarClock className="size-3.5" />}
              label="ثبت"
              value={formatMarketplaceDateTime(request.createdAt)!}
            />
          ) : null}
          {!isPriceInquiry && formatMarketplaceDateTime(request.expiresAt) ? (
            <MetaRow
              icon={<Clock className="size-3.5" />}
              label="فعال تا"
              value={formatMarketplaceDateTime(request.expiresAt)!}
            />
          ) : null}
          {isOwner && !isPriceInquiry ? (
            <MetaRow
              icon={<Package className="size-3.5" />}
              label="پیشنهادها"
              value={`${proposals.length.toLocaleString("fa-IR")} مورد`}
            />
          ) : null}
          {!isPriceInquiry && !isOwner ? (
            <MetaRow
              icon={<Package className="size-3.5" />}
              label="وضعیت تأیید"
              value={MARKETPLACE_REQUEST_APPROVAL_LABELS[approvalStatus]}
            />
          ) : null}
        </section>

        {request.description ? (
          <section className="rounded-2xl border border-border/60 bg-card px-4 py-3.5 shadow-sm">
            <h2 className="text-[12px] font-semibold text-muted-foreground">توضیحات</h2>
            <p className="mt-2 whitespace-pre-wrap text-[13px] leading-7 text-foreground/90">
              {request.description}
            </p>
          </section>
        ) : null}

        {isOwner ? (
          <section className="space-y-3">
            <div>
              <h2 className="text-[13px] font-bold">
                {isPriceInquiry ? "پاسخ قیمت" : "پیشنهادها"}
                <span className="mr-1 font-normal text-muted-foreground">
                  ({proposals.length.toLocaleString("fa-IR")})
                </span>
              </h2>
              {!isPriceInquiry &&
              approvalStatus === "APPROVED" &&
              request.status === "OPEN" ? (
                <p className="mt-1 text-[12px] text-muted-foreground">
                  می‌توانید چند پیشنهاد را بپذیرید تا مقدار کل تأمین شود.
                </p>
              ) : null}
              {isPriceInquiry && proposals.length > 0 ? (
                <p className="mt-1 text-[12px] text-muted-foreground">
                  بعد از دیدن قیمت، می‌توانید درخواست تأمین رسمی ثبت کنید.
                </p>
              ) : null}
            </div>

            {isPriceInquiry && proposals.length === 0 ? (
              <EmptyState text="هنوز پاسخی از تأمین‌کننده نیامده است." />
            ) : null}
            {!isPriceInquiry && approvalStatus === "PENDING" ? (
              <Notice tone="warning">
                درخواست در انتظار تأیید ادمین است؛ بعد از تأیید، پیشنهادها فعال می‌شوند.
              </Notice>
            ) : null}
            {!isPriceInquiry && approvalStatus === "REJECTED" ? (
              <Notice tone="danger">این درخواست توسط ادمین رد شده است.</Notice>
            ) : null}
            {!isPriceInquiry && proposals.length === 0 && approvalStatus === "APPROVED" ? (
              <EmptyState text="هنوز پیشنهادی دریافت نشده." />
            ) : proposals.length === 0 ? null : (
              <ul className="space-y-3">
                {proposals.map((proposal) => {
                  const isAccepting = accepting && acceptingId === proposal.id;
                  const canAcceptThis =
                    !isPriceInquiry &&
                    canAcceptMarketplaceProposal({
                      requestStatus: request.status,
                      approvalStatus,
                      remainingQuantity,
                      proposalStatus: proposal.status,
                      proposalQty: proposal.availableQty ?? request.quantity,
                    });
                  return (
                    <li
                      key={proposal.id}
                      className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-semibold">
                            {proposal.business?.name ?? "تأمین‌کننده"}
                          </p>
                          <p className="mt-1.5 text-lg font-bold text-primary">
                            {formatPrice(proposal.price)}
                            {proposalUnitLabel(proposal.unit) ? (
                              <span className="mr-1 text-[12px] font-medium text-muted-foreground">
                                / {proposalUnitLabel(proposal.unit)}
                              </span>
                            ) : null}
                          </p>
                          <div className="mt-2 space-y-1">
                            {proposal.deliveryDays ? (
                              <p className="text-[12px] text-muted-foreground">
                                تحویل {proposal.deliveryDays.toLocaleString("fa-IR")} روز
                              </p>
                            ) : null}
                            {!isPriceInquiry && proposal.availableQty ? (
                              <p className="text-[12px] text-muted-foreground">
                                مقدار {formatMarketplaceQuantity(proposal.availableQty, unitLabel)}
                              </p>
                            ) : null}
                            {formatMarketplaceDateTime(proposal.createdAt) ? (
                              <p className="text-[11px] text-muted-foreground/80">
                                {formatMarketplaceDateTime(proposal.createdAt)}
                              </p>
                            ) : null}
                          </div>
                          {proposal.message ? (
                            <p className="mt-3 rounded-xl bg-muted/50 px-3 py-2 text-[12px] leading-5 text-muted-foreground">
                              {proposal.message}
                            </p>
                          ) : null}
                          <ProposalMedia paths={proposal.imagePaths ?? proposal.media?.map((item) => item.filePath) ?? []} />
                        </div>
                        {!isPriceInquiry ? (
                          <StatusPill
                            label={MARKETPLACE_PROPOSAL_STATUS_LABELS[proposal.status]}
                            tone={proposalStatusTone(proposal.status)}
                          />
                        ) : (
                          <StatusPill label="پاسخ" tone="success" />
                        )}
                      </div>
                      {canAcceptThis ? (
                        <Button
                          size="sm"
                          className="mt-4 h-10 w-full rounded-xl text-[13px] font-bold"
                          disabled={isAccepting}
                          onClick={() =>
                            acceptProposal(proposal.id, {
                              onSuccess: (data) => {
                                if (data?.paymentRequired && data.orderId) {
                                  router.push(`/profile/orders/${data.orderId}?role=buyer`);
                                  return;
                                }
                                if (data?.fulfilled || data?.orderId) {
                                  router.push(
                                    data?.orderId
                                      ? `/profile/orders/${data.orderId}?role=buyer`
                                      : "/profile/orders",
                                  );
                                }
                              },
                            })
                          }
                        >
                          {isAccepting ? <Loader2 className="size-4 animate-spin" /> : null}
                          پذیرش و ایجاد قرارداد
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : (
          <section className="space-y-3">
            <h2 className="text-[13px] font-bold">
              {isPriceInquiry ? "پاسخ شما" : "پیشنهاد شما"}
            </h2>
            {myPendingProposal || (isPriceInquiry && proposals[0]) ? (
              <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
                {(() => {
                  const mine = myPendingProposal ?? proposals[0]!;
                  return (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[12px] text-muted-foreground">قیمت پیشنهادی</p>
                          <p className="mt-0.5 text-lg font-bold text-primary">
                            {formatPrice(mine.price)}
                            {proposalUnitLabel(mine.unit) ? (
                              <span className="mr-1 text-[12px] font-medium text-muted-foreground">
                                / {proposalUnitLabel(mine.unit)}
                              </span>
                            ) : null}
                          </p>
                        </div>
                        {!isPriceInquiry ? (
                          <StatusPill
                            label={MARKETPLACE_PROPOSAL_STATUS_LABELS[mine.status]}
                            tone={proposalStatusTone(mine.status)}
                          />
                        ) : (
                          <StatusPill label="ارسال‌شده" tone="info" />
                        )}
                      </div>
                      <div className="mt-3 space-y-1">
                        {mine.deliveryDays ? (
                          <p className="text-[12px] text-muted-foreground">
                            تحویل {mine.deliveryDays.toLocaleString("fa-IR")} روز
                          </p>
                        ) : null}
                        {!isPriceInquiry && mine.availableQty ? (
                          <p className="text-[12px] text-muted-foreground">
                            مقدار {formatMarketplaceQuantity(mine.availableQty, unitLabel)}
                          </p>
                        ) : null}
                      </div>
                      {mine.message ? (
                        <p className="mt-3 rounded-xl bg-muted/50 px-3 py-2 text-[12px] leading-5 text-muted-foreground">
                          {mine.message}
                        </p>
                      ) : null}
                      <ProposalMedia paths={mine.imagePaths ?? mine.media?.map((item) => item.filePath) ?? []} />
                    </>
                  );
                })()}
              </div>
            ) : proposals.some((item) => item.status === "ACCEPTED") ? (
              <Notice tone="success">پیشنهاد شما پذیرفته شده است.</Notice>
            ) : (
              <EmptyState
                text={
                  isPriceInquiry
                    ? "هنوز به این استعلام پاسخ نداده‌اید."
                    : "هنوز پیشنهادی از طرف کسب‌وکار شما ثبت نشده."
                }
              />
            )}
          </section>
        )}

        {(canCancel ||
          canDeleteInquiry ||
          (fulfilled && isOwner && !isPriceInquiry) ||
          (isOwner &&
            !isPriceInquiry &&
            stack === "PRODUCT" &&
            request.visibility !== "DIRECT" &&
            (request.status === "OPEN" || request.status === "PENDING_ADMIN"))) && (
          <section className="space-y-3 rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
            {isOwner &&
            !isPriceInquiry &&
            stack === "PRODUCT" &&
            request.visibility !== "DIRECT" &&
            (request.status === "OPEN" || request.status === "PENDING_ADMIN") ? (
              <Button asChild variant="outline" className="h-11 w-full rounded-xl text-[13px] font-bold">
                <Link href={`/profile/requests/${request.id}/promote`}>ارتقای درخواست (فوری / پین)</Link>
              </Button>
            ) : null}
            {fulfilled && isOwner && !isPriceInquiry ? (
              <Button asChild variant="outline" className="w-full">
                <Link href="/profile/orders">مشاهده قراردادها</Link>
              </Button>
            ) : null}

            {canCancel ? (
              !confirmCancel ? (
                <button
                  type="button"
                  className="w-full py-2 text-[13px] font-medium text-rose-600"
                  onClick={() => setConfirmCancel(true)}
                >
                  لغو درخواست
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-[12px] text-muted-foreground">
                    مطمئن هستید؟ بعد از لغو، پیشنهاد جدید پذیرفته نمی‌شود.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      disabled={cancelling}
                      onClick={() => setConfirmCancel(false)}
                    >
                      انصراف
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      disabled={cancelling}
                      onClick={() =>
                        cancelRequest(undefined, {
                          onSuccess: () => router.push("/profile/requests"),
                        })
                      }
                    >
                      {cancelling ? <Loader2 className="size-4 animate-spin" /> : null}
                      تأیید لغو
                    </Button>
                  </div>
                </div>
              )
            ) : null}

            {canDeleteInquiry ? (
              !confirmDelete ? (
                <button
                  type="button"
                  className="w-full py-2 text-[13px] font-medium text-rose-600"
                  onClick={() => {
                    setConfirmDelete(true);
                    setConfirmCancel(false);
                  }}
                >
                  حذف استعلام
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-[12px] text-muted-foreground">
                    مطمئن هستید؟ این استعلام فقط برای شما حذف می‌شود و طرف مقابل همچنان آن را می‌بیند.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      disabled={deleting}
                      onClick={() => setConfirmDelete(false)}
                    >
                      انصراف
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      disabled={deleting}
                      onClick={() =>
                        deleteInquiry(
                          {
                            stack:
                              request.businessKind === "INPUTS" || stack === "INPUTS"
                                ? "INPUTS"
                                : "PRODUCT",
                          },
                          {
                            onSuccess: () => router.push("/chats?tab=inquiries"),
                          },
                        )
                      }
                    >
                      {deleting ? <Loader2 className="size-4 animate-spin" /> : null}
                      تأیید حذف
                    </Button>
                  </div>
                </div>
              )
            ) : null}
          </section>
        )}
      </main>

      {canPropose ? (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-border/80 bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          <Button
            className="h-11 w-full rounded-xl text-[14px] font-bold"
            onClick={() => setProposeOpen(true)}
          >
            {isPriceInquiry ? "پاسخ به استعلام" : "ارسال پیشنهاد قیمت"}
          </Button>
        </div>
      ) : null}

      {canStartSupplyFromInquiry && supplyRequestHref ? (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-border/80 bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          <Button asChild className="h-11 w-full rounded-xl text-[14px] font-bold">
            <Link href={supplyRequestHref}>ثبت درخواست تأمین این محصول</Link>
          </Button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            استعلام فقط برای دانستن قیمت بود؛ برای خرید، درخواست تأمین جدا ثبت کنید.
          </p>
        </div>
      ) : null}

      {canPropose ? (
        <CreateProposalSheet
          open={proposeOpen}
          onOpenChange={setProposeOpen}
          requestId={request.id}
          requestTitle={request.supplierProduct?.title ?? request.title}
          businesses={supplierBusinesses}
          remainingQuantity={remainingQuantity}
          unit={request.unit}
          supplierProductId={request.supplierProductId}
          isPriceInquiry={isPriceInquiry}
          stack={stack}
        />
      ) : null}
    </div>
  );
};

const StatChip = ({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "emerald";
}) => (
  <div
    className={cn(
      "rounded-xl px-3 py-2",
      accent === "emerald" ? "bg-emerald-500/10" : "bg-primary/8",
    )}
  >
    <p
      className={cn(
        "text-[10px] font-medium",
        accent === "emerald" ? "text-emerald-800/70" : "text-muted-foreground",
      )}
    >
      {label}
    </p>
    <p
      className={cn(
        "text-[15px] font-bold tabular-nums",
        accent === "emerald" ? "text-emerald-900" : "text-foreground",
      )}
    >
      {value}
    </p>
  </div>
);

const EmptyState = ({ text }: { text: string }) => (
  <div className="rounded-2xl bg-muted/40 px-4 py-6 text-center">
    <p className="text-[13px] text-muted-foreground">{text}</p>
  </div>
);

const Notice = ({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "success" | "warning" | "danger";
}) => (
  <div
    className={cn(
      "rounded-xl px-3 py-2.5 text-[13px] leading-6",
      tone === "success" && "bg-emerald-500/10 text-emerald-800",
      tone === "warning" && "bg-amber-500/12 text-amber-900",
      tone === "danger" && "bg-destructive/10 text-destructive",
    )}
  >
    {children}
  </div>
);

const ProposalMedia = ({ paths }: { paths: string[] }) => {
  if (paths.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {paths.map((path) => {
        const src = resolveStorageUrl(path);
        if (!src) return null;
        return (
          <a
            key={path}
            href={src}
            target="_blank"
            rel="noreferrer"
            className="relative block size-16 overflow-hidden rounded-xl bg-muted ring-1 ring-border/60"
          >
            <Image src={src} alt="" fill unoptimized className="object-cover" sizes="64px" />
          </a>
        );
      })}
    </div>
  );
};

const requestDetailStatusTone = (
  status: MarketplaceRequestStatus | "EXPIRED",
  inquiryAnswered: boolean,
  isPriceInquiry: boolean,
): "neutral" | "success" | "warning" | "danger" | "info" => {
  if (status === "EXPIRED") return "danger";
  if (isPriceInquiry) {
    if (inquiryAnswered || status === "CLOSED") return "success";
    if (status === "OPEN") return "warning";
    if (status === "CANCELLED") return "danger";
  }
  if (status === "OPEN") return "success";
  if (status === "FULFILLED" || status === "ORDERED") return "info";
  if (status === "CANCELLED") return "danger";
  return "neutral";
};

const proposalStatusTone = (
  status: MarketplaceProposalStatus,
): "neutral" | "success" | "warning" | "danger" | "info" => {
  switch (status) {
    case "PENDING":
      return "warning";
    case "ACCEPTED":
      return "success";
    case "REJECTED":
      return "danger";
    default:
      return "neutral";
  }
};
