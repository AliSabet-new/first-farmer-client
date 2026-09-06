"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarClock,
  Clock,
  Loader2,
  MapPin,
  Package,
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
  MarketplaceProposalStatus,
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
  categoriesOccupiedByBusiness,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { CreateProposalSheet } from "@/features/marketplace/create-proposal-sheet.view";
import {
  MetaRow,
  StatusPill,
} from "@/features/marketplace/components/marketplace-request-card.view";
import { formatSupplyRequestType } from "@/features/marketplace/components/supply-request-form.shared";
import { labelSupplierRole } from "@/features/suppliers/apply/supplier-apply.constants";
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
  formatMarketplaceDateTime,
  formatMarketplaceQuantity,
  isMarketplaceRequestExpired,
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
  const remainingQuantity = toQuantityNumber(
    request.remainingQuantity ??
      Math.max(
        0,
        toQuantityNumber(request.quantity) -
          toQuantityNumber(request.acceptedQuantity),
      ),
  );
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
  const canPropose =
    !isOwner &&
    request.status === "OPEN" &&
    approvalStatus === "APPROVED" &&
    !expired &&
    remainingQuantity > 0 &&
    supplierBusinesses.length > 0 &&
    !myPendingProposal &&
    !(isPriceInquiry && proposals.length > 0);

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
  const displayTitle = request.supplierProduct?.title ?? request.title;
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
  const acceptedQuantity = toQuantityNumber(request.acceptedQuantity);
  const fulfillmentProgress =
    !isPriceInquiry && totalQuantity > 0
      ? Math.min(100, Math.round((acceptedQuantity / totalQuantity) * 100))
      : 0;
  const typeLabel =
    !isPriceInquiry && request.productType
      ? formatSupplyRequestType(stack, request.productType)
      : null;
  const locationLabel = [request.cityName, request.provinceName]
    .filter(Boolean)
    .join("، ");
  const rolesLabel = request.targetSupplierRoles?.length
    ? request.targetSupplierRoles.map(labelSupplierRole).join("، ")
    : null;
  const deliveryLabel = (() => {
    const mode = request.deliveryMode;
    if (!mode || mode === "FLEXIBLE") return null;
    return MARKETPLACE_DELIVERY_MODE_LABELS[mode] ?? null;
  })();
  const expiresLabel = formatMarketplaceDateTime(
    request.expiresAt ?? request.deadlineAt,
  );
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
            : request.status === "PENDING_ADMIN"
              ? "در حال بررسی"
              : MARKETPLACE_REQUEST_STATUS_LABELS[request.status];

  const headerMeta = [
    quantityLabel,
    locationLabel || null,
    !isPriceInquiry && request.visibility === "DIRECT" ? "مستقیم" : null,
    isOwner && !isPriceInquiry && proposals.length > 0
      ? `${proposals.length.toLocaleString("fa-IR")} پیشنهاد`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const statusTone = requestDetailStatusTone(
    expired && request.status === "OPEN"
      ? "EXPIRED"
      : inquiryAnswered
        ? "CLOSED"
        : request.status,
    inquiryAnswered,
    isPriceInquiry,
  );

  const showRemaining =
    !isPriceInquiry &&
    totalQuantity > 0 &&
    remainingQuantity > 0 &&
    remainingQuantity < totalQuantity &&
    (isOwner || fromBusiness || approvalStatus === "APPROVED");

  const productMetaValue = isPriceInquiry
    ? (request.supplierProduct?.title ?? null)
    : typeLabel && typeLabel !== displayTitle
      ? typeLabel
      : null;

  const showQuantityBlock =
    !isPriceInquiry && Boolean(quantityLabel || showRemaining);
  const showProgress =
    isOwner && !isPriceInquiry && totalQuantity > 0 && acceptedQuantity > 0;
  const hasMetaRows = Boolean(
    productMetaValue ||
    locationLabel ||
    (!isPriceInquiry && deliveryLabel) ||
    (!isPriceInquiry && priceLabel) ||
    (!isPriceInquiry && rolesLabel) ||
    request.targetBusiness?.name ||
    (!isPriceInquiry && expiresLabel) ||
    formatMarketplaceDateTime(request.createdAt),
  );

  return (
    <div
      className={cn(
        "mx-auto min-h-dvh w-full max-w-md bg-background",
        canPropose || canStartSupplyFromInquiry ? "pb-28" : "pb-10",
      )}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={displayTitle}
        subtitle={headerMeta || undefined}
        onBack={goBack}
        right={<StatusPill label={statusLabel} tone={statusTone} />}
      />

      <main className={cn("space-y-4 px-4 py-4", MOBILE_FIXED_HEADER_PT)}>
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

        {showQuantityBlock || showProgress ? (
          <section className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
            {showQuantityBlock ? (
              <div className="flex flex-wrap gap-2">
                {quantityLabel ? (
                  <StatChip label="مقدار" value={quantityLabel} />
                ) : null}
                {showRemaining ? (
                  <StatChip
                    label="باقی‌مانده"
                    value={formatMarketplaceQuantity(
                      remainingQuantity,
                      unitLabel,
                    )}
                    accent="emerald"
                  />
                ) : null}
              </div>
            ) : null}

            {showProgress ? (
              <div className={cn(showQuantityBlock ? "mt-4" : undefined)}>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>پیشرفت تأمین</span>
                  <span className="tabular-nums">
                    {formatMarketplaceQuantity(acceptedQuantity, unitLabel)} از{" "}
                    {quantityLabel}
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
          </section>
        ) : null}

        {hasMetaRows ? (
          <section className="space-y-1.5 rounded-2xl bg-muted/40 px-3 py-3">
            {productMetaValue ? (
              <MetaRow
                icon={<Package className="size-3.5" />}
                label={stack === "PRODUCT" ? "نوع" : "دسته"}
                value={productMetaValue}
              />
            ) : null}
            {locationLabel ? (
              <MetaRow
                icon={<MapPin className="size-3.5" />}
                label="محل تحویل"
                value={locationLabel}
              />
            ) : null}
            {!isPriceInquiry && deliveryLabel ? (
              <MetaRow
                icon={<Truck className="size-3.5" />}
                label="ترجیح تحویل"
                value={deliveryLabel}
              />
            ) : null}
            {!isPriceInquiry && priceLabel ? (
              <MetaRow
                icon={<Package className="size-3.5" />}
                label="بودجه"
                value={priceLabel}
              />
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
            {!isPriceInquiry && expiresLabel ? (
              <MetaRow
                icon={<Clock className="size-3.5" />}
                label="مهلت پیشنهاد"
                value={expiresLabel}
              />
            ) : null}
            {formatMarketplaceDateTime(request.createdAt) ? (
              <MetaRow
                icon={<CalendarClock className="size-3.5" />}
                label="ثبت"
                value={formatMarketplaceDateTime(request.createdAt)!}
              />
            ) : null}
          </section>
        ) : null}

        {request.description ? (
          <section className="rounded-2xl border border-border/60 bg-card px-4 py-3.5 shadow-sm">
            <h2 className="text-[12px] font-semibold text-muted-foreground">
              توضیحات
            </h2>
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
                درخواست در حال بررسی است؛ پس از انتشار، پیشنهادها فعال می‌شوند.
              </Notice>
            ) : null}
            {!isPriceInquiry && approvalStatus === "REJECTED" ? (
              <Notice tone="danger">این درخواست منتشر نشده است.</Notice>
            ) : null}
            {!isPriceInquiry &&
            proposals.length === 0 &&
            approvalStatus === "APPROVED" ? (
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
                            {proposalDeliveryKindLabel(proposal) ? (
                              <p className="text-[12px] text-muted-foreground">
                                {proposalDeliveryKindLabel(proposal)}
                              </p>
                            ) : null}
                            {proposal.deliveryDays ? (
                              <p className="text-[12px] text-muted-foreground">
                                تحویل{" "}
                                {proposal.deliveryDays.toLocaleString("fa-IR")}{" "}
                                روز
                              </p>
                            ) : null}
                            {!isPriceInquiry && proposal.availableQty ? (
                              <p className="text-[12px] text-muted-foreground">
                                مقدار{" "}
                                {formatMarketplaceQuantity(
                                  proposal.availableQty,
                                  unitLabel || proposalUnitLabel(proposal.unit),
                                )}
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
                          <ProposalMedia
                            paths={
                              proposal.imagePaths ??
                              proposal.media?.map((item) => item.filePath) ??
                              []
                            }
                          />
                        </div>
                        {!isPriceInquiry ? (
                          <StatusPill
                            label={
                              MARKETPLACE_PROPOSAL_STATUS_LABELS[
                                proposal.status
                              ]
                            }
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
                          <p className="text-[12px] text-muted-foreground">
                            قیمت پیشنهادی
                          </p>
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
                            label={
                              MARKETPLACE_PROPOSAL_STATUS_LABELS[mine.status]
                            }
                            tone={proposalStatusTone(mine.status)}
                          />
                        ) : (
                          <StatusPill label="ارسال‌شده" tone="info" />
                        )}
                      </div>
                      <div className="mt-3 space-y-1">
                        {proposalDeliveryKindLabel(mine) ? (
                          <p className="text-[12px] text-muted-foreground">
                            {proposalDeliveryKindLabel(mine)}
                          </p>
                        ) : null}
                        {mine.deliveryDays ? (
                          <p className="text-[12px] text-muted-foreground">
                            تحویل {mine.deliveryDays.toLocaleString("fa-IR")}{" "}
                            روز
                          </p>
                        ) : null}
                        {!isPriceInquiry && mine.availableQty ? (
                          <p className="text-[12px] text-muted-foreground">
                            مقدار{" "}
                            {formatMarketplaceQuantity(
                              mine.availableQty,
                              unitLabel || proposalUnitLabel(mine.unit),
                            )}
                          </p>
                        ) : null}
                      </div>
                      {mine.message ? (
                        <p className="mt-3 rounded-xl bg-muted/50 px-3 py-2 text-[12px] leading-5 text-muted-foreground">
                          {mine.message}
                        </p>
                      ) : null}
                      <ProposalMedia
                        paths={
                          mine.imagePaths ??
                          mine.media?.map((item) => item.filePath) ??
                          []
                        }
                      />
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
            (request.status === "OPEN" ||
              request.status === "PENDING_ADMIN"))) && (
          <section className="space-y-3 rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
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
                      {cancelling ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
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
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-border/80 bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          <Button
            className="h-11 w-full rounded-xl text-[14px] font-bold"
            onClick={() => setProposeOpen(true)}
          >
            {isPriceInquiry ? "پاسخ به استعلام" : "پیشنهاد تامین"}
          </Button>
        </div>
      ) : null}

      {canStartSupplyFromInquiry && supplyRequestHref ? (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-border/80 bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          <Button
            asChild
            className="h-11 w-full rounded-xl text-[14px] font-bold"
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
