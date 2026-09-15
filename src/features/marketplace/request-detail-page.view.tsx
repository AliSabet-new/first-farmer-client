"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BadgePercent,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  HandCoins,
  ImageIcon,
  Info,
  Loader2,
  MapPin,
  Package,
  Plus,
  Store,
  Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import type {
  MarketplaceProposal,
  MarketplaceRequestStatus,
  PriceUnit,
} from "@/features/businesses/types";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_PRICE_PREFERENCE_LABELS,
  formatPrice,
  MARKETPLACE_PROPOSAL_STATUS_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  PRICE_UNIT_LABELS,
  SUPPLY_DELIVERY_KIND_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { CreateProposalSheet } from "@/features/marketplace/create-proposal-sheet.view";
import { formatSupplyRequestType } from "@/features/marketplace/components/supply-request-form.shared";
import { labelSupplierRole } from "@/features/suppliers/apply/supplier-apply.constants";
import {
  useAcceptProposal,
  useCancelMarketplaceRequest,
  useDeletePriceInquiry,
  useMarketplaceRequestDetail,
  useWithdrawProposal,
} from "@/features/marketplace/api/use-marketplace.api";
import { buildDirectSupplyRequestHref } from "@/features/businesses/utils/business-product-card.utils";
import { buildBusinessManageHref } from "@/features/businesses/business-kind";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  canAcceptMarketplaceProposal,
  formatMarketplaceDate,
  formatMarketplaceDateTime,
  formatMarketplaceQuantity,
  getSupplyAcceptedQuantity,
  getSupplyFulfillmentProgress,
  getSupplyRemainingQuantity,
  isMarketplaceRequestExpired,
  marketplaceAcceptBlockedReason,
  resolveSupplyFulfillmentPhase,
  SUPPLY_FULFILLMENT_PHASE_LABELS,
  supplyFulfillmentPhaseHint,
  toQuantityNumber,
} from "@/features/marketplace/marketplace-request.utils";
import {
  buildBuyerContractsHref,
  buildContractDetailHref,
  buildRequestPromoteHref,
  parseBusinessManageTab,
  parseSupplyStack,
} from "@/features/marketplace/marketplace-urls.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { TRUST_LEVEL } from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

export type RequestDetailPageViewProps = {
  requestId: number;
};

