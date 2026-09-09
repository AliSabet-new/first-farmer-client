"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  Loader2,
  MapPin,
  MessageCircle,
  Play,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import {
  useAcceptServiceQuote,
  useConfirmServiceReschedule,
  useCreateServiceQuote,
  usePatchServiceJobStatus,
  useProposeServiceReschedule,
  useRejectServiceQuote,
  useServiceJobDetail,
  useWithdrawServiceQuote,
} from "@/features/service-providers/api/use-service-jobs.api";
import {
  useMyServiceAvailabilitySlots,
  useMyServiceOutages,
} from "@/features/service-providers/api/use-service-manage.api";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import {
  jalaliDayEndExclusiveIso,
  jalaliDayStartIso,
  rangeIsEffectivelyFree,
  type JalaliYmd,
} from "@/features/service-providers/components/service-calendar.utils";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  PROFILE_SERVICE_PATH,
  serviceManagePath,
} from "@/features/service-providers/service-providers.routes";
import { profileRequestsPath } from "@/features/marketplace/marketplace-urls.utils";
import {
  SERVICE_PRICING_BASIS_LABELS,
  SERVICE_QUOTE_STATUS_LABELS,
  SERVICE_REQUEST_KIND_LABELS,
  SERVICE_REQUEST_STATUS_LABELS,
  formatServiceWindow,
  resolveServiceRequestKind,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

const PRICING_OPTIONS = Object.keys(
  SERVICE_PRICING_BASIS_LABELS,
) as ServicePricingBasis[];

const resolveMyServiceProfileId = (
  service: {
    id?: number;
    serviceProfileId?: number;
    businessId?: number;
  } | null,
) =>
  service?.serviceProfileId ?? service?.id ?? service?.businessId ?? null;

export type ServiceJobDetailPageViewProps = {
  jobId: number;
};

export const ServiceJobDetailPageView = ({
  jobId,
}: ServiceJobDetailPageViewProps) => {
  const router = useRouter();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const redirectedRef = useRef(false);
  const { data: request, isLoading, isError } = useServiceJobDetail(
    jobId,
    isAuthenticated,
  );
  const { data: hub } = useMyBusinessHub(Boolean(profile?.id));
  const acceptQuote = useAcceptServiceQuote();
  const rejectQuote = useRejectServiceQuote();
  const withdrawQuote = useWithdrawServiceQuote();
  const patchStatus = usePatchServiceJobStatus();
  const createQuote = useCreateServiceQuote();
  const proposeReschedule = useProposeServiceReschedule();
  const confirmReschedule = useConfirmServiceReschedule();

  const [quotePrice, setQuotePrice] = useState("");
  const [quoteMessage, setQuoteMessage] = useState("");
  const [quoteBasis, setQuoteBasis] = useState<ServicePricingBasis | "">("");
  const [quoteFrom, setQuoteFrom] = useState<JalaliYmd | null>(null);
  const [quoteTo, setQuoteTo] = useState<JalaliYmd | null>(null);
  const [rescheduleFrom, setRescheduleFrom] = useState<JalaliYmd | null>(null);
  const [rescheduleTo, setRescheduleTo] = useState<JalaliYmd | null>(null);

  const myServiceProfileId = resolveMyServiceProfileId(
    hub?.service as {
      id?: number;
      serviceProfileId?: number;
      businessId?: number;
    } | null,
  );
  const serviceActive = hub?.service?.status === "ACTIVE";

  const slotsQuery = useMyServiceAvailabilitySlots(
    undefined,
    isAuthenticated && serviceActive,
  );
  const outagesQuery = useMyServiceOutages(isAuthenticated && serviceActive);
  const mySlots = slotsQuery.data ?? [];
  const myFreeSlots = useMemo(
    () => mySlots.filter((slot) => slot.status === "FREE"),
    [mySlots],
  );
  const myOutages = useMemo(
    () =>
      (outagesQuery.data ?? []).filter((row) => row.status === "ACTIVE"),
    [outagesQuery.data],
  );
  const hasFreeWindows = myFreeSlots.length > 0;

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
      return serviceManagePath(
        request.category,
        resolveServiceRequestKind(request) === "DIRECT_INQUIRY"
          ? "inquiries"
          : "requests",
      );
    }
    return PROFILE_SERVICE_PATH;
  }, [profile?.id, request]);

  if (profileLoading || !isAuthenticated || isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-6" dir="rtl">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">درخواست خدمت یافت نشد</p>
        <Button
          variant="outline"
          className="mt-4 rounded-xl"
          onClick={() =>
            router.push(
              hub?.service
                ? PROFILE_SERVICE_PATH
                : profileRequestsPath({ domain: "service" }),
            )
          }
        >
          بازگشت
        </Button>
      </div>
    );
  }

  const kind = resolveServiceRequestKind(request);
  const isOwner =
    profile?.id != null && request.requesterUserId === profile.id;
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

  const canQuote =
    !isOwner &&
    serviceActive &&
    (request.status === "OPEN" || request.status === "QUOTED") &&
    !myPendingQuote &&
    (kind !== "DIRECT_INQUIRY" ||
      (myServiceProfileId != null && targetProfileId === myServiceProfileId)) &&
    (hub?.service?.categories == null ||
      !Array.isArray(hub.service.categories) ||
      hub.service.categories.includes(request.category as never));
  const quoteNeedsFreeDays = canQuote && !slotsQuery.isLoading && !hasFreeWindows;
  const quoteRangeInvalid =
    canQuote &&
    Boolean(quoteFrom && quoteTo) &&
    !rangeIsEffectivelyFree(quoteFrom!, quoteTo!, mySlots, myOutages);
  const canStart =
    !isOwner && isAssignedProvider && request.status === "ACCEPTED";
  const canComplete =
    (isOwner || isAssignedProvider) && request.status === "IN_PROGRESS";
  const canCancel =
    (isOwner || isAssignedProvider) &&
    ["OPEN", "QUOTED", "ACCEPTED", "DELAYED", "IN_PROGRESS"].includes(
      request.status,
    );
  const canProposeReschedule =
    !isOwner && isAssignedProvider && request.status === "DELAYED";
  const canConfirmReschedule = isOwner && request.status === "DELAYED";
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
  const hasJobPin =
    request.jobLatitude != null && request.jobLongitude != null;

  const submitQuote = () => {
    const price = Number(quotePrice);
    if (!Number.isFinite(price) || price <= 0) return;
    if (!quoteFrom || !quoteTo) return;
    if (!rangeIsEffectivelyFree(quoteFrom, quoteTo, mySlots, myOutages)) return;
    createQuote.mutate(
      {
        jobId: request.id,
        price,
        message: quoteMessage.trim() || undefined,
        pricingBasis: quoteBasis || undefined,
        offeringId: request.targetOfferingId ?? undefined,
        proposedWindowFrom: jalaliDayStartIso(quoteFrom),
        proposedWindowTo: jalaliDayEndExclusiveIso(quoteTo),
      },
      {
        onSuccess: () => {
          setQuotePrice("");
          setQuoteMessage("");
          setQuoteFrom(null);
          setQuoteTo(null);
        },
      },
    );
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-10" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push(backHref)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold">{request.title}</h1>
            <p className="text-[11px] text-muted-foreground">
              {SERVICE_REQUEST_STATUS_LABELS[request.status] ?? request.status}
            </p>
          </div>
        </div>
      </header>

      <main className="space-y-4 px-4 py-4">
        <section className="rounded-2xl border border-border/70 bg-card p-4 text-sm shadow-sm">
          <div className="mb-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
              {categoryLabel}
            </span>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {SERVICE_REQUEST_KIND_LABELS[kind]}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                (request.status === "OPEN" || request.status === "QUOTED") &&
                  "bg-amber-50 text-amber-800",
                (request.status === "ACCEPTED" ||
                  request.status === "IN_PROGRESS") &&
                  "bg-sky-50 text-sky-800",
                request.status === "DELAYED" &&
                  "bg-orange-50 text-orange-800",
                request.status === "COMPLETED" &&
                  "bg-emerald-50 text-emerald-800",
                (request.status === "CANCELLED" ||
                  request.status === "EXPIRED") &&
                  "bg-slate-100 text-slate-600",
              )}
            >
              {SERVICE_REQUEST_STATUS_LABELS[request.status] ?? request.status}
            </span>
          </div>

          {(request.cityName || request.provinceName || request.jobAddress) && (
            <div className="flex items-start gap-2 text-[12px] text-muted-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0" />
              <span>
                {[request.cityName, request.provinceName]
                  .filter(Boolean)
                  .join("، ")}
                {request.jobAddress ? (
                  <span className="mt-0.5 block text-foreground/80">
                    {request.jobAddress}
                  </span>
                ) : null}
              </span>
            </div>
          )}

          {request.areaHectare != null ? (
            <DetailRow
              label="مساحت"
              value={`${Number(request.areaHectare).toLocaleString("fa-IR")} هکتار`}
            />
          ) : null}
          {request.budgetAmount != null ? (
            <DetailRow
              label="بودجه"
              value={formatPrice(request.budgetAmount)}
            />
          ) : null}
          {formatServiceWindow(request.windowFrom, request.windowTo) ? (
            <DetailRow
              label="بازه ترجیحی"
              value={
                formatServiceWindow(request.windowFrom, request.windowTo)!
              }
            />
          ) : null}
          {request.windowFlexible ? (
            <DetailRow label="انعطاف زمانی" value="باز — هر زمان آزاد قابل قبول" />
          ) : null}
          {request.delayNote ? (
            <DetailRow label="توضیح تأخیر" value={request.delayNote} />
          ) : null}
          {request.preferredPricingBasis ? (
            <DetailRow
              label="مبنای قیمت"
              value={
                SERVICE_PRICING_BASIS_LABELS[
                  request.preferredPricingBasis as ServicePricingBasis
                ] ?? String(request.preferredPricingBasis)
              }
            />
          ) : null}
          {request.description ? (
            <div className="mt-3 border-t border-border/60 pt-3">
              <p className="text-[11px] font-medium text-muted-foreground">
                توضیحات
              </p>
              <p className="mt-1 text-[13px] leading-6 text-foreground/90">
                {request.description}
              </p>
            </div>
          ) : null}

          {showChatCta ? (
            <Button asChild className="mt-4 h-11 w-full rounded-xl font-bold">
              <Link href={chatHref}>
                <MessageCircle className="size-4" />
                رفتن به گفتگو
              </Link>
            </Button>
          ) : null}

          {(canStart || canComplete) && (
            <div className="mt-3 space-y-2">
              <div className="flex gap-2">
                {canStart ? (
                  <Button
                    className="flex-1 rounded-xl"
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
                    className="flex-1 rounded-xl"
                    disabled={patchStatus.isPending}
                    onClick={() => {
                      if (
                        !window.confirm("آیا از تکمیل این کار مطمئن هستید؟")
                      ) {
                        return;
                      }
                      patchStatus.mutate({
                        jobId: request.id,
                        status: "COMPLETED",
                      });
                    }}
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
              {isLiveCategory && canStart ? (
                <p className="text-[11px] leading-5 text-muted-foreground">
                  {hasJobPin
                    ? "با شروع کار، موقعیت شما به محل این درخواست می‌رود و وضعیت مشغول می‌شود."
                    : "این درخواست پین محل کار ندارد؛ شروع کار ممکن نیست."}
                </p>
              ) : null}
              {isLiveCategory && canComplete ? (
                <p className="text-[11px] leading-5 text-muted-foreground">
                  با تکمیل کار، روی همین محل به‌عنوان آزاد برای کار بعدی می‌مانید.
                </p>
              ) : null}
            </div>
          )}

          {canCancel ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full rounded-xl text-rose-600"
              disabled={patchStatus.isPending}
              onClick={() => {
                if (!window.confirm("درخواست خدمت لغو شود؟")) return;
                patchStatus.mutate({
                  jobId: request.id,
                  status: "CANCELLED",
                });
              }}
            >
              {patchStatus.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              لغو درخواست خدمت
            </Button>
          ) : null}
        </section>

        {canQuote ? (
          <section className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
            <h2 className="text-sm font-bold">ثبت پیشنهاد قیمت + زمان</h2>
            <p className="text-[11px] leading-5 text-muted-foreground">
              زمان پیشنهادی باید روی روز آزاد تقویم شما باشد.{" "}
              <Link
                href={
                  isServiceCategoryPhase0(request.category)
                    ? serviceManagePath(request.category, "calendar")
                    : PROFILE_SERVICE_PATH
                }
                className="font-semibold text-primary underline-offset-2 hover:underline"
              >
                مدیریت تقویم
              </Link>
            </p>
            {quoteNeedsFreeDays ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">
                روز آزادی در تقویم ندارید. اول تقویم را آزاد کنید، بعد پیشنهاد بفرستید.
              </p>
            ) : null}
            {quoteRangeInvalid ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">
                بازه انتخابی شامل روز مشغول یا مسدود است. فقط روزهای آزاد را انتخاب کنید.
              </p>
            ) : null}
            <Input
              type="number"
              inputMode="decimal"
              placeholder="مبلغ پیشنهادی (تومان)"
              value={quotePrice}
              onChange={(e) => setQuotePrice(e.target.value)}
              className="h-11 rounded-xl"
            />
            {slotsQuery.isLoading ? (
              <Skeleton className="h-64 w-full rounded-3xl" />
            ) : (
              <ServiceAvailabilityCalendar
                mode="range-pick"
                slots={mySlots}
                outages={myOutages}
                requireFree
                selectedFrom={quoteFrom}
                selectedTo={quoteTo}
                onRangeChange={(from, to) => {
                  setQuoteFrom(from);
                  setQuoteTo(to);
                }}
              />
            )}
            <div>
              <p className="mb-2 text-[12px] font-medium text-muted-foreground">
                واحد قیمت
              </p>
              <div className="flex flex-wrap gap-2">
                {PRICING_OPTIONS.map((basis) => {
                  const active = quoteBasis === basis;
                  return (
                    <button
                      key={basis}
                      type="button"
                      onClick={() => setQuoteBasis(active ? "" : basis)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                        active
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:bg-muted/60",
                      )}
                    >
                      {SERVICE_PRICING_BASIS_LABELS[basis]}
                    </button>
                  );
                })}
              </div>
            </div>
            <Textarea
              placeholder="پیام اختیاری برای کشاورز"
              rows={2}
              value={quoteMessage}
              onChange={(e) => setQuoteMessage(e.target.value)}
              className="rounded-xl"
            />
            <Button
              className="h-11 w-full rounded-xl font-bold"
              disabled={
                createQuote.isPending ||
                quoteNeedsFreeDays ||
                quoteRangeInvalid ||
                !quotePrice ||
                !quoteFrom ||
                !quoteTo
              }
              onClick={submitQuote}
            >
              {createQuote.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              ارسال پیشنهاد قیمت
            </Button>
          </section>
        ) : null}

        {canProposeReschedule || canConfirmReschedule ? (
          <section className="space-y-3 rounded-2xl border border-orange-200 bg-orange-50/50 p-4 shadow-sm">
            <h2 className="text-sm font-bold text-orange-950">
              زمان‌بندی مجدد (تأخیر)
            </h2>
            {request.delayNote ? (
              <p className="text-[12px] leading-5 text-orange-900/80">
                {request.delayNote}
              </p>
            ) : (
              <p className="text-[12px] leading-5 text-orange-900/80">
                کار به‌خاطر مشکل تجهیزات تأخیر خورده است.
              </p>
            )}
            {formatServiceWindow(
              request.proposedRescheduleFrom,
              request.proposedRescheduleTo,
            ) ? (
              <p className="rounded-xl bg-white/70 px-3 py-2 text-[12px] font-semibold text-orange-950">
                زمان پیشنهادی:{" "}
                {formatServiceWindow(
                  request.proposedRescheduleFrom,
                  request.proposedRescheduleTo,
                )}
              </p>
            ) : canConfirmReschedule ? (
              <p className="text-[12px] leading-5 text-orange-900/80">
                منتظر پیشنهاد زمان جدید از خدمات‌دهنده هستید.
              </p>
            ) : null}
            {canProposeReschedule ? (
              <>
                <ServiceAvailabilityCalendar
                  mode="range-pick"
                  slots={mySlots}
                  outages={myOutages}
                  requireFree
                  selectedFrom={rescheduleFrom}
                  selectedTo={rescheduleTo}
                  onRangeChange={(from, to) => {
                    setRescheduleFrom(from);
                    setRescheduleTo(to);
                  }}
                />
                <Button
                  className="h-11 w-full rounded-xl font-bold"
                  disabled={
                    proposeReschedule.isPending ||
                    !hasFreeWindows ||
                    !rescheduleFrom ||
                    !rescheduleTo
                  }
                  onClick={() => {
                    if (!rescheduleFrom || !rescheduleTo) return;
                    proposeReschedule.mutate({
                      jobId: request.id,
                      proposedWindowFrom: jalaliDayStartIso(rescheduleFrom),
                      proposedWindowTo: jalaliDayEndExclusiveIso(rescheduleTo),
                    });
                  }}
                >
                  {proposeReschedule.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : null}
                  پیشنهاد زمان جایگزین
                </Button>
              </>
            ) : null}
            {canConfirmReschedule ? (
              <Button
                className="h-11 w-full rounded-xl font-bold"
                disabled={
                  confirmReschedule.isPending ||
                  !request.proposedRescheduleFrom ||
                  !request.proposedRescheduleTo
                }
                onClick={() => {
                  confirmReschedule.mutate({
                    jobId: request.id,
                    proposedWindowFrom:
                      request.proposedRescheduleFrom ?? undefined,
                    proposedWindowTo:
                      request.proposedRescheduleTo ?? undefined,
                  });
                }}
              >
                {confirmReschedule.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                تأیید زمان جدید
              </Button>
            ) : null}
          </section>
        ) : null}

        {myPendingQuote ? (
          <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
            <p className="text-sm font-semibold">
              پیشنهاد شما: {formatPrice(myPendingQuote.price)}
              {myPendingQuote.pricingBasis ? (
                <span className="mr-1 text-[11px] font-normal text-muted-foreground">
                  /{" "}
                  {SERVICE_PRICING_BASIS_LABELS[
                    myPendingQuote.pricingBasis as ServicePricingBasis
                  ] ?? myPendingQuote.pricingBasis}
                </span>
              ) : null}
            </p>
            {formatServiceWindow(
              myPendingQuote.proposedWindowFrom,
              myPendingQuote.proposedWindowTo,
            ) ? (
              <p className="mt-2 text-[12px] text-muted-foreground">
                زمان:{" "}
                {formatServiceWindow(
                  myPendingQuote.proposedWindowFrom,
                  myPendingQuote.proposedWindowTo,
                )}
              </p>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full rounded-xl text-rose-600"
              disabled={withdrawQuote.isPending}
              onClick={() => {
                if (!window.confirm("پیشنهاد قیمت پس گرفته شود؟")) return;
                withdrawQuote.mutate({
                  jobId: request.id,
                  quoteId: myPendingQuote.id,
                });
              }}
            >
              {withdrawQuote.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              پس گرفتن پیشنهاد
            </Button>
          </section>
        ) : null}

        <section className="space-y-3">
          <h2 className="px-0.5 text-sm font-bold">
            پیشنهادهای قیمت ({quotes.length.toLocaleString("fa-IR")})
          </h2>
          {quotes.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card px-4 py-8 text-center text-xs text-muted-foreground shadow-sm">
              هنوز پیشنهاد قیمتی ثبت نشده
            </p>
          ) : (
            quotes.map((quote) => {
              const accepting =
                acceptQuote.isPending &&
                acceptQuote.variables?.quoteId === quote.id;
              const rejecting =
                rejectQuote.isPending &&
                rejectQuote.variables?.quoteId === quote.id;
              const basis =
                quote.pricingBasis &&
                (SERVICE_PRICING_BASIS_LABELS[
                  quote.pricingBasis as ServicePricingBasis
                ] ??
                  quote.pricingBasis);
              const providerName =
                quote.provider?.name ??
                quote.business?.name ??
                `خدمات‌دهنده #${quote.serviceProfileId ?? quote.businessId ?? quote.id}`;

              return (
                <div
                  key={quote.id}
                  className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{providerName}</p>
                      <p className="mt-1 text-lg font-bold text-primary">
                        {formatPrice(quote.price)}
                        {basis ? (
                          <span className="mr-1 text-[10px] font-normal text-muted-foreground">
                            / {basis}
                          </span>
                        ) : null}
                      </p>
                      {formatServiceWindow(
                        quote.proposedWindowFrom,
                        quote.proposedWindowTo,
                      ) ? (
                        <p className="mt-1 text-[11px] font-medium text-foreground/80">
                          زمان:{" "}
                          {formatServiceWindow(
                            quote.proposedWindowFrom,
                            quote.proposedWindowTo,
                          )}
                        </p>
                      ) : null}
                      {quote.message ? (
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">
                          {quote.message}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        quote.status === "PENDING" &&
                          "bg-amber-50 text-amber-700",
                        quote.status === "ACCEPTED" &&
                          "bg-emerald-50 text-emerald-700",
                        quote.status === "REJECTED" &&
                          "bg-rose-50 text-rose-700",
                        quote.status === "WITHDRAWN" &&
                          "bg-slate-100 text-slate-600",
                      )}
                    >
                      {SERVICE_QUOTE_STATUS_LABELS[quote.status]}
                    </span>
                  </div>
                  {canManageQuotes && quote.status === "PENDING" ? (
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 rounded-xl"
                        disabled={accepting}
                        onClick={() => {
                          if (
                            !window.confirm(
                              "با پذیرش این پیشنهاد، گفتگو با ارائه‌دهنده باز می‌شود. ادامه؟",
                            )
                          ) {
                            return;
                          }
                          acceptQuote.mutate({
                            jobId: request.id,
                            quoteId: quote.id,
                          });
                        }}
                      >
                        {accepting ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : null}
                        پذیرش
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 rounded-xl text-rose-600"
                        disabled={rejecting}
                        onClick={() => {
                          if (!window.confirm("این پیشنهاد رد شود؟")) return;
                          rejectQuote.mutate({
                            jobId: request.id,
                            quoteId: quote.id,
                          });
                        }}
                      >
                        رد
                      </Button>
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
};

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="mt-2 flex items-center justify-between gap-3 text-[12px]">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-semibold">{value}</span>
  </div>
);
