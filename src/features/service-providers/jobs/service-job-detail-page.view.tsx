"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BadgePercent,
  Calendar,
  CalendarRange,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  HandCoins,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  Play,
  Ruler,
  Wallet,
} from "lucide-react";

import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { greenhouseRequestSummary } from "@/features/service-providers/browse/service-specialty-display";
import {
  GREENHOUSE_QUOTE_PAYMENT_LABELS,
  GREENHOUSE_QUOTE_PRICE_TYPE_LABELS,
  GREENHOUSE_QUOTE_PRICE_UNIT_LABELS,
  greenhouseUnitLabel,
} from "@/features/service-providers/greenhouse/greenhouse-ux";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import {
  useAcceptServiceQuote,
  useCreateServiceQuote,
  usePatchServiceJobStatus,
  useRejectServiceQuote,
  useRepostServiceJob,
  useServiceJobDetail,
  useWithdrawServiceQuote,
} from "@/features/service-providers/api/use-service-jobs.api";
import { useMyServiceAvailabilitySlots } from "@/features/service-providers/api/use-service-manage.api";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import {
  SERVICE_DAY_PART_LABELS,
  SERVICE_DAY_PARTS,
  compareYmd,
  isoRangeConflictsWithBusy,
  jalaliRangeToPartWindow,
  jalaliTodayStartIso,
  isoRangeToInclusiveYmd,
  ymdRangesEqual,
  type JalaliYmd,
  type ServiceDayPart,
} from "@/features/service-providers/components/service-calendar.utils";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  serviceCategoryAllowsFarmerRequests,
} from "@/features/service-providers/service-category.registry";
import {
  PROFILE_SERVICE_PATH,
  serviceCompletePath,
  serviceJobDetailPath,
  serviceManagePath,
  serviceRequestAgainPath,
} from "@/features/service-providers/service-providers.routes";
import { profileRequestsPath } from "@/features/marketplace/marketplace-urls.utils";
import {
  SERVICE_PRICING_BASIS_LABELS,
  SERVICE_QUOTE_STATUS_LABELS,
  SERVICE_REQUEST_STATUS_LABELS,
  canRepostServiceJobClient,
  formatServiceDate,
  formatServiceDeadlineRemaining,
  formatServiceWindow,
  isTargetedServiceRequest,
  resolveServiceShowEndsAt,
  type ServiceJobQuote,
  type ServicePricingBasis,
  type ServiceRequestStatus,
} from "@/features/service-providers/types";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { ListingReportDrawer } from "@/features/reports/components/listing-report-drawer.view";
import { ReportEntityLinks } from "@/features/reports/components/report-entity-links.view";
import { useReportDrawer } from "@/features/reports/hooks/use-listing-report-drawer";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

const ProductDetailMap = dynamic(
  () =>
    import("@/features/products/components/product-detail/product-detail-map.view").then(
      (mod) => mod.ProductDetailMap,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[180px] w-full rounded-xl" />,
  },
);

/** Fast picks kept for quote window defaults only — reschedule/outage removed. */

const PRICING_OPTIONS = Object.keys(
  SERVICE_PRICING_BASIS_LABELS,
) as ServicePricingBasis[];

type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const requestStatusTone = (status: ServiceRequestStatus): StatusTone => {
  if (status === "COMPLETED") return "success";
  if (status === "PENDING_ADMIN") return "warning";
  if (status === "OPEN" || status === "QUOTED") return "warning";
  if (status === "ACCEPTED" || status === "IN_PROGRESS") return "info";
  if (status === "CANCELLED" || status === "EXPIRED") return "danger";
  return "neutral";
};

const quoteStatusTone = (status: string): StatusTone => {
  if (status === "ACCEPTED") return "success";
  if (status === "PENDING") return "warning";
  if (status === "REJECTED") return "danger";
  return "neutral";
};

const resolveMyServiceProfileId = (
  service: {
    id?: number;
    serviceProfileId?: number;
    businessId?: number;
  } | null,
) => service?.serviceProfileId ?? service?.id ?? service?.businessId ?? null;

const parseCoord = (value: number | string | null | undefined) => {
  if (value == null || value === "") return null;
  const n = typeof value === "string" ? Number(value) : value;
  return Number.isFinite(n) ? n : null;
};

export type ServiceJobDetailPageViewProps = {
  jobId: number;
};

