"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Loader2, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import type {
  MarketplaceProposalStatus,
  MarketplaceRequestStatus,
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
import { formatSupplyRequestType } from "@/features/marketplace/components/supply-request-form.shared";
import {
  useAcceptProposal,
  useCancelMarketplaceRequest,
  useDeletePriceInquiry,
  useMarketplaceRequestDetail,
} from "@/features/marketplace/api/use-marketplace.api";
import { buildDirectSupplyRequestHref } from "@/features/businesses/utils/business-product-card.utils";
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
  const backHref =
    fromInquiry || isPriceInquiry
      ? "/chats?tab=inquiries"
      : fromBusiness
        ? "/profile/business"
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
  const fulfilled = request.status === "FULFILLED";
  const expired = isMarketplaceRequestExpired(request.expiresAt);
  const canPropose =
    !isOwner &&
    request.status === "OPEN" &&
    approvalStatus === "APPROVED" &&
    !expired &&
    remainingQuantity > 0 &&
    supplierBusinesses.length > 0 &&
    !myPendingProposal;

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
  const unitLabel = request.unit ? PRICE_UNIT_LABELS[request.unit] : "";
  const quantityLabel = request.quantity
    ? formatMarketplaceQuantity(request.quantity, unitLabel)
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

  const statusLabel =
    isPriceInquiry && request.status === "CLOSED"
      ? "پاسخ داده‌شده"
      : isPriceInquiry && request.status === "OPEN"
        ? proposals.length > 0
          ? "در انتظار"
          : "منتظر پاسخ"
        : expired && request.status === "OPEN"
          ? "منقضی"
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
            <h1 className="truncate text-[15px] font-bold leading-6">{request.title}</h1>
            <p className="truncate text-[11px] text-muted-foreground">{headerMeta}</p>
          </div>
          <span
            className={cn(
              "shrink-0 text-[11px] font-semibold",
              requestStatusTextClass(
                expired && request.status === "OPEN" ? "EXPIRED" : request.status,
              ),
            )}
          >
            {statusLabel}
          </span>
        </div>
      </header>

      <main className="px-4 py-5">
        {imageUrl ? (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/40">
            <Image
              src={imageUrl}
              alt={request.title}
              fill
              className="object-cover"
              sizes="(max-width: 448px) 100vw, 448px"
            />
          </div>
        ) : null}

        <div className={cn("space-y-3 text-sm", imageUrl && "mt-5")}>
          {request.supplierProduct?.title || request.productType ? (
            <Field
              label={stack === "INPUTS" ? "نهاده" : "محصول"}
              value={
                request.supplierProduct?.title ??
                formatSupplyRequestType(stack, request.productType) ??
                request.productType
              }
            />
          ) : null}
          {quantityLabel ? <Field label="مقدار" value={quantityLabel} /> : null}
          {!isPriceInquiry && (isOwner || approvalStatus === "APPROVED") ? (
            <Field
              label="باقی‌مانده"
              value={formatMarketplaceQuantity(remainingQuantity, unitLabel)}
            />
          ) : null}
          {!isPriceInquiry ? (
            <Field label="وضعیت تأیید" value={MARKETPLACE_REQUEST_APPROVAL_LABELS[approvalStatus]} />
          ) : null}
          {!isPriceInquiry && locationLabel ? (
            <Field
              label="محل تحویل"
              value={
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                  {locationLabel}
                </span>
              }
            />
          ) : null}
          {!isPriceInquiry && deliveryLabel ? (
            <Field label="زمان تحویل" value={deliveryLabel} />
          ) : null}
          {!isPriceInquiry && priceLabel ? (
            <Field label="وضعیت قیمت" value={priceLabel} />
          ) : null}
          {!isPriceInquiry && rolesLabel ? (
            <Field label="تأمین‌کنندگان هدف" value={rolesLabel} />
          ) : null}
          {request.targetBusiness?.name ? (
            <Field
              label={isPriceInquiry ? "تأمین‌کننده" : "تأمین‌کننده هدف"}
              value={request.targetBusiness.name}
            />
          ) : null}
          {formatMarketplaceDateTime(request.createdAt) ? (
            <Field label="ثبت" value={formatMarketplaceDateTime(request.createdAt)!} />
          ) : null}
          {!isPriceInquiry && formatMarketplaceDateTime(request.expiresAt) ? (
            <Field label="فعال تا" value={formatMarketplaceDateTime(request.expiresAt)!} />
          ) : null}
        </div>

        {request.description ? (
          <p className="mt-6 whitespace-pre-wrap text-[13px] leading-7 text-foreground/90">
            {request.description}
          </p>
        ) : null}

        {isOwner ? (
          <div className="mt-8 border-t border-border/70 pt-6">
            <h2 className="text-[13px] font-semibold">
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
            {isPriceInquiry && proposals.length === 0 ? (
              <p className="mt-4 text-[13px] text-muted-foreground">
                هنوز پاسخی از تأمین‌کننده نیامده است.
              </p>
            ) : null}
            {!isPriceInquiry && approvalStatus === "PENDING" ? (
              <p className="mt-4 text-[13px] text-amber-700">
                درخواست در انتظار تأیید ادمین است؛ بعد از تأیید، پیشنهادها فعال می‌شوند.
              </p>
            ) : null}
            {!isPriceInquiry && approvalStatus === "REJECTED" ? (
              <p className="mt-4 text-[13px] text-rose-700">این درخواست توسط ادمین رد شده است.</p>
            ) : null}

            {!isPriceInquiry && proposals.length === 0 && approvalStatus === "APPROVED" ? (
              <p className="mt-4 text-[13px] text-muted-foreground">هنوز پیشنهادی دریافت نشده.</p>
            ) : proposals.length === 0 ? null : (
              <ul className="mt-2 divide-y divide-border/70">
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
                    <li key={proposal.id} className="py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          {/* Hidden until business APIs are ready
                          {proposal.business?.slug ? (
                            <Link
                              href={`/businesses/${proposal.business.slug}`}
                              className="text-[14px] font-semibold hover:text-primary"
                            >
                              {proposal.business.name}
                            </Link>
                          ) : (
                            <p className="text-[14px] font-semibold">
                              {proposal.business?.name ?? `تأمین‌کننده #${proposal.businessId}`}
                            </p>
                          )}
                          */}
                          <p className="text-[14px] font-semibold">
                            {proposal.business?.name ?? `تأمین‌کننده #${proposal.businessId}`}
                          </p>
                          <p className="mt-1 text-base font-bold text-primary">
                            {formatPrice(proposal.price)}
                            {isPriceInquiry && unitLabel ? (
                              <span className="mr-1 text-[12px] font-medium text-muted-foreground">
                                / {unitLabel}
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-1 text-[12px] text-muted-foreground">
                            {[
                              proposal.deliveryDays
                                ? `تحویل ${proposal.deliveryDays.toLocaleString("fa-IR")} روز`
                                : null,
                              !isPriceInquiry && proposal.availableQty
                                ? `مقدار ${formatMarketplaceQuantity(proposal.availableQty, unitLabel)}`
                                : null,
                              formatMarketplaceDateTime(proposal.createdAt),
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          {proposal.message ? (
                            <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                              {proposal.message}
                            </p>
                          ) : null}
                        </div>
                        {!isPriceInquiry ? (
                          <span
                            className={cn(
                              "shrink-0 text-[11px] font-semibold",
                              proposalStatusTextClass(proposal.status),
                            )}
                          >
                            {MARKETPLACE_PROPOSAL_STATUS_LABELS[proposal.status]}
                          </span>
                        ) : (
                          <span className="shrink-0 text-[11px] font-semibold text-emerald-700">
                            پاسخ
                          </span>
                        )}
                      </div>
                      {canAcceptThis ? (
                        <Button
                          size="sm"
                          className="mt-3"
                          disabled={isAccepting}
                          onClick={() =>
                            acceptProposal(proposal.id, {
                              onSuccess: (data) => {
                                if (data?.fulfilled) {
                                  router.push("/profile/orders?role=buyer");
                                }
                              },
                            })
                          }
                        >
                          {isAccepting ? <Loader2 className="size-4 animate-spin" /> : null}
                          پذیرش و ایجاد سفارش
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          <div className="mt-8 border-t border-border/70 pt-6">
            <h2 className="text-[13px] font-semibold">
              {isPriceInquiry ? "پاسخ شما" : "پیشنهاد شما"}
            </h2>
            {myPendingProposal || (isPriceInquiry && proposals[0]) ? (
              <div className="mt-3 space-y-2 text-sm">
                <Field
                  label="قیمت"
                  value={formatPrice((myPendingProposal ?? proposals[0])!.price)}
                />
                {!isPriceInquiry ? (
                  <Field
                    label="وضعیت"
                    value={
                      <span
                        className={cn(
                          "font-semibold",
                          proposalStatusTextClass(myPendingProposal!.status),
                        )}
                      >
                        {MARKETPLACE_PROPOSAL_STATUS_LABELS[myPendingProposal!.status]}
                      </span>
                    }
                  />
                ) : (
                  <Field label="وضعیت" value="ارسال‌شده" />
                )}
                {(myPendingProposal ?? proposals[0])?.deliveryDays ? (
                  <Field
                    label="تحویل"
                    value={`${(myPendingProposal ?? proposals[0])!.deliveryDays!.toLocaleString("fa-IR")} روز`}
                  />
                ) : null}
                {(myPendingProposal ?? proposals[0])?.message ? (
                  <p className="pt-1 text-[12px] leading-5 text-muted-foreground">
                    {(myPendingProposal ?? proposals[0])!.message}
                  </p>
                ) : null}
              </div>
            ) : proposals.some((item) => item.status === "ACCEPTED") ? (
              <p className="mt-3 text-[13px] text-emerald-700">پیشنهاد شما پذیرفته شده است.</p>
            ) : (
              <p className="mt-3 text-[13px] text-muted-foreground">
                {isPriceInquiry
                  ? "هنوز به این استعلام پاسخ نداده‌اید."
                  : "هنوز پیشنهادی از طرف کسب‌وکار شما ثبت نشده."}
              </p>
            )}
          </div>
        )}

        {(canCancel || canDeleteInquiry || (fulfilled && isOwner && !isPriceInquiry)) && (
          <div className="mt-8 space-y-3 border-t border-border/70 pt-6">
            {fulfilled && isOwner && !isPriceInquiry ? (
              <Button asChild variant="outline" className="w-full">
                <Link href="/profile/orders?role=buyer">مشاهده سفارش‌ها</Link>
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
                    مطمئن هستید؟ این استعلام برای شما و طرف مقابل حذف می‌شود.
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
                        deleteInquiry(undefined, {
                          onSuccess: () => router.push("/chats?tab=inquiries"),
                        })
                      }
                    >
                      {deleting ? <Loader2 className="size-4 animate-spin" /> : null}
                      تأیید حذف
                    </Button>
                  </div>
                </div>
              )
            ) : null}
          </div>
        )}
      </main>

      {canPropose ? (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <Button className="w-full rounded-xl py-5" onClick={() => setProposeOpen(true)}>
            {isPriceInquiry ? "پاسخ به استعلام" : "ارسال پیشنهاد قیمت"}
          </Button>
        </div>
      ) : null}

      {canStartSupplyFromInquiry && supplyRequestHref ? (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <Button asChild className="w-full rounded-xl py-5">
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

const Field = ({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) => (
  <div className="flex items-baseline justify-between gap-4">
    <span className="shrink-0 text-[12px] text-muted-foreground">{label}</span>
    <span className="text-left text-[13px] font-medium leading-5">{value}</span>
  </div>
);

const requestStatusTextClass = (status: MarketplaceRequestStatus | "EXPIRED") => {
  switch (status) {
    case "OPEN":
      return "text-emerald-700";
    case "EXPIRED":
      return "text-amber-700";
    case "FULFILLED":
      return "text-sky-700";
    case "CANCELLED":
      return "text-rose-700";
    case "CLOSED":
    default:
      return "text-muted-foreground";
  }
};

const proposalStatusTextClass = (status: MarketplaceProposalStatus) => {
  switch (status) {
    case "PENDING":
      return "text-amber-700";
    case "ACCEPTED":
      return "text-emerald-700";
    case "REJECTED":
      return "text-rose-700";
    case "WITHDRAWN":
    default:
      return "text-slate-500";
  }
};