export const RequestDetailPageView = ({
  requestId,
}: RequestDetailPageViewProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromBusiness = searchParams.get("from") === "business";
  const fromInquiry = searchParams.get("source") === "inquiry";
  const fromTab = parseBusinessManageTab(
    searchParams.get("fromTab") ??
      (fromBusiness && fromInquiry ? "inquiries" : null),
  );
  const stack = parseSupplyStack(searchParams.get("stack"));

  const { data: profile } = useProfile();
  const { data: businesses = [] } = useMyBusinesses();
  const { data: hub } = useMyBusinessHub(fromBusiness);
  const {
    data: request,
    isLoading,
    isError,
  } = useMarketplaceRequestDetail(requestId, stack);
  const {
    mutate: acceptProposal,
    isPending: accepting,
    variables: acceptingId,
  } = useAcceptProposal(requestId, stack);
  const { mutate: cancelRequest, isPending: cancelling } =
    useCancelMarketplaceRequest(requestId, stack);
  const { mutate: deleteInquiry, isPending: deleting } = useDeletePriceInquiry(
    requestId,
    stack,
  );
  const {
    mutate: withdrawProposal,
    isPending: withdrawing,
    variables: withdrawingVars,
  } = useWithdrawProposal(stack);

  const [proposeOpen, setProposeOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmWithdrawId, setConfirmWithdrawId] = useState<number | null>(
    null,
  );

  const supplierBusinesses = useMemo(
    () => businesses.filter((b) => b.status === "ACTIVE"),
    [businesses],
  );

  const isPriceInquiry = request?.kind === "PRICE_INQUIRY";
  const manageHref =
    hub?.business?.id != null
      ? buildBusinessManageHref(hub.business.id, stack, fromTab)
      : "/profile/business";
  const backHref = fromBusiness
    ? manageHref
    : fromInquiry || isPriceInquiry
      ? "/chats?tab=inquiries"
      : "/profile/requests";
  const goBack = useNavigateBack(backHref);

  if (isLoading) {
    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background"
        dir="rtl"
      >
        <MobileFixedPageHeader title="درخواست" onBack={goBack} centerTitle />
        <div className={cn("space-y-4 px-4 py-5", MOBILE_FIXED_HEADER_PT)}>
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
        <Button variant="outline" className="mt-4" onClick={goBack}>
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
  const remainingQuantity = getSupplyRemainingQuantity(request);
  const approvalStatus = request.approvalStatus ?? "PENDING";
  const canCancel = isOwner && request.status === "OPEN" && !isPriceInquiry;
  const canDeleteInquiry = isPriceInquiry;
  const inquiryHasSupplierReply = proposals.length > 0;
  const fulfilled =
    request.status === "FULFILLED" || request.status === "ORDERED";
  const expired =
    request.status === "EXPIRED" ||
    (request.status === "OPEN" &&
      isMarketplaceRequestExpired(request.expiresAt ?? request.deadlineAt));
  const supplierVerified =
    (hub?.business?.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED;
  const supplierEligible =
    !isOwner &&
    request.status === "OPEN" &&
    approvalStatus === "APPROVED" &&
    !expired &&
    remainingQuantity > 0 &&
    supplierBusinesses.length > 0 &&
    !myPendingProposal &&
    !(isPriceInquiry && proposals.length > 0);
  const canPropose =
    supplierEligible && (isPriceInquiry || supplierVerified);
  const needsVerificationToBid =
    supplierEligible && !isPriceInquiry && !supplierVerified;
  const verifyHref =
    hub?.business?.id != null
      ? `/profile/business/${hub.business.id}/complete?kind=${stack}`
      : "/profile/business";

  const inquiryQuote = isPriceInquiry ? (proposals[0] ?? null) : null;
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
  const requestBaseTitle = request.supplierProduct?.title ?? request.title;
  const displayTitle = (() => {
    const prefix = isPriceInquiry ? "استعلام قیمت" : "درخواست تأمین";
    return requestBaseTitle ? `${prefix} ${requestBaseTitle}` : prefix;
  })();
  const unitLabel = request.unit ? PRICE_UNIT_LABELS[request.unit] : "";
  const proposalUnitLabel = (proposalUnit?: PriceUnit | string | null) => {
    const resolved = proposalUnit ?? request.unit;
    return resolved
      ? (PRICE_UNIT_LABELS[resolved as PriceUnit] ?? String(resolved))
      : "";
  };
  const quantityLabel = request.quantity
    ? formatMarketplaceQuantity(request.quantity, unitLabel)
    : null;
  const totalQuantity = toQuantityNumber(request.quantity);
  const acceptedQuantity = getSupplyAcceptedQuantity(request);
  const fulfillmentProgress = !isPriceInquiry
    ? getSupplyFulfillmentProgress(request)
    : 0;
  const typeLabel =
    !isPriceInquiry && request.productType
      ? formatSupplyRequestType(stack, request.productType)
      : null;
  const locationLabel =
    request.locationLabel?.trim() ||
    [request.cityName, request.provinceName].filter(Boolean).join("، ");
  const rolesLabel = request.targetSupplierRoles?.length
    ? request.targetSupplierRoles.map(labelSupplierRole).join("، ")
    : null;
  const deliveryLabel = (() => {
    const mode = request.deliveryMode;
    if (!mode || mode === "FLEXIBLE") return null;
    return MARKETPLACE_DELIVERY_MODE_LABELS[mode] ?? null;
  })();
  const priceLabel =
    request.pricePreference === "HAS_PRICE" && request.budgetPrice
      ? `${formatPrice(request.budgetPrice)}`
      : request.pricePreference === "NEGOTIABLE"
        ? MARKETPLACE_PRICE_PREFERENCE_LABELS.NEGOTIABLE
        : null;

  const inquiryAnswered =
    isPriceInquiry &&
    (request.status === "CLOSED" ||
      proposals.length > 0 ||
      (request.proposalsCount ?? 0) > 0);
  const fulfillmentPhase = !isPriceInquiry
    ? resolveSupplyFulfillmentPhase(request)
    : null;
  const statusLabel = inquiryAnswered
    ? "پاسخ‌داده‌شده"
    : isPriceInquiry && request.status === "OPEN"
      ? "منتظر پاسخ"
      : isPriceInquiry && request.status === "CANCELLED"
        ? "حذف‌شده"
        : expired
          ? "منقضی"
          : !isPriceInquiry &&
              (request.status === "PENDING_ADMIN" ||
                approvalStatus === "PENDING")
            ? "در انتظار تأیید"
            : fulfillmentPhase
              ? SUPPLY_FULFILLMENT_PHASE_LABELS[fulfillmentPhase]
              : MARKETPLACE_REQUEST_STATUS_LABELS[request.status];
  const statusHint =
    !isPriceInquiry &&
    !expired &&
    request.status !== "PENDING_ADMIN" &&
    approvalStatus !== "PENDING" &&
    fulfillmentPhase
      ? supplyFulfillmentPhaseHint(fulfillmentPhase)
      : !isPriceInquiry &&
          (request.status === "PENDING_ADMIN" || approvalStatus === "PENDING")
        ? "پس از تأیید کارشناسان، درخواست برای تأمین‌کنندگان منتشر می‌شود."
        : null;

  const statusTone = requestDetailStatusTone(
    expired && request.status === "OPEN"
      ? "EXPIRED"
      : inquiryAnswered
        ? "CLOSED"
        : request.status,
    inquiryAnswered,
    isPriceInquiry,
    !isPriceInquiry &&
      (request.status === "PENDING_ADMIN" || approvalStatus === "PENDING")
      ? null
      : fulfillmentPhase,
    !isPriceInquiry &&
      (request.status === "PENDING_ADMIN" || approvalStatus === "PENDING"),
  );

  const productMetaValue = isPriceInquiry
    ? (request.supplierProduct?.title ?? null)
    : typeLabel && typeLabel !== requestBaseTitle
      ? typeLabel
      : null;

  const showProgress = !isPriceInquiry && totalQuantity > 0;
  const createdDate = formatMarketplaceDate(request.createdAt);
  const createdTime = formatMarketplaceTime(request.createdAt);
  const expiresDate = formatMarketplaceDate(
    request.expiresAt ?? request.deadlineAt,
  );
  const expiresTime = formatMarketplaceTime(
    request.expiresAt ?? request.deadlineAt,
  );
  const deadlineHint = deadlineRemainingHint(
    request.expiresAt ?? request.deadlineAt,
  );
  const remainingLabel =
    !isPriceInquiry && remainingQuantity > 0
      ? formatMarketplaceQuantity(remainingQuantity, unitLabel)
      : null;
  const pageTitle = isPriceInquiry
    ? "جزئیات استعلام قیمت"
    : "جزئیات درخواست تأمین";
  const requestCode = `#REQ-${request.id.toLocaleString("fa-IR")}`;
  const myBusinessIds = new Set(supplierBusinesses.map((b) => b.id));
  const myProposalsList = !isOwner
    ? isPriceInquiry
      ? proposals[0]
        ? [proposals[0]]
        : []
      : (() => {
          const mine = proposals.filter((p) => myBusinessIds.has(p.businessId));
          if (mine.length > 0) return mine;
          if (myPendingProposal) return [myPendingProposal];
          return proposals.filter((p) => p.status === "ACCEPTED");
        })()
    : [];

  const hasSpecGrid = Boolean(
    locationLabel ||
      (!isPriceInquiry && expiresDate) ||
      createdDate ||
      productMetaValue ||
      (!isPriceInquiry && deliveryLabel) ||
      (!isPriceInquiry && priceLabel) ||
      (!isPriceInquiry && rolesLabel) ||
      request.targetBusiness?.name,
  );

  return (
    <div
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-md flex-col bg-slate-50",
        canPropose || needsVerificationToBid || canStartSupplyFromInquiry
          ? "pb-28"
          : "pb-10",
      )}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={pageTitle}
        subtitle={`کد درخواست: ${requestCode}`}
        onBack={goBack}
      />

      <main
        className={cn(
          "flex-1 space-y-4 bg-white px-4 py-4",
          MOBILE_FIXED_HEADER_PT,
        )}
      >
        {/* Hero: identity + qty + progress */}
        <section className="relative overflow-hidden rounded-2xl border border-emerald-100/80 bg-gradient-to-b from-emerald-50/40 via-white to-white p-4 shadow-sm">
          <div
            className="pointer-events-none absolute -bottom-6 -left-6 size-24 rounded-full bg-emerald-100/40 blur-xl"
            aria-hidden
          />
          <h2 className="text-lg font-extrabold leading-tight text-slate-900">
            {displayTitle}
          </h2>

          {(quantityLabel || statusLabel) && (
            <div className="my-3 flex w-full items-center justify-between gap-2 rounded-2xl border border-emerald-100/80 bg-emerald-50/50 p-3.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 text-xs font-medium text-slate-600">
                  {isPriceInquiry ? "استعلام:" : "مقدار کل مورد نیاز:"}
                </span>
                {quantityLabel ? (
                  <div className="truncate text-base font-extrabold text-slate-900">
                    {quantityLabel}
                  </div>
                ) : (
                  <span className="text-sm font-bold text-slate-500">—</span>
                )}
              </div>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                  statusTone === "success" &&
                    "border-emerald-200/80 bg-emerald-100/80 text-emerald-800",
                  statusTone === "warning" &&
                    "border-amber-200/80 bg-amber-50 text-amber-700",
                  statusTone === "danger" &&
                    "border-rose-200 bg-rose-50 text-rose-700",
                  statusTone === "info" &&
                    "border-sky-200 bg-sky-50 text-sky-700",
                  statusTone === "neutral" &&
                    "border-slate-200 bg-slate-50 text-slate-600",
                )}
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    statusTone === "success" && "animate-pulse bg-emerald-500",
                    statusTone === "warning" && "bg-amber-500",
                    statusTone === "danger" && "bg-rose-500",
                    statusTone === "info" && "bg-sky-500",
                    statusTone === "neutral" && "bg-slate-400",
                  )}
                  aria-hidden
                />
                {statusLabel}
              </span>
            </div>
          )}

          {statusHint ? (
            <p className="text-[12px] leading-6 text-muted-foreground">
              {statusHint}
            </p>
          ) : null}

          {showProgress ? (
            <div className="pt-1">
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                <span className="flex flex-wrap items-center gap-1 text-slate-600">
                  <span>میزان تکمیل سفارش</span>
                  {acceptedQuantity > 0 ? (
                    <span className="text-[11px] text-slate-400">
                      (
                      {formatMarketplaceQuantity(acceptedQuantity, unitLabel)} از{" "}
                      {quantityLabel})
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      هنوز پیشنهادی پذیرفته نشده
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "text-sm font-bold tabular-nums",
                    fulfillmentPhase === "COMPLETED"
                      ? "text-emerald-700"
                      : fulfillmentPhase === "IN_PROGRESS"
                        ? "text-sky-700"
                        : "text-amber-700",
                  )}
                >
                  {fulfillmentProgress.toLocaleString("fa-IR")}٪
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full border border-slate-200/60 bg-slate-100 p-0.5">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700 ease-out",
                    fulfillmentPhase === "COMPLETED"
                      ? "bg-emerald-600"
                      : fulfillmentPhase === "IN_PROGRESS"
                        ? "bg-sky-500"
                        : "bg-amber-400",
                  )}
                  style={{ width: `${fulfillmentProgress}%` }}
                />
              </div>
              {fulfillmentPhase === "COMPLETED" ? (
                <p className="mt-2 flex items-start gap-1.5 text-[11px] font-medium text-emerald-800">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  <span>کل مقدار مورد نیاز تأمین شده است.</span>
                </p>
              ) : remainingLabel ? (
                <p className="mt-2 flex items-start gap-1.5 text-[11px] font-medium text-emerald-800">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  <span>
                    {isOwner ? (
                      <>
                        باقی‌مانده قابل پذیرش:{" "}
                        <strong className="font-bold underline decoration-emerald-400">
                          {remainingLabel}
                        </strong>
                      </>
                    ) : (
                      <>
                        شما می‌توانید حداکثر تا سقف{" "}
                        <strong className="font-bold underline decoration-emerald-400">
                          {remainingLabel}
                        </strong>{" "}
                        پیشنهاد ارسال کنید.
                      </>
                    )}
                  </span>
                </p>
              ) : null}
            </div>
          ) : null}
        </section>

        {imageUrl ? (
          <section className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
            <div className="flex items-center gap-1.5 pb-1">
              <ImageIcon className="size-4 text-emerald-600" aria-hidden />
              <h3 className="text-xs font-bold text-slate-900">
                تصویر نمونه درخواستی خریدار
              </h3>
            </div>
            <div className="group relative aspect-video overflow-hidden rounded-xl border border-slate-200">
              <Image
                src={imageUrl}
                alt={displayTitle}
                fill
                className="object-cover"
                sizes="(max-width: 448px) 100vw, 448px"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-black/10"
                aria-hidden
              />
              <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 text-white">
                <span className="text-[11px] font-medium leading-tight drop-shadow-sm">
                  بررسی کیفیت و مشخصات ظاهری{" "}
                  {requestBaseTitle ?? "کالای درخواستی"}
                </span>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/30 bg-white/20 backdrop-blur-md">
                  <ImageIcon className="size-3.5" aria-hidden />
                </span>
              </div>
            </div>
            <p className="flex items-start gap-1 pt-0.5 text-[10px] leading-normal text-slate-500">
              <Info className="mt-px size-3 shrink-0 text-slate-400" aria-hidden />
              جهت انطباق کالا، نمونه تأمینی باید از لحاظ کیفیت و مشخصات ظاهری
              مشابه تصویر بالا باشد.
            </p>
          </section>
        ) : null}

        {hasSpecGrid || request.description ? (
          <section className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <h3 className="flex items-center gap-1.5 border-b border-slate-100 pb-2 text-xs font-bold text-slate-900">
              <FileText className="size-4 text-emerald-600" aria-hidden />
              مشخصات و الزامات تحویل
            </h3>

            {hasSpecGrid ? (
              <div className="grid grid-cols-2 gap-2.5">
                {locationLabel ? (
                  <SpecCard
                    icon={<MapPin className="size-3.5 text-slate-400" />}
                    label="محل تحویل"
                    value={locationLabel}
                  />
                ) : null}
                {!isPriceInquiry && expiresDate ? (
                  <SpecCard
                    icon={<Clock className="size-3.5 text-amber-500" />}
                    label="مهلت ارسال پیشنهاد"
                    value={expiresDate}
                    hint={
                      [expiresTime, deadlineHint].filter(Boolean).join(" · ") ||
                      undefined
                    }
                    hintTone="amber"
                  />
                ) : null}
                {createdDate ? (
                  <SpecCard
                    icon={<Calendar className="size-3.5 text-slate-400" />}
                    label="تاریخ ثبت تقاضا"
                    value={createdDate}
                    hint={createdTime ?? undefined}
                  />
                ) : null}
                {productMetaValue ? (
                  <SpecCard
                    icon={<Package className="size-3.5 text-slate-400" />}
                    label={
                      isPriceInquiry
                        ? "محصول"
                        : stack === "PRODUCT"
                          ? "نوع"
                          : "دسته"
                    }
                    value={productMetaValue}
                  />
                ) : null}
                {!isPriceInquiry && deliveryLabel ? (
                  <SpecCard
                    icon={<Truck className="size-3.5 text-slate-400" />}
                    label="ترجیح تحویل"
                    value={deliveryLabel}
                  />
                ) : null}
                {!isPriceInquiry && priceLabel ? (
                  <SpecCard
                    icon={<Package className="size-3.5 text-slate-400" />}
                    label="بودجه"
                    value={priceLabel}
                  />
                ) : null}
                {!isPriceInquiry && rolesLabel ? (
                  <SpecCard
                    icon={<Store className="size-3.5 text-slate-400" />}
                    label="تأمین‌کنندگان هدف"
                    value={rolesLabel}
                  />
                ) : null}
                {request.targetBusiness?.name ? (
                  <SpecCard
                    icon={<Store className="size-3.5 text-slate-400" />}
                    label={
                      isPriceInquiry ? "تأمین‌کننده" : "تأمین‌کننده هدف"
                    }
                    value={request.targetBusiness.name}
                  />
                ) : null}
              </div>
            ) : null}

            {request.description ? (
              <div className="mt-2 rounded-xl border border-amber-200/60 bg-amber-50/50 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-amber-800">
                  <Info className="size-4 shrink-0 text-amber-600" />
                  توضیحات تکمیلی درخواست‌دهنده:
                </div>
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                  {request.description}
                </p>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Bids zone — visually separate from request details above */}
        {isOwner ? (
          <section className="-mx-4 mt-6 border-y-2 border-emerald-200/90 bg-gradient-to-b from-emerald-50 via-[#f3faf6] to-slate-50 px-4 py-5 shadow-[inset_0_1px_0_rgba(16,185,129,0.12)]">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
                <HandCoins className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                  بخش پیشنهادها
                </p>
                <h3 className="mt-0.5 text-[15px] font-extrabold text-slate-900">
                  {isPriceInquiry
                    ? "پاسخ قیمت تأمین‌کننده"
                    : "پیشنهادهای تأمین‌کنندگان"}
                </h3>
                <p className="mt-1 text-[12px] leading-5 text-slate-600">
                  این بخش جدا از مشخصات درخواست است — قیمت و شرایط پیشنهادی را
                  اینجا ببینید
                  {isPriceInquiry ? "." : " و یکی را بپذیرید."}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-sm">
                {proposals.length.toLocaleString("fa-IR")} پیشنهاد
              </span>
            </div>

            {!isPriceInquiry &&
            approvalStatus === "APPROVED" &&
            request.status === "OPEN" ? (
              <p className="mb-3 rounded-xl border border-emerald-100 bg-white/80 px-3 py-2 text-[12px] leading-5 text-slate-600">
                {fulfillmentPhase === "IN_PROGRESS" && remainingLabel
                  ? `بخشی تأمین شده — هنوز می‌توانید پیشنهادهایی تا سقف ${remainingLabel} بپذیرید.`
                  : fulfillmentPhase === "COMPLETED"
                    ? "مقدار مورد نیاز کامل شده؛ پیشنهادهای باقی‌مانده قابل پذیرش نیستند."
                    : "می‌توانید چند پیشنهاد را بپذیرید تا مقدار کل تأمین شود."}
              </p>
            ) : null}
            {isPriceInquiry && proposals.length > 0 ? (
              <p className="mb-3 rounded-xl border border-emerald-100 bg-white/80 px-3 py-2 text-[12px] text-slate-600">
                بعد از دیدن قیمت، می‌توانید درخواست تأمین رسمی ثبت کنید.
              </p>
            ) : null}

            {isPriceInquiry && proposals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-200/80 bg-white/80 px-4 py-10 text-center">
                <BadgePercent className="mx-auto size-8 text-emerald-400" aria-hidden />
                <p className="mt-3 text-[13px] font-bold text-slate-800">
                  هنوز پاسخی نیامده
                </p>
                <p className="mt-1 text-[12px] leading-5 text-slate-500">
                  وقتی تأمین‌کننده قیمت بفرستد، اینجا نمایش داده می‌شود.
                </p>
              </div>
            ) : null}
            {!isPriceInquiry && approvalStatus === "PENDING" ? (
              <Notice tone="warning">
                درخواست در حال بررسی است؛ پس از انتشار، پیشنهادها فعال می‌شوند.
              </Notice>
            ) : null}
            {!isPriceInquiry && approvalStatus === "REJECTED" ? (
              <Notice tone="danger">این درخواست منتشر نشده است.</Notice>
            ) : null}
            {!isPriceInquiry &&
            proposals.length === 0 &&
            approvalStatus === "APPROVED" ? (
              <div className="rounded-2xl border border-dashed border-emerald-200/80 bg-white/80 px-4 py-10 text-center">
                <BadgePercent className="mx-auto size-8 text-emerald-400" aria-hidden />
                <p className="mt-3 text-[13px] font-bold text-slate-800">
                  هنوز پیشنهادی نیامده
                </p>
                <p className="mt-1 text-[12px] leading-5 text-slate-500">
                  وقتی تأمین‌کننده پیشنهاد بفرستد، اینجا نمایش داده می‌شود.
                </p>
              </div>
            ) : proposals.length === 0 ? null : (
              <ul className="space-y-3">
                {proposals.map((proposal) => {
                  const isAccepting = accepting && acceptingId === proposal.id;
                  const proposalQty =
                    proposal.availableQty ?? request.quantity;
                  const canAcceptThis =
                    isOwner &&
                    !isPriceInquiry &&
                    canAcceptMarketplaceProposal({
                      requestStatus: request.status,
                      approvalStatus,
                      remainingQuantity,
                      proposalStatus: proposal.status,
                      proposalQty,
                    });
                  const acceptBlockedReason =
                    isOwner &&
                    !isPriceInquiry &&
                    !canAcceptThis &&
                    proposal.status === "PENDING"
                      ? marketplaceAcceptBlockedReason({
                          requestStatus: request.status,
                          approvalStatus,
                          remainingQuantity,
                          proposalStatus: proposal.status,
                          proposalQty,
                          unitLabel,
                        })
                      : null;
                  return (
                    <li key={proposal.id}>
                      <ProposalOfferCard
                        proposal={proposal}
                        isPriceInquiry={isPriceInquiry}
                        unitLabel={unitLabel}
                        proposalUnitLabel={proposalUnitLabel}
                        showBusinessName
                      />
                      {canAcceptThis ? (
                        <Button
                          size="sm"
                          className="mt-2 h-11 w-full rounded-xl bg-emerald-600 text-[13px] font-bold shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
                          disabled={isAccepting}
                          onClick={() =>
                            acceptProposal(proposal.id, {
                              onSuccess: (data) => {
                                if (data?.orderId) {
                                  router.push(
                                    buildContractDetailHref(data.orderId, {
                                      stack,
                                    }),
                                  );
                                  return;
                                }
                                if (data?.fulfilled) {
                                  router.push(buildBuyerContractsHref());
                                }
                              },
                            })
                          }
                        >
                          {isAccepting ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : null}
                          پذیرش و ایجاد سفارش
                        </Button>
                      ) : acceptBlockedReason ? (
                        <p className="mt-2 rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">
                          {acceptBlockedReason}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : (
          <section className="-mx-4 mt-6 border-y-2 border-sky-200/90 bg-gradient-to-b from-sky-50 via-[#f0f7fc] to-slate-50 px-4 py-5">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-md shadow-sky-600/25">
                <HandCoins className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-sky-700">
                  بخش پیشنهادها
                </p>
                <h3 className="mt-0.5 text-[15px] font-extrabold text-slate-900">
                  {isPriceInquiry
                    ? "پاسخ شما به این استعلام"
                    : "پیشنهاد ثبت‌شده توسط شما"}
                </h3>
                <p className="mt-1 text-[12px] leading-5 text-slate-600">
                  جدا از جزئیات درخواست بالا — وضعیت پیشنهاد شما اینجاست.
                </p>
              </div>
              {myProposalsList.length > 0 ? (
                <span className="shrink-0 rounded-full border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-bold text-sky-800 shadow-sm">
                  {myProposalsList.length.toLocaleString("fa-IR")} پیشنهاد
                </span>
              ) : null}
            </div>

            <div className="rounded-2xl border border-sky-100 bg-white p-1 shadow-sm">
              {myProposalsList.length > 0 ? (
                <ul className="space-y-3 p-2.5">
                  {myProposalsList.map((mine) => {
                    const canWithdraw =
                      mine.status === "PENDING" &&
                      request.status === "OPEN" &&
                      !isPriceInquiry;
                    const isWithdrawingThis =
                      withdrawing && withdrawingVars?.proposalId === mine.id;
                    const confirmingThis = confirmWithdrawId === mine.id;
                    return (
                      <li key={mine.id}>
                        <ProposalOfferCard
                          proposal={mine}
                          isPriceInquiry={isPriceInquiry}
                          unitLabel={unitLabel}
                          proposalUnitLabel={proposalUnitLabel}
                        />
                        {canWithdraw ? (
                          confirmingThis ? (
                            <div className="mt-2 space-y-2 rounded-xl border border-rose-100 bg-rose-50/70 p-3">
                              <p className="text-[11px] leading-5 text-rose-900/90">
                                مطمئن هستید؟ بعد از انصراف می‌توانید دوباره
                                پیشنهاد جدید ثبت کنید.
                              </p>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-9 flex-1 rounded-xl bg-white text-[12px]"
                                  disabled={isWithdrawingThis}
                                  onClick={() => setConfirmWithdrawId(null)}
                                >
                                  انصراف
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  className="h-9 flex-1 rounded-xl text-[12px]"
                                  disabled={isWithdrawingThis}
                                  onClick={() =>
                                    withdrawProposal(
                                      {
                                        proposalId: mine.id,
                                        requestId,
                                      },
                                      {
                                        onSuccess: () =>
                                          setConfirmWithdrawId(null),
                                      },
                                    )
                                  }
                                >
                                  {isWithdrawingThis ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : null}
                                  تأیید لغو پیشنهاد
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="mt-2 w-full py-2 text-[12px] font-medium text-rose-600"
                              onClick={() => setConfirmWithdrawId(mine.id)}
                            >
                              لغو پیشنهاد
                            </button>
                          )
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              ) : proposals.some((item) => item.status === "ACCEPTED") ? (
                <div className="p-3">
                  <Notice tone="success">پیشنهاد شما پذیرفته شده است.</Notice>
                </div>
              ) : (
                <div className="px-4 py-8 text-center">
                  <p className="text-[13px] font-bold text-slate-800">
                    {isPriceInquiry
                      ? "هنوز به این استعلام پاسخ نداده‌اید"
                      : "هنوز پیشنهادی نفرستاده‌اید"}
                  </p>
                  <p className="mt-1 text-[12px] text-slate-500">
                    از فرم ثبت پیشنهاد پایین‌تر قیمت بفرستید.
                  </p>
                </div>
              )}
            </div>

            {remainingLabel &&
            myProposalsList.some((p) => p.status === "ACCEPTED") &&
            canPropose ? (
              <p className="mt-3 text-center text-[11px] text-slate-500">
                شما قبلاً بخشی از این تقاضا را تأمین کرده‌اید و هم‌اکنون می‌توانید
                برای باقی‌مانده ({remainingLabel}) نیز پیشنهاد جدید بدهید.
              </p>
            ) : null}
          </section>
        )}

        {(canCancel ||
          canDeleteInquiry ||
          (fulfilled && isOwner && !isPriceInquiry) ||
          (isOwner &&
            !isPriceInquiry &&
            stack === "PRODUCT" &&
            request.visibility !== "DIRECT" &&
            (request.status === "OPEN" ||
              request.status === "PENDING_ADMIN"))) && (
          <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            {isOwner &&
            !isPriceInquiry &&
            stack === "PRODUCT" &&
            request.visibility !== "DIRECT" &&
            (request.status === "OPEN" ||
              request.status === "PENDING_ADMIN") ? (
              <Button
                asChild
                variant="outline"
                className="h-11 w-full rounded-xl text-[13px] font-bold"
              >
                <Link href={buildRequestPromoteHref(request.id, stack)}>
                  ارتقای درخواست (فوری / پین)
                </Link>
              </Button>
            ) : null}
            {fulfilled && isOwner && !isPriceInquiry ? (
              <Button asChild variant="outline" className="w-full">
                <Link href={buildBuyerContractsHref()}>مشاهده سفارشها</Link>
              </Button>
            ) : null}

            {canCancel ? (
              !confirmCancel ? (
                <button
                  type="button"
                  className="w-full py-2 text-[13px] font-medium text-rose-600"
                  onClick={() => setConfirmCancel(true)}
                >
                  {acceptedQuantity > 0
                    ? "بستن باقی‌مانده درخواست"
                    : "لغو درخواست"}
                </button>
              ) : (
                <div className="space-y-3 rounded-xl border border-rose-100 bg-rose-50/60 p-3">
                  <p className="text-[12px] leading-5 text-rose-900/90">
                    {acceptedQuantity > 0 ? (
                      <>
                        بخشی از این درخواست (
                        <strong className="font-bold">
                          {formatMarketplaceQuantity(
                            acceptedQuantity,
                            unitLabel,
                          )}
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
                      variant="outline"
                      className="flex-1 bg-white"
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
                      {cancelling ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
                      {acceptedQuantity > 0 ? "تأیید بستن" : "تأیید لغو"}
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
                    {isOwner
                      ? inquiryHasSupplierReply
                        ? "مطمئن هستید؟ این استعلام فقط از لیست شما حذف می‌شود؛ تامین‌کننده پاسخ خود را همچنان می‌بیند."
                        : "مطمئن هستید؟ این استعلام برای شما و تامین‌کننده حذف می‌شود."
                      : "مطمئن هستید؟ این استعلام فقط از لیست شما حذف می‌شود."}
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
                            stack: parseSupplyStack(
                              request.businessKind ?? stack,
                            ),
                          },
                          {
                            onSuccess: () =>
                              router.push("/chats?tab=inquiries"),
                          },
                        )
                      }
                    >
                      {deleting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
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
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t border-slate-200 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md">
          <Button
            className="h-auto w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98]"
            onClick={() => setProposeOpen(true)}
          >
            <Plus className="size-5" strokeWidth={2.5} />
            {isPriceInquiry ? "پاسخ به استعلام" : "ثبت پیشنهاد تأمین"}
          </Button>
          {!isPriceInquiry && remainingLabel ? (
            <p className="mt-1.5 text-center text-[11px] font-medium text-slate-500">
              سقف باقی‌مانده: {remainingLabel}
            </p>
          ) : null}
        </div>
      ) : needsVerificationToBid ? (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t border-emerald-100 bg-emerald-50/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md">
          <p className="text-center text-[12px] leading-6 text-emerald-950">
            برای ثبت پیشنهاد روی این درخواست، ابتدا احراز هویت (نشان سبز) لازم
            است.
          </p>
          <Button
            asChild
            className="mt-2 h-auto w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <Link href={verifyHref}>شروع احراز هویت</Link>
          </Button>
        </div>
      ) : null}

      {canStartSupplyFromInquiry && supplyRequestHref ? (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t border-slate-200 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md">
          <Button
            asChild
            className="h-auto w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <Link href={supplyRequestHref}>ثبت درخواست تأمین این محصول</Link>
          </Button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            استعلام فقط برای دانستن قیمت بود؛ برای خرید، درخواست تأمین جدا ثبت
            کنید.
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

const formatMarketplaceTime = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const deadlineRemainingHint = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const diffMs = date.getTime() - Date.now();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days < 0) return "منقضی شده";
  if (days === 0) return "امروز";
  return `${days.toLocaleString("fa-IR")} روز باقی‌مانده`;
};

const SpecCard = ({
  icon,
  label,
  value,
  hint,
  hintTone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint?: string;
  hintTone?: "amber";
}) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5">
    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
      {icon}
      {label}
    </div>
    <p className="text-xs font-bold text-slate-800">{value}</p>
    {hint ? (
      <p
        className={cn(
          "text-[10px]",
          hintTone === "amber" ? "font-medium text-amber-700" : "text-slate-500",
        )}
      >
        {hint}
      </p>
    ) : null}
  </div>
);

const ProposalOfferCard = ({
  proposal,
  isPriceInquiry,
  unitLabel,
  proposalUnitLabel,
  showBusinessName = false,
}: {
  proposal: MarketplaceProposal;
  isPriceInquiry: boolean;
  unitLabel: string;
  proposalUnitLabel: (unit?: PriceUnit | string | null) => string;
  showBusinessName?: boolean;
}) => {
  const qtyLabel =
    !isPriceInquiry && proposal.availableQty
      ? formatMarketplaceQuantity(
          proposal.availableQty,
          unitLabel || proposalUnitLabel(proposal.unit),
        )
      : null;
  const delivery = proposalDeliveryKindLabel(proposal);
  const created = formatMarketplaceDateTime(proposal.createdAt);
  const unit = proposalUnitLabel(proposal.unit) || unitLabel;
  const qtyNum = toQuantityNumber(proposal.availableQty);
  const priceNum = Number(proposal.price);
  const totalValue =
    !isPriceInquiry &&
    Number.isFinite(qtyNum) &&
    qtyNum > 0 &&
    Number.isFinite(priceNum) &&
    priceNum > 0
      ? formatPrice(priceNum * qtyNum)
      : null;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-emerald-500/5">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "size-2.5 shrink-0 rounded-full",
              proposal.status === "ACCEPTED"
                ? "bg-emerald-500"
                : proposal.status === "PENDING"
                  ? "bg-amber-500"
                  : "bg-slate-400",
            )}
            aria-hidden
          />
          <span className="truncate text-[13px] font-extrabold text-slate-900">
            {showBusinessName
              ? (proposal.business?.name ?? "تأمین‌کننده")
              : qtyLabel
                ? `پیشنهاد تأمین ${qtyLabel}`
                : isPriceInquiry
                  ? "پاسخ قیمت شما"
                  : "پیشنهاد تأمین شما"}
          </span>
        </div>
        {!isPriceInquiry ? (
          <span
            className={cn(
              "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
              proposal.status === "ACCEPTED" &&
                "border-emerald-200 bg-emerald-100/80 text-emerald-800",
              proposal.status === "PENDING" &&
                "border-amber-200 bg-amber-50 text-amber-800",
              proposal.status === "REJECTED" &&
                "border-rose-200 bg-rose-50 text-rose-700",
              proposal.status === "WITHDRAWN" &&
                "border-slate-200 bg-slate-100 text-slate-600",
            )}
          >
            {MARKETPLACE_PROPOSAL_STATUS_LABELS[proposal.status]}
          </span>
        ) : (
          <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-100/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
            {showBusinessName ? "پاسخ" : "ارسال‌شده"}
          </span>
        )}
      </div>

      <div className="space-y-2.5 p-3.5">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2.5">
          <span className="text-[11px] font-semibold text-emerald-800">
            قیمت پیشنهادی{unit ? ` هر ${unit}` : ""}
          </span>
          <span className="text-sm font-extrabold tabular-nums text-emerald-900">
            {formatPrice(proposal.price)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[12px]">
          {totalValue ? (
            <div>
              <span className="text-slate-500">مجموع ارزش:</span>{" "}
              <span className="font-bold text-slate-800">{totalValue}</span>
            </div>
          ) : null}
          {proposal.deliveryDays ? (
            <div>
              <span className="text-slate-500">تحویل:</span>{" "}
              <span className="font-medium text-slate-800">
                {proposal.deliveryDays.toLocaleString("fa-IR")} روز کاری
              </span>
            </div>
          ) : null}
          {qtyLabel && showBusinessName ? (
            <div>
              <span className="text-slate-500">مقدار:</span>{" "}
              <span className="font-medium text-slate-800">{qtyLabel}</span>
            </div>
          ) : null}
          {created ? (
            <div>
              <span className="text-slate-500">تاریخ:</span>{" "}
              <span className="font-medium text-slate-800">{created}</span>
            </div>
          ) : null}
        </div>

        {delivery ? (
          <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-[12px]">
            <span className="text-slate-500">شیوه تحویل</span>
            <span className="font-bold text-slate-800">{delivery}</span>
          </div>
        ) : null}

        {proposal.message ? (
          <p className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-[12px] leading-5 text-slate-600">
            {proposal.message}
          </p>
        ) : null}
        <ProposalMedia
          paths={
            proposal.imagePaths ??
            proposal.media?.map((item) => item.filePath) ??
            []
          }
        />
      </div>
    </article>
  );
};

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
            <Image
              src={src}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="64px"
            />
          </a>
        );
      })}
    </div>
  );
};

const proposalDeliveryKindLabel = (proposal: MarketplaceProposal) => {
  if (proposal.deliveryKindLabel) return proposal.deliveryKindLabel;
  const kind = proposal.deliveryKind;
  return kind ? SUPPLY_DELIVERY_KIND_LABELS[kind] : null;
};

const requestDetailStatusTone = (
  status: MarketplaceRequestStatus | "EXPIRED",
  inquiryAnswered: boolean,
  isPriceInquiry: boolean,
  fulfillmentPhase?: "AWAITING" | "IN_PROGRESS" | "COMPLETED" | null,
  awaitingApproval = false,
): "neutral" | "success" | "warning" | "danger" | "info" => {
  if (status === "EXPIRED") return "danger";
  if (isPriceInquiry) {
    if (inquiryAnswered || status === "CLOSED") return "success";
    if (status === "OPEN") return "warning";
    if (status === "CANCELLED") return "danger";
  }
  if (awaitingApproval || status === "PENDING_ADMIN") return "warning";
  if (fulfillmentPhase === "AWAITING") return "warning";
  if (fulfillmentPhase === "IN_PROGRESS") return "info";
  if (fulfillmentPhase === "COMPLETED") return "success";
  if (status === "CANCELLED") return "danger";
  return "neutral";
};