export const ServiceJobDetailPageView = ({
  jobId,
}: ServiceJobDetailPageViewProps) => {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const redirectedRef = useRef(false);
  const {
    data: request,
    isLoading,
    isError,
  } = useServiceJobDetail(jobId, isAuthenticated);
  const { data: hub } = useMyBusinessHub(Boolean(profile?.id));
  const acceptQuote = useAcceptServiceQuote();
  const rejectQuote = useRejectServiceQuote();
  const withdrawQuote = useWithdrawServiceQuote();
  const patchStatus = usePatchServiceJobStatus();
  const createQuote = useCreateServiceQuote();
  const repostJob = useRepostServiceJob();
  const report = useReportDrawer({
    entityType: "SERVICE_REQUEST",
    entityId: jobId,
    detailPath: serviceJobDetailPath(jobId),
  });

  const [quotePrice, setQuotePrice] = useState("");
  const [quoteMessage, setQuoteMessage] = useState("");
  const [quoteInventoryId, setQuoteInventoryId] = useState("");
  const [quoteCapacityId, setQuoteCapacityId] = useState("");
  const [quoteBasis, setQuoteBasis] = useState<ServicePricingBasis | "">("");
  const [quoteFrom, setQuoteFrom] = useState<JalaliYmd | null>(null);
  const [quoteTo, setQuoteTo] = useState<JalaliYmd | null>(null);
  const [quoteDayPart, setQuoteDayPart] = useState<ServiceDayPart>("MORNING");
  const [quotePriceUnit, setQuotePriceUnit] = useState<keyof typeof GREENHOUSE_QUOTE_PRICE_UNIT_LABELS | "">("PER_SEEDLING");
  const [quotePriceType, setQuotePriceType] = useState<keyof typeof GREENHOUSE_QUOTE_PRICE_TYPE_LABELS | "">("FIXED");
  const [quotePayment, setQuotePayment] = useState<keyof typeof GREENHOUSE_QUOTE_PAYMENT_LABELS | "">("CASH");
  const [quotePaymentNote, setQuotePaymentNote] = useState("");
  const [quoteShipping, setQuoteShipping] = useState<"yes" | "no" | "">("");
  const [quoteShippingNote, setQuoteShippingNote] = useState("");
  const [quoteMinOrder, setQuoteMinOrder] = useState("");
  const [quoteValidDays, setQuoteValidDays] = useState("3");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelReasonDraft, setCancelReasonDraft] = useState("");
  const [confirmQuoteAction, setConfirmQuoteAction] = useState<null | {
    type: "accept" | "reject" | "withdraw";
    quoteId: number;
  }>(null);
  const [confirmComplete, setConfirmComplete] = useState(false);
  const quoteWindowSeededForJob = useRef<number | null>(null);

  const myServiceProfileId = resolveMyServiceProfileId(
    hub?.service as {
      id?: number;
      serviceProfileId?: number;
      businessId?: number;
    } | null,
  );
  const serviceActive = hub?.service?.status === "ACTIVE";

  const slotsQuery = useMyServiceAvailabilitySlots(
    { from: jalaliTodayStartIso(), limit: 366 },
    isAuthenticated && serviceActive,
  );
  const mySlots = slotsQuery.data ?? [];

  const requestWindow = useMemo(
    () => isoRangeToInclusiveYmd(request?.windowFrom, request?.windowTo),
    [request?.windowFrom, request?.windowTo],
  );

  useEffect(() => {
    if (!request?.id || slotsQuery.isLoading) return;
    if (quoteWindowSeededForJob.current === request.id) return;
    quoteWindowSeededForJob.current = request.id;
    if (requestWindow) {
      setQuoteFrom(requestWindow.from);
      setQuoteTo(requestWindow.to);
    }
  }, [request?.id, requestWindow, slotsQuery.isLoading]);

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    window.location.replace(
      withReturnQuery("/auth/signin", `/services/jobs/${jobId}`),
    );
  }, [isAuthenticated, jobId, profileLoading]);

  useEffect(() => {
    if (!request?.preferredPricingBasis) return;
    const basis = request.preferredPricingBasis as ServicePricingBasis;
    if (SERVICE_PRICING_BASIS_LABELS[basis]) {
      setQuoteBasis(basis);
    }
  }, [request?.preferredPricingBasis]);

  const backHref = useMemo(() => {
    if (!request || !profile?.id) {
      return profileRequestsPath({ domain: "service" });
    }
    if (request.requesterUserId === profile.id) {
      return profileRequestsPath({ domain: "service" });
    }
    if (isServiceCategoryPhase0(request.category)) {
      return serviceManagePath(request.category, "requests");
    }
    return PROFILE_SERVICE_PATH;
  }, [profile?.id, request]);
  const goBack = useNavigateBack(backHref);

  if (profileLoading || !isAuthenticated || isLoading) {
    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background"
        dir="rtl"
      >
        <MobileFixedPageHeader
          title="درخواست خدمت"
          onBack={goBack}
          centerTitle
        />
        <div className={cn("space-y-4 px-4 py-5", MOBILE_FIXED_HEADER_PT)}>
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="mt-6 h-4 w-28" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">درخواست خدمت یافت نشد</p>
        <Button variant="outline" className="mt-4" onClick={goBack}>
          بازگشت
        </Button>
      </div>
    );
  }

  const isTargeted = isTargetedServiceRequest(request);
  const isOwner = profile?.id != null && request.requesterUserId === profile.id;
  const quotes = request.quotes ?? [];
  const canManageQuotes =
    isOwner && (request.status === "OPEN" || request.status === "QUOTED");

  const targetProfileId =
    request.targetServiceProfileId ?? request.targetBusinessId ?? null;
  const acceptedProfileId =
    request.acceptedServiceProfileId ??
    request.targetServiceProfileId ??
    request.targetBusinessId ??
    null;

  const isAssignedProvider =
    myServiceProfileId != null &&
    (acceptedProfileId === myServiceProfileId ||
      targetProfileId === myServiceProfileId);

  const myPendingQuote = quotes.find((q) => {
    if (q.status !== "PENDING" || myServiceProfileId == null) return false;
    const quoteProfileId = q.serviceProfileId ?? q.businessId ?? null;
    return quoteProfileId === myServiceProfileId;
  });

  const serviceVerified = (hub?.service?.trustLevel ?? 1) >= 2;
  const providerQuoteEligible =
    !isOwner &&
    serviceActive &&
    (request.status === "OPEN" || request.status === "QUOTED") &&
    !myPendingQuote &&
    (!isTargeted ||
      (myServiceProfileId != null && targetProfileId === myServiceProfileId)) &&
    (hub?.service?.categories == null ||
      !Array.isArray(hub.service.categories) ||
      hub.service.categories.includes(request.category as never));
  const canQuote = providerQuoteEligible && serviceVerified;
  const needsVerificationToQuote = providerQuoteEligible && !serviceVerified;
  const serviceVerifyHref = serviceCompletePath();
  const needsScheduling = isServiceCategoryPhase0(request.category)
    ? SERVICE_CATEGORY_CONFIG[request.category].needsScheduling
    : true;
  /** Bid/proposal time is always required; request preferred window is optional. */
  const quoteWindowRequired = true;
  const effectiveQuoteFrom = quoteFrom ?? quoteTo;
  const effectiveQuoteTo = quoteTo ?? quoteFrom;
  const quoteIsoWindow =
    effectiveQuoteFrom && effectiveQuoteTo
      ? jalaliRangeToPartWindow(
          effectiveQuoteFrom,
          effectiveQuoteTo,
          quoteDayPart,
        )
      : null;
  const quoteSingleDay = Boolean(
    effectiveQuoteFrom &&
    effectiveQuoteTo &&
    compareYmd(effectiveQuoteFrom, effectiveQuoteTo) === 0,
  );
  const quoteRangeBusy =
    canQuote &&
    !slotsQuery.isLoading &&
    Boolean(quoteIsoWindow) &&
    isoRangeConflictsWithBusy(
      quoteIsoWindow!.from,
      quoteIsoWindow!.to,
      mySlots,
    );
  const quoteMatchesRequest = ymdRangesEqual(requestWindow, quoteFrom, quoteTo);
  const canStart =
    !isOwner &&
    myServiceProfileId != null &&
    request.acceptedServiceProfileId === myServiceProfileId &&
    request.status === "ACCEPTED";
  const canComplete =
    (isOwner ||
      (myServiceProfileId != null &&
        request.acceptedServiceProfileId === myServiceProfileId)) &&
    request.status === "IN_PROGRESS";
  const isAcceptedProvider =
    myServiceProfileId != null &&
    request.acceptedServiceProfileId === myServiceProfileId;
  const isTargetedProvider =
    myServiceProfileId != null && targetProfileId === myServiceProfileId;
  const canCancel =
    typeof request.canCancel === "boolean"
      ? request.canCancel
      : (["PENDING_ADMIN", "OPEN", "QUOTED"].includes(request.status) &&
          (isOwner || (request.status !== "PENDING_ADMIN" && isTargetedProvider))) ||
        (["ACCEPTED", "DELAYED"].includes(request.status) &&
          (isOwner || isAcceptedProvider));
  const cancelReasonRequired =
    typeof request.cancelReasonRequired === "boolean"
      ? request.cancelReasonRequired
      : ["ACCEPTED", "DELAYED"].includes(request.status);
  const cancelReasonTrimmed = cancelReasonDraft.trim();
  const cancelReasonReady =
    !cancelReasonRequired || cancelReasonTrimmed.length >= 10;
  const cancelHint =
    request.cancelBlockedReason ??
    (request.status === "IN_PROGRESS" && (isOwner || isAcceptedProvider)
      ? "پس از شروع کار، لغو از این مسیر ممکن نیست."
      : null);
  const cancelActionLabel = isOwner
    ? "لغو درخواست خدمت"
    : isTargetedProvider && ["OPEN", "QUOTED"].includes(request.status)
      ? "رد درخواست"
      : "لغو کار پذیرفته‌شده";
  const cancelledByLabel =
    request.cancelledBy === "REQUESTER"
      ? "لغو توسط کشاورز"
      : request.cancelledBy === "PROVIDER"
        ? "لغو توسط ارائه‌دهنده"
        : null;
  const showEndsAt = resolveServiceShowEndsAt(request);
  const deadlineRemaining = formatServiceDeadlineRemaining(showEndsAt);
  const showDeadlineBanner =
    isOwner &&
    ["OPEN", "QUOTED"].includes(request.status) &&
    Boolean(showEndsAt);
  const canRepost = isOwner && canRepostServiceJobClient(request);
  const canRequestAgain =
    isOwner &&
    ["COMPLETED", "CANCELLED", "EXPIRED"].includes(request.status) &&
    serviceCategoryAllowsFarmerRequests(request.category);
  const againHref = canRequestAgain
    ? serviceRequestAgainPath(request)
    : null;
  const chatHref = request.conversationPublicId
    ? `/chats/${request.conversationPublicId}`
    : "/chats";
  const showChatCta =
    Boolean(request.conversationPublicId) &&
    ["ACCEPTED", "DELAYED", "IN_PROGRESS", "COMPLETED"].includes(
      request.status,
    );

  const categoryLabel = isServiceCategoryPhase0(request.category)
    ? SERVICE_CATEGORY_CONFIG[request.category].labelFa
    : request.category;
  const isLiveCategory =
    isServiceCategoryPhase0(request.category) &&
    SERVICE_CATEGORY_CONFIG[request.category].locationPolicy === "LIVE";
  const jobLat = parseCoord(request.jobLatitude);
  const jobLng = parseCoord(request.jobLongitude);
  const hasJobPin = jobLat != null && jobLng != null;
  const placeLine = [request.cityName, request.provinceName]
    .filter(Boolean)
    .join("، ");
  const mapsHref = hasJobPin
    ? `https://www.google.com/maps?q=${jobLat},${jobLng}`
    : null;
  const preferredWindow =
    formatServiceWindow(request.windowFrom, request.windowTo) ??
    (!needsScheduling ? "زمان انعطاف‌پذیر" : "با پیشنهاد قیمت توافق می‌شود");
  const stickyActions =
    showChatCta || canStart || canComplete || canRepost || Boolean(againHref);
  const statusLabel =
    SERVICE_REQUEST_STATUS_LABELS[request.status] ?? request.status;
  const statusToneValue = requestStatusTone(request.status);
  const pageTitle = "جزئیات درخواست خدمت";
  const requestCode = `#SVC-${request.id.toLocaleString("fa-IR")}`;
  const kindLabel = "درخواست خدمت";
  const createdDate = formatServiceDate(request.createdAt);
  const locationValue =
    request.jobAddress?.trim() ||
    placeLine ||
    (hasJobPin ? "پین روی نقشه" : null);
  const hasSpecGrid = Boolean(
    categoryLabel ||
    locationValue ||
    preferredWindow ||
    request.areaHectare != null ||
    request.budgetAmount != null ||
    request.preferredPricingBasis ||
    createdDate ||
    request.windowFlexible,
  );

  const submitQuote = () => {
    const price = Number(quotePrice);
    if (!Number.isFinite(price) || price <= 0) return;
    const from = quoteFrom ?? quoteTo;
    const to = quoteTo ?? quoteFrom;
    if (!from || !to) return;
    if (!quoteFrom || !quoteTo) {
      setQuoteFrom(from);
      setQuoteTo(to);
    }
    const isoWindow = jalaliRangeToPartWindow(from, to, quoteDayPart);
    if (isoRangeConflictsWithBusy(isoWindow.from, isoWindow.to, mySlots)) {
      return;
    }
    // Suggested window only — calendar BOOKED is created when farmer accepts.
    const isGreenhouse = request.category === "GREENHOUSE";
    const validDays = Number(quoteValidDays);
    const validUntil =
      isGreenhouse && Number.isFinite(validDays) && validDays > 0
        ? new Date(Date.now() + validDays * 24 * 60 * 60 * 1000).toISOString()
        : undefined;
    createQuote.mutate(
      {
        jobId: request.id,
        price,
        message: quoteMessage.trim() || undefined,
        pricingBasis: quoteBasis || undefined,
        offeringId: request.targetOfferingId ?? undefined,
        proposedWindowFrom: isoWindow.from,
        proposedWindowTo: isoWindow.to,
        inventoryId: quoteInventoryId ? Number(quoteInventoryId) : undefined,
        capacityId: quoteCapacityId ? Number(quoteCapacityId) : undefined,
        specialtyJson: isGreenhouse
          ? {
              priceUnit: quotePriceUnit || undefined,
              priceType: quotePriceType || undefined,
              paymentTerms: quotePayment || undefined,
              paymentNote: quotePaymentNote.trim() || undefined,
              shippingAvailable:
                quoteShipping === "yes"
                  ? true
                  : quoteShipping === "no"
                    ? false
                    : undefined,
              shippingNote: quoteShippingNote.trim() || undefined,
              minOrderQty: quoteMinOrder ? Number(quoteMinOrder) : undefined,
              validUntil,
            }
          : undefined,
      },
      {
        onSuccess: () => {
          setQuotePrice("");
          setQuoteMessage("");
          setQuoteFrom(null);
          setQuoteTo(null);
          setQuotePaymentNote("");
          setQuoteShippingNote("");
          setQuoteMinOrder("");
        },
      },
    );
  };

  return (
    <div
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-md flex-col bg-slate-50",
        stickyActions || canQuote ? "pb-28" : "pb-10",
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
        <section className="relative overflow-hidden rounded-2xl border border-emerald-100/80 bg-gradient-to-b from-emerald-50/40 via-white to-white p-4 shadow-sm">
          <div
            className="pointer-events-none absolute -bottom-6 -left-6 size-24 rounded-full bg-emerald-100/40 blur-xl"
            aria-hidden
          />

          <div className="flex w-full items-center justify-between gap-2 rounded-2xl border border-emerald-100/80 bg-emerald-50/50 p-3.5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-600">{kindLabel}</p>
              <p className="truncate text-sm font-extrabold text-slate-900">
                {categoryLabel}
              </p>
            </div>
            <StatusPill label={statusLabel} tone={statusToneValue} />
          </div>

          {request.status === "PENDING_ADMIN" ||
          request.approvalStatus === "PENDING" ? (
            <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50/80 px-3 py-2.5 text-[12px] leading-5 text-amber-950">
              <p className="font-semibold">در انتظار تأیید ادمین</p>
              <p className="mt-1 text-amber-900/90">
                پس از تأیید تیم اول کشاورز، این درخواست برای خدمات‌دهندگان نمایش
                داده می‌شود.
              </p>
            </div>
          ) : null}

          {showDeadlineBanner ? (
            <div className="mt-3 rounded-xl border border-sky-100 bg-sky-50/80 px-3 py-2.5 text-[12px] leading-5 text-sky-950">
              <p className="font-semibold">مهلت نمایش برای پیشنهاد</p>
              <p className="mt-1 text-sky-900/90">
                {[
                  showEndsAt ? formatServiceDate(showEndsAt) : null,
                  deadlineRemaining,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          ) : null}

          {request.status === "EXPIRED" ? (
            <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2.5 text-[12px] leading-5 text-rose-950">
              <p className="font-semibold">مهلت نمایش تمام شد</p>
              <p className="mt-1 text-rose-900/90">
                {canRepost
                  ? "پیشنهادی ثبت نشده. می‌توانید همین درخواست را بدون تغییر برای ۷۲ ساعت دیگر منتشر کنید."
                  : "این درخواست منقضی شده و دیگر به خدمات‌دهندگان نشان داده نمی‌شود."}
              </p>
            </div>
          ) : null}

          {request.status === "CANCELLED" &&
          (request.cancelReason || cancelledByLabel) ? (
            <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2.5 text-[12px] leading-5 text-rose-950">
              {cancelledByLabel ? (
                <p className="font-semibold">{cancelledByLabel}</p>
              ) : null}
              {request.cancelReason ? (
                <p
                  className={
                    cancelledByLabel ? "mt-1 text-rose-900/90" : undefined
                  }
                >
                  {request.cancelReason}
                </p>
              ) : null}
            </div>
          ) : null}

          {isLiveCategory && (canStart || canComplete) ? (
            <p className="text-[12px] leading-6 text-muted-foreground">
              {canStart
                ? hasJobPin
                  ? "با شروع کار، موقعیت شما به محل این درخواست می‌رود و وضعیت مشغول می‌شود."
                  : "این درخواست پین محل کار ندارد؛ شروع کار ممکن نیست."
                : "با تکمیل کار، روی همین محل به‌عنوان آزاد برای کار بعدی می‌مانید."}
            </p>
          ) : null}
        </section>

        {request.category === "GREENHOUSE" ? (
          <section className="rounded-2xl border border-lime-200 bg-lime-50/70 p-4 text-[12px] leading-6 text-lime-950">
            {greenhouseRequestSummary(request.category, request.specialtyJson) ?? "درخواست خدمات گلخانه"}
          </section>
        ) : null}

        {hasSpecGrid || request.description ? (
          <section className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <h3 className="flex items-center gap-1.5 border-b border-slate-100 pb-2 text-xs font-bold text-slate-900">
              <FileText className="size-4 text-emerald-600" aria-hidden />
              مشخصات درخواست
            </h3>

            {hasSpecGrid ? (
              <div className="grid grid-cols-2 gap-2.5">
                {categoryLabel ? (
                  <SpecCard
                    icon={<FileText className="size-3.5 text-slate-400" />}
                    label="دسته خدمت"
                    value={categoryLabel}
                  />
                ) : null}
                {locationValue ? (
                  <SpecCard
                    icon={<MapPin className="size-3.5 text-slate-400" />}
                    label="محل کار"
                    value={locationValue}
                  />
                ) : null}
                {preferredWindow ? (
                  <SpecCard
                    icon={<CalendarRange className="size-3.5 text-amber-500" />}
                    label={
                      formatServiceWindow(request.windowFrom, request.windowTo)
                        ? "زمان ترجیحی"
                        : "زمان"
                    }
                    value={preferredWindow}
                    hint={
                      formatServiceWindow(request.windowFrom, request.windowTo)
                        ? request.windowFlexible
                          ? "پیشنهاد کشاورز — هنوز توافق نشده"
                          : "ترجیح ثابت — هنوز توافق نشده"
                        : "زمان با پیشنهاد قیمت توافق می‌شود"
                    }
                    hintTone="amber"
                  />
                ) : null}
                {request.areaHectare != null ? (
                  <SpecCard
                    icon={<Ruler className="size-3.5 text-slate-400" />}
                    label="مساحت"
                    value={`${Number(request.areaHectare).toLocaleString("fa-IR")} هکتار`}
                  />
                ) : null}
                {request.budgetAmount != null ? (
                  <SpecCard
                    icon={<Wallet className="size-3.5 text-slate-400" />}
                    label="بودجه"
                    value={formatPrice(request.budgetAmount)}
                  />
                ) : null}
                {request.preferredPricingBasis ? (
                  <SpecCard
                    icon={<Wallet className="size-3.5 text-slate-400" />}
                    label="مبنای قیمت"
                    value={
                      SERVICE_PRICING_BASIS_LABELS[
                        request.preferredPricingBasis as ServicePricingBasis
                      ] ?? String(request.preferredPricingBasis)
                    }
                  />
                ) : null}
                {createdDate ? (
                  <SpecCard
                    icon={<Calendar className="size-3.5 text-slate-400" />}
                    label="تاریخ ثبت"
                    value={createdDate}
                  />
                ) : null}
                {request.delayNote ? (
                  <SpecCard
                    icon={<Clock className="size-3.5 text-amber-500" />}
                    label="توضیح تأخیر"
                    value={request.delayNote}
                    hintTone="amber"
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

        {(hasJobPin || (isLiveCategory && !hasJobPin)) && (
          <section className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-2 pb-1">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <MapPin className="size-4 text-emerald-600" aria-hidden />
                موقعیت محل کار
              </h3>
              {mapsHref ? (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800"
                >
                  مسیریابی
                  <ExternalLink className="size-3" />
                </a>
              ) : null}
            </div>
            {hasJobPin ? (
              <ProductDetailMap
                latitude={jobLat}
                longitude={jobLng}
                showTitle={false}
                previewHeight="180px"
                listingKind="job"
              />
            ) : (
              <p className="rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">
                برای شروع کار زنده، این درخواست باید پین محل کار داشته باشد.
              </p>
            )}
          </section>
        )}

        {needsVerificationToQuote ? (
          <section className="space-y-3 rounded-2xl border border-emerald-100 bg-emerald-50/80 p-4 shadow-sm">
            <p className="text-[13px] font-bold text-emerald-950">
              احراز هویت برای پیشنهاد روی درخواست عمومی
            </p>
            <p className="text-[12px] leading-6 text-emerald-900/90">
              درخواست‌های مستقیم به شما بدون احراز هم قابل پاسخ است. برای
              درخواست‌های عمومی منطقه، ابتدا نشان «خدمات‌دهنده تأییدشده» لازم
              است.
            </p>
            <Button
              asChild
              className="h-auto w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <Link href={serviceVerifyHref}>تکمیل پروفایل برای احراز</Link>
            </Button>
          </section>
        ) : null}

        {canQuote ? (
          <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Wallet className="size-4 text-emerald-600" aria-hidden />
                ثبت پیشنهاد قیمت + زمان
              </h3>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                {requestWindow
                  ? "قیمت و زمان پیشنهادی هر دو الزامی است. زمان ترجیحی کشاورز فقط راهنماست — همان بازه یا نوبت دیگری را انتخاب کنید."
                  : "قیمت و زمان پیشنهادی هر دو الزامی است — نوبت را از برنامه کاری‌تان انتخاب کنید."}
              </p>
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Input
                type="number"
                inputMode="decimal"
                placeholder="مبلغ پیشنهادی (تومان)"
                value={quotePrice}
                onChange={(e) => setQuotePrice(e.target.value)}
                className="h-11 rounded-xl"
              />
              <select
                value={quoteBasis}
                onChange={(e) =>
                  setQuoteBasis(
                    (e.target.value || "") as ServicePricingBasis | "",
                  )
                }
                className="h-11 min-w-[7.5rem] rounded-xl border border-input bg-background px-2.5 text-[12px] font-semibold"
                aria-label="واحد قیمت"
              >
                <option value="">واحد</option>
                {PRICING_OPTIONS.map((basis) => (
                  <option key={basis} value={basis}>
                    {SERVICE_PRICING_BASIS_LABELS[basis]}
                  </option>
                ))}
              </select>
            </div>

            {request.category === "GREENHOUSE" ? (
              <div className="space-y-2 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                <p className="text-[11px] font-bold text-emerald-900">جزئیات پیشنهاد برای مقایسه</p>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className="h-10 rounded-xl border bg-background px-2 text-[12px]"
                    value={quotePriceUnit}
                    onChange={(e) =>
                      setQuotePriceUnit(
                        e.target.value as typeof quotePriceUnit,
                      )
                    }
                  >
                    <option value="">واحد قیمت</option>
                    {Object.entries(GREENHOUSE_QUOTE_PRICE_UNIT_LABELS).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ),
                    )}
                  </select>
                  <select
                    className="h-10 rounded-xl border bg-background px-2 text-[12px]"
                    value={quotePriceType}
                    onChange={(e) =>
                      setQuotePriceType(
                        e.target.value as typeof quotePriceType,
                      )
                    }
                  >
                    <option value="">نوع قیمت</option>
                    {Object.entries(GREENHOUSE_QUOTE_PRICE_TYPE_LABELS).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ),
                    )}
                  </select>
                  <select
                    className="h-10 rounded-xl border bg-background px-2 text-[12px]"
                    value={quotePayment}
                    onChange={(e) =>
                      setQuotePayment(e.target.value as typeof quotePayment)
                    }
                  >
                    <option value="">شرایط پرداخت</option>
                    {Object.entries(GREENHOUSE_QUOTE_PAYMENT_LABELS).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ),
                    )}
                  </select>
                  <Input
                    value={quotePaymentNote}
                    onChange={(e) => setQuotePaymentNote(e.target.value)}
                    placeholder="مثلاً ۵۰٪ نقد + ۵۰٪ چک"
                    className="h-10"
                  />
                  <select
                    className="h-10 rounded-xl border bg-background px-2 text-[12px]"
                    value={quoteShipping}
                    onChange={(e) =>
                      setQuoteShipping(e.target.value as typeof quoteShipping)
                    }
                  >
                    <option value="">ارسال؟</option>
                    <option value="yes">ارسال دارد</option>
                    <option value="no">فقط تحویل از گلخانه</option>
                  </select>
                  <Input
                    value={quoteShippingNote}
                    onChange={(e) => setQuoteShippingNote(e.target.value)}
                    placeholder="هزینه / توضیح ارسال"
                    className="h-10"
                  />
                  <Input
                    inputMode="numeric"
                    value={quoteMinOrder}
                    onChange={(e) => setQuoteMinOrder(e.target.value)}
                    placeholder="حداقل سفارش"
                    className="h-10"
                  />
                  <Input
                    inputMode="numeric"
                    value={quoteValidDays}
                    onChange={(e) => setQuoteValidDays(e.target.value)}
                    placeholder="اعتبار پیشنهاد (روز)"
                    className="h-10"
                  />
                </div>
                {String(
                  (request.specialtyJson as { intent?: string } | null)?.intent ??
                    "",
                ) !== "CUSTOM" ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      inputMode="numeric"
                      placeholder="شناسه عرضه نشای آماده"
                      value={quoteInventoryId}
                      onChange={(event) => setQuoteInventoryId(event.target.value)}
                    />
                    <Input
                      inputMode="numeric"
                      placeholder="شناسه ظرفیت تولید / فضا"
                      value={quoteCapacityId}
                      onChange={(event) => setQuoteCapacityId(event.target.value)}
                    />
                    <p className="col-span-2 text-[11px] leading-5 text-muted-foreground">
                      یکی را پر کنید تا با انتخاب پیشنهاد، همان مقدار از عرضه کسر شود.
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            <Textarea
              placeholder="پیام اختیاری برای کشاورز"
              rows={2}
              value={quoteMessage}
              onChange={(event) => setQuoteMessage(event.target.value)}
              className="rounded-xl"
            />

            {requestWindow ? (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3 py-2">
                <p className="flex-1 text-[11px] leading-5 text-amber-950">
                  زمان ترجیحی کشاورز:{" "}
                  <strong>
                    {formatServiceWindow(request.windowFrom, request.windowTo)}
                  </strong>
                </p>
                {!quoteMatchesRequest ? (
                  <Button
                    type="button"
                    size="sm"
                    className="h-9 rounded-xl bg-amber-700 text-[11px] font-bold hover:bg-amber-800"
                    onClick={() => {
                      setQuoteFrom(requestWindow.from);
                      setQuoteTo(requestWindow.to);
                    }}
                  >
                    همان زمان ترجیحی
                  </Button>
                ) : (
                  <span className="rounded-full bg-amber-600 px-2.5 py-1 text-[10px] font-bold text-white">
                    بازه انتخاب شد
                  </span>
                )}
              </div>
            ) : null}

            <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-slate-800">
                  زمان پیشنهادی{" "}
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>
                </p>
              </div>

              {quoteRangeBusy ? (
                <AlertBanner>
                  این نوبت با کار پذیرفته‌شده یا بازه مسدود هم‌پوشانی دارد —
                  نوبت یا روز دیگری انتخاب کنید. می‌توانید چند کار در یک روز
                  داشته باشید اگر نوبت‌ها روی هم نیفتند.
                </AlertBanner>
              ) : null}

              {slotsQuery.isLoading ? (
                <Skeleton className="h-64 w-full rounded-3xl" />
              ) : (
                <ServiceAvailabilityCalendar
                  mode="range-pick"
                  slots={mySlots}
                  selectedFrom={quoteFrom}
                  selectedTo={quoteTo}
                  highlightFrom={requestWindow?.from ?? null}
                  highlightTo={requestWindow?.to ?? null}
                  focusDay={requestWindow?.from ?? null}
                  onRangeChange={(from, to) => {
                    setQuoteFrom(from);
                    setQuoteTo(to);
                  }}
                />
              )}

              {effectiveQuoteFrom && effectiveQuoteTo ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    {quoteSingleDay
                      ? "نوبت این روز (چند کار در یک روز مجاز است)"
                      : "برای بازه چندروزه فقط «تمام روز» ارسال می‌شود"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SERVICE_DAY_PARTS.map((part) => {
                      const disabled = !quoteSingleDay && part !== "FULL_DAY";
                      const active =
                        (quoteSingleDay ? quoteDayPart : "FULL_DAY") === part;
                      return (
                        <button
                          key={part}
                          type="button"
                          disabled={disabled}
                          onClick={() => setQuoteDayPart(part)}
                          className={cn(
                            "rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 transition-colors disabled:opacity-40",
                            active
                              ? "bg-emerald-700 text-white ring-emerald-800"
                              : "bg-white text-emerald-950 ring-emerald-200",
                          )}
                        >
                          {SERVICE_DAY_PART_LABELS[part]}
                        </button>
                      );
                    })}
                  </div>
                  {quoteIsoWindow ? (
                    <p className="text-[11px] text-muted-foreground">
                      پیشنهاد زمانی:{" "}
                      <strong className="text-foreground">
                        {formatServiceWindow(
                          quoteIsoWindow.from,
                          quoteIsoWindow.to,
                        )}
                      </strong>
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="text-[11px] text-amber-800">
                  برای ارسال پیشنهاد، زمان را از تقویم انتخاب کنید.
                </p>
              )}
            </div>
          </section>
        ) : null}

        {/* Bids zone — title sits above the section shell */}
        {isOwner ? (
          <div className="mt-6">
            <h3 className="mb-3 text-[15px] font-extrabold text-slate-900">
              پیشنهادهای خدمات‌دهندگان
            </h3>
            <section className="-mx-4 border-y-2 border-emerald-200/90 bg-gradient-to-b from-emerald-50 via-[#f3faf6] to-slate-50 px-4 py-5 shadow-[inset_0_1px_0_rgba(16,185,129,0.12)]">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
                <HandCoins className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] leading-5 text-slate-600">
                  این بخش جدا از مشخصات درخواست است — قیمت و زمان پیشنهادی
                  خدمات‌دهندگان را اینجا ببینید و یکی را بپذیرید.
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-sm">
                {quotes.length.toLocaleString("fa-IR")} پیشنهاد
              </span>
            </div>

            {quotes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-200/80 bg-white/80 px-4 py-10 text-center">
                <BadgePercent
                  className="mx-auto size-8 text-emerald-400"
                  aria-hidden
                />
                <p className="mt-3 text-[13px] font-bold text-slate-800">
                  هنوز پیشنهادی نیامده
                </p>
                <p className="mt-1 text-[12px] leading-5 text-slate-500">
                  {request.category === "GREENHOUSE"
                    ? "وقتی گلخانه پیشنهاد قیمت بفرستد، اینجا نمایش داده می‌شود."
                    : "وقتی خدمات‌دهنده قیمت بفرستد، اینجا نمایش داده می‌شود."}
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {quotes.map((quote) => {
                  const accepting =
                    acceptQuote.isPending &&
                    acceptQuote.variables?.quoteId === quote.id;
                  const rejecting =
                    rejectQuote.isPending &&
                    rejectQuote.variables?.quoteId === quote.id;
                  return (
                    <li key={quote.id}>
                      <QuoteOfferCard
                        quote={quote}
                        showProviderName
                        providerNoun={
                          request.category === "GREENHOUSE" ? "گلخانه" : "خدمات‌دهنده"
                        }
                      />
                      {canManageQuotes && quote.status === "PENDING" ? (
                        <div className="mt-2 flex gap-2">
                          <Button
                            size="sm"
                            className="h-11 flex-1 rounded-xl bg-emerald-600 text-[13px] font-bold shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
                            disabled={accepting || rejecting}
                            onClick={() =>
                              setConfirmQuoteAction({
                                type: "accept",
                                quoteId: quote.id,
                              })
                            }
                          >
                            {accepting ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : null}
                            پذیرش پیشنهاد
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-11 flex-1 rounded-xl border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                            disabled={accepting || rejecting}
                            onClick={() =>
                              setConfirmQuoteAction({
                                type: "reject",
                                quoteId: quote.id,
                              })
                            }
                          >
                            رد
                          </Button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          </div>
        ) : (
          <div className="mt-6">
            <h3 className="mb-3 text-[15px] font-extrabold text-slate-900">
              پیشنهاد ثبت‌شده توسط شما
            </h3>
            <section className="-mx-4 border-y-2 border-sky-200/90 bg-gradient-to-b from-sky-50 via-[#f0f7fc] to-slate-50 px-4 py-5">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-md shadow-sky-600/25">
                <HandCoins className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] leading-5 text-slate-600">
                  جدا از جزئیات درخواست بالا — وضعیت پیشنهاد قیمت شما اینجاست.
                </p>
              </div>
              {myPendingQuote ||
              quotes.some(
                (q) =>
                  (q.serviceProfileId ?? q.businessId) === myServiceProfileId,
              ) ? (
                <span className="shrink-0 rounded-full border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-bold text-sky-800 shadow-sm">
                  ۱ پیشنهاد
                </span>
              ) : null}
            </div>
            <div className="rounded-2xl border border-sky-100 bg-white p-1 shadow-sm">
              {myPendingQuote ? (
                <div className="p-2.5">
                  <QuoteOfferCard quote={myPendingQuote} />
                  <button
                    type="button"
                    className="mt-2 w-full py-2 text-[12px] font-medium text-rose-600"
                    disabled={withdrawQuote.isPending}
                    onClick={() =>
                      setConfirmQuoteAction({
                        type: "withdraw",
                        quoteId: myPendingQuote.id,
                      })
                    }
                  >
                    {withdrawQuote.isPending ? (
                      <Loader2 className="mx-auto size-3.5 animate-spin" />
                    ) : (
                      "لغو پیشنهاد"
                    )}
                  </button>
                </div>
              ) : (
                (() => {
                  const mine = quotes.find(
                    (q) =>
                      (q.serviceProfileId ?? q.businessId) ===
                      myServiceProfileId,
                  );
                  if (mine) {
                    return (
                      <div className="p-2.5">
                        <QuoteOfferCard quote={mine} />
                      </div>
                    );
                  }
                  return (
                    <div className="px-4 py-8 text-center">
                      <p className="text-[13px] font-bold text-slate-800">
                        هنوز پیشنهادی نفرستاده‌اید
                      </p>
                      <p className="mt-1 text-[12px] text-slate-500">
                        از فرم ثبت پیشنهاد بالاتر قیمت بفرستید.
                      </p>
                    </div>
                  );
                })()
              )}
            </div>
          </section>
          </div>
        )}

        {canCancel ? (
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            {!confirmCancel ? (
              <button
                type="button"
                className="w-full py-2 text-[13px] font-medium text-rose-600"
                onClick={() => {
                  setCancelReasonDraft("");
                  setConfirmCancel(true);
                }}
              >
                {cancelActionLabel}
              </button>
            ) : (
              <div className="space-y-3 rounded-xl border border-rose-100 bg-rose-50/60 p-3">
                <p className="text-[12px] leading-5 text-rose-900/90">
                  {request.status === "ACCEPTED" || request.status === "DELAYED"
                    ? "تا قبل از شروع کار، هر دو طرف می‌توانند لغو کنند. با لغو، توافق و زمان برنامه‌ریزی‌شده آزاد می‌شود و طرف مقابل مطلع می‌شود."
                    : "مطمئن هستید؟ بعد از لغو، پیشنهاد جدید پذیرفته نمی‌شود."}
                </p>
                {cancelReasonRequired ? (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="service-cancel-reason"
                      className="block text-[11px] font-semibold text-rose-950"
                    >
                      دلیل لغو (الزامی)
                    </label>
                    <Textarea
                      id="service-cancel-reason"
                      value={cancelReasonDraft}
                      onChange={(e) => setCancelReasonDraft(e.target.value)}
                      placeholder="مثلاً تغییر برنامه، مشکل فنی، یا توافق طرفین…"
                      className="min-h-[88px] resize-none border-rose-200 bg-white text-[13px]"
                      maxLength={1000}
                    />
                    <p className="text-[10px] text-rose-800/80">
                      حداقل ۱۰ نویسه
                      {cancelReasonTrimmed.length > 0
                        ? ` — ${cancelReasonTrimmed.length.toLocaleString("fa-IR")}`
                        : ""}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="service-cancel-reason-optional"
                      className="block text-[11px] font-medium text-slate-600"
                    >
                      توضیح (اختیاری)
                    </label>
                    <Textarea
                      id="service-cancel-reason-optional"
                      value={cancelReasonDraft}
                      onChange={(e) => setCancelReasonDraft(e.target.value)}
                      placeholder="در صورت تمایل دلیل را بنویسید…"
                      className="min-h-[72px] resize-none border-slate-200 bg-white text-[13px]"
                      maxLength={1000}
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 bg-white"
                    disabled={patchStatus.isPending}
                    onClick={() => {
                      setConfirmCancel(false);
                      setCancelReasonDraft("");
                    }}
                  >
                    انصراف
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    disabled={patchStatus.isPending || !cancelReasonReady}
                    onClick={() =>
                      patchStatus.mutate(
                        {
                          jobId: request.id,
                          status: "CANCELLED",
                          cancelReason: cancelReasonTrimmed || undefined,
                        },
                        {
                          onSuccess: () => {
                            setConfirmCancel(false);
                            setCancelReasonDraft("");
                          },
                        },
                      )
                    }
                  >
                    {patchStatus.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : null}
                    تأیید لغو
                  </Button>
                </div>
              </div>
            )}
          </section>
        ) : request.status === "IN_PROGRESS" &&
          (isOwner || isAcceptedProvider) ? (
          <section className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 shadow-sm">
            <p className="text-center text-[12px] leading-5 text-slate-600">
              {cancelHint ?? "پس از شروع کار، لغو از این مسیر ممکن نیست."}
            </p>
          </section>
        ) : null}

        {!isOwner ? (
          <ReportEntityLinks onReport={report.open} showSafetyLink={false} />
        ) : null}
      </main>

      {canQuote ? (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t border-slate-200 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md">
          <Button
            className="h-auto w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98]"
            disabled={
              createQuote.isPending ||
              quoteRangeBusy ||
              !quotePrice ||
              (quoteWindowRequired && !(quoteFrom ?? quoteTo))
            }
            onClick={submitQuote}
          >
            {createQuote.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : null}
            ارسال پیشنهاد قیمت
          </Button>
        </div>
      ) : null}

      {stickyActions && !canQuote ? (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t border-slate-200 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md">
          <div className="flex gap-2">
            {canRepost ? (
              <Button
                className="h-12 flex-1 rounded-xl bg-emerald-600 text-[13px] font-bold hover:bg-emerald-700"
                disabled={repostJob.isPending}
                onClick={() => repostJob.mutate(request.id)}
              >
                {repostJob.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                ثبت مجدد (۷۲ ساعت)
              </Button>
            ) : null}
            {againHref && !canRepost ? (
              <Button
                asChild
                className="h-12 flex-1 rounded-xl bg-emerald-600 text-[13px] font-bold hover:bg-emerald-700"
              >
                <Link href={againHref}>درخواست مجدد</Link>
              </Button>
            ) : null}
            {againHref && canRepost ? (
              <Button
                asChild
                variant="outline"
                className="h-12 flex-1 rounded-xl text-[13px] font-bold"
              >
                <Link href={againHref}>ویرایش و ثبت جدید</Link>
              </Button>
            ) : null}
            {showChatCta ? (
              <Button
                asChild
                variant={
                  canStart || canComplete || canRepost ? "outline" : "default"
                }
                className={cn(
                  "h-12 flex-1 rounded-xl text-[13px] font-bold",
                  !(canStart || canComplete || canRepost) &&
                    "bg-emerald-600 hover:bg-emerald-700",
                )}
              >
                <Link href={chatHref}>
                  <MessageCircle className="size-4" />
                  گفتگو
                </Link>
              </Button>
            ) : null}
            {canStart ? (
              <Button
                className="h-12 flex-1 rounded-xl bg-emerald-600 text-[13px] font-extrabold hover:bg-emerald-700"
                disabled={
                  patchStatus.isPending || (isLiveCategory && !hasJobPin)
                }
                onClick={() =>
                  patchStatus.mutate({
                    jobId: request.id,
                    status: "IN_PROGRESS",
                  })
                }
              >
                {patchStatus.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Play className="size-4" />
                )}
                شروع کار
              </Button>
            ) : null}
            {canComplete ? (
              <Button
                className="h-12 flex-1 rounded-xl bg-emerald-600 text-[13px] font-extrabold hover:bg-emerald-700"
                disabled={patchStatus.isPending}
                onClick={() => setConfirmComplete(true)}
              >
                {patchStatus.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                تکمیل کار
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      <Dialog
        open={confirmQuoteAction != null}
        onOpenChange={(open) => {
          if (
            !open &&
            !acceptQuote.isPending &&
            !rejectQuote.isPending &&
            !withdrawQuote.isPending
          ) {
            setConfirmQuoteAction(null);
          }
        }}
      >
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-base">
              {confirmQuoteAction?.type === "accept"
                ? "پذیرش پیشنهاد؟"
                : confirmQuoteAction?.type === "reject"
                  ? "رد پیشنهاد؟"
                  : "لغو پیشنهاد؟"}
            </DialogTitle>
            <DialogDescription className="text-xs leading-6">
              {confirmQuoteAction?.type === "accept"
                ? "با پذیرش این پیشنهاد، زمان پیشنهادی در برنامه کاری ارائه‌دهنده ثبت می‌شود و گفتگو باز می‌گردد."
                : confirmQuoteAction?.type === "reject"
                  ? "این پیشنهاد رد می‌شود و ارائه‌دهنده از طریق اعلان مطلع می‌گردد."
                  : "پیشنهاد قیمت شما پس گرفته می‌شود و می‌توانید دوباره پیشنهاد جدید ثبت کنید."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={
                acceptQuote.isPending ||
                rejectQuote.isPending ||
                withdrawQuote.isPending
              }
              onClick={() => setConfirmQuoteAction(null)}
            >
              انصراف
            </Button>
            {confirmQuoteAction?.type === "accept" ? (
              <Button
                type="button"
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700"
                disabled={acceptQuote.isPending}
                onClick={() => {
                  if (!confirmQuoteAction) return;
                  acceptQuote.mutate(
                    {
                      jobId: request.id,
                      quoteId: confirmQuoteAction.quoteId,
                    },
                    { onSuccess: () => setConfirmQuoteAction(null) },
                  );
                }}
              >
                {acceptQuote.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                بله، پذیرش شود
              </Button>
            ) : confirmQuoteAction?.type === "reject" ? (
              <Button
                type="button"
                variant="destructive"
                className="rounded-xl"
                disabled={rejectQuote.isPending}
                onClick={() => {
                  if (!confirmQuoteAction) return;
                  rejectQuote.mutate(
                    {
                      jobId: request.id,
                      quoteId: confirmQuoteAction.quoteId,
                    },
                    { onSuccess: () => setConfirmQuoteAction(null) },
                  );
                }}
              >
                {rejectQuote.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                بله، رد شود
              </Button>
            ) : (
              <Button
                type="button"
                variant="destructive"
                className="rounded-xl"
                disabled={withdrawQuote.isPending}
                onClick={() => {
                  if (!confirmQuoteAction) return;
                  withdrawQuote.mutate(
                    {
                      jobId: request.id,
                      quoteId: confirmQuoteAction.quoteId,
                    },
                    { onSuccess: () => setConfirmQuoteAction(null) },
                  );
                }}
              >
                {withdrawQuote.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                بله، لغو شود
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={confirmComplete}
        onOpenChange={(open) => {
          if (!open && !patchStatus.isPending) setConfirmComplete(false);
        }}
      >
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-base">تکمیل کار؟</DialogTitle>
            <DialogDescription className="text-xs leading-6">
              با تأیید، این درخواست خدمت به‌عنوان تکمیل‌شده ثبت می‌شود و طرف
              مقابل مطلع می‌گردد.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={patchStatus.isPending}
              onClick={() => setConfirmComplete(false)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700"
              disabled={patchStatus.isPending}
              onClick={() =>
                patchStatus.mutate(
                  {
                    jobId: request.id,
                    status: "COMPLETED",
                  },
                  { onSuccess: () => setConfirmComplete(false) },
                )
              }
            >
              {patchStatus.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              بله، تکمیل شود
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {!isOwner ? (
        <ListingReportDrawer
          open={report.isOpen}
          onOpenChange={report.onOpenChange}
          body={report.body}
          onBodyChange={report.setBody}
          error={report.error}
          isPending={report.isPending}
          onSubmit={() => void report.submit()}
        />
      ) : null}
    </div>
  );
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
          hintTone === "amber"
            ? "font-medium text-amber-700"
            : "text-slate-500",
        )}
      >
        {hint}
      </p>
    ) : null}
  </div>
);

const StatusPill = ({ label, tone }: { label: string; tone: StatusTone }) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
      tone === "success" &&
        "border-emerald-200/80 bg-emerald-100/80 text-emerald-800",
      tone === "warning" && "border-amber-200/80 bg-amber-50 text-amber-700",
      tone === "danger" && "border-rose-200 bg-rose-50 text-rose-700",
      tone === "info" && "border-sky-200 bg-sky-50 text-sky-700",
      tone === "neutral" && "border-slate-200 bg-slate-50 text-slate-600",
    )}
  >
    <span
      className={cn(
        "size-2 rounded-full",
        tone === "success" && "animate-pulse bg-emerald-500",
        tone === "warning" && "bg-amber-500",
        tone === "danger" && "bg-rose-500",
        tone === "info" && "bg-sky-500",
        tone === "neutral" && "bg-slate-400",
      )}
      aria-hidden
    />
    {label}
  </span>
);

const EmptyState = ({ text }: { text: string }) => (
  <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-8 text-center text-xs text-slate-500">
    {text}
  </p>
);

const AlertBanner = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">
    {children}
  </p>
);

const QuoteOfferCard = ({
  quote,
  showProviderName = false,
  providerNoun = "خدمات‌دهنده",
}: {
  quote: ServiceJobQuote;
  showProviderName?: boolean;
  providerNoun?: string;
}) => {
  const basis =
    quote.pricingBasis &&
    (SERVICE_PRICING_BASIS_LABELS[quote.pricingBasis as ServicePricingBasis] ??
      quote.pricingBasis);
  const providerName =
    quote.provider?.name ??
    quote.business?.name ??
    `${providerNoun} #${quote.serviceProfileId ?? quote.businessId ?? quote.id}`;
  const windowLabel = formatServiceWindow(
    quote.proposedWindowFrom,
    quote.proposedWindowTo,
  );

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-emerald-500/5">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "size-2.5 shrink-0 rounded-full",
              quote.status === "ACCEPTED"
                ? "bg-emerald-500"
                : quote.status === "PENDING"
                  ? "bg-amber-500"
                  : "bg-slate-400",
            )}
            aria-hidden
          />
          <span className="truncate text-[13px] font-extrabold text-slate-900">
            {showProviderName ? providerName : "پیشنهاد قیمت شما"}
          </span>
        </div>
        <StatusPill
          label={SERVICE_QUOTE_STATUS_LABELS[quote.status]}
          tone={quoteStatusTone(quote.status)}
        />
      </div>

      <div className="space-y-2.5 p-3.5">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2.5">
          <span className="text-[11px] font-semibold text-emerald-800">
            قیمت پیشنهادی
            {(() => {
              const spec = (quote.specialtyJson ?? {}) as Record<string, unknown>;
              const unit =
                typeof spec.priceUnit === "string"
                  ? GREENHOUSE_QUOTE_PRICE_UNIT_LABELS[
                      spec.priceUnit as keyof typeof GREENHOUSE_QUOTE_PRICE_UNIT_LABELS
                    ]
                  : null;
              const type =
                typeof spec.priceType === "string"
                  ? GREENHOUSE_QUOTE_PRICE_TYPE_LABELS[
                      spec.priceType as keyof typeof GREENHOUSE_QUOTE_PRICE_TYPE_LABELS
                    ]
                  : null;
              const bits = [unit, type, basis].filter(Boolean);
              return bits.length ? ` · ${bits.join(" · ")}` : basis ? ` · ${basis}` : "";
            })()}
          </span>
          <span className="text-sm font-extrabold tabular-nums text-emerald-900">
            {formatPrice(quote.price)}
          </span>
        </div>

        {(() => {
          const spec = (quote.specialtyJson ?? {}) as Record<string, unknown>;
          const lines: string[] = [];
          if (typeof spec.paymentTerms === "string") {
            const pay =
              GREENHOUSE_QUOTE_PAYMENT_LABELS[
                spec.paymentTerms as keyof typeof GREENHOUSE_QUOTE_PAYMENT_LABELS
              ] ?? spec.paymentTerms;
            lines.push(
              `پرداخت: ${pay}${typeof spec.paymentNote === "string" && spec.paymentNote.trim() ? ` (${spec.paymentNote.trim()})` : ""}`,
            );
          }
          if (spec.shippingAvailable === true) {
            lines.push(
              `ارسال: دارد${typeof spec.shippingNote === "string" && spec.shippingNote.trim() ? ` · ${spec.shippingNote.trim()}` : ""}`,
            );
          } else if (spec.shippingAvailable === false) {
            lines.push("ارسال: فقط تحویل از گلخانه");
          }
          if (spec.minOrderQty != null && Number(spec.minOrderQty) > 0) {
            const unit = greenhouseUnitLabel(
              typeof spec.minOrderUnit === "string" ? spec.minOrderUnit : null,
            );
            lines.push(
              `حداقل سفارش: ${Number(spec.minOrderQty).toLocaleString("fa-IR")}${unit ? ` ${unit}` : ""}`,
            );
          }
          if (typeof spec.validUntil === "string" && spec.validUntil) {
            const d = new Date(spec.validUntil);
            if (!Number.isNaN(d.getTime())) {
              lines.push(`معتبر تا: ${formatServiceDate(d.toISOString())}`);
            }
          }
          if (!lines.length) return null;
          return (
            <ul className="space-y-1 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-[11px] leading-5 text-slate-700">
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          );
        })()}

        {windowLabel ? (
          <div className="flex items-start gap-2 text-[12px] leading-5 text-slate-600">
            <CalendarRange className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
            <span>
              <span className="text-slate-500">زمان پیشنهادی: </span>
              <span className="font-bold text-slate-800">{windowLabel}</span>
            </span>
          </div>
        ) : (
          <div className="flex items-start gap-2 text-[12px] leading-5 text-slate-500">
            <CalendarRange className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
            زمان توافق نشده
          </div>
        )}

        {quote.message ? (
          <p className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-[12px] leading-5 text-slate-600">
            {quote.message}
          </p>
        ) : null}
      </div>
    </article>
  );
};
