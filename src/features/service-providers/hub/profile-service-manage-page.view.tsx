"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import {
  CalendarRange,
  ChevronLeft,
  Inbox,
  MapPin,
  Phone,
  Ruler,
  Settings2,
  Wallet,
} from "lucide-react";

import { Image } from "@/components/app-image";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useServiceJobs } from "@/features/service-providers/api/use-service-jobs.api";
import { ServiceManageCalendarPanel } from "@/features/service-providers/hub/service-manage-calendar-panel.view";
import { ServiceManageLocationPanel } from "@/features/service-providers/hub/service-manage-location-panel.view";
import {
  CLIENT_SERVICE_CATEGORIES_PHASE0,
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  PROFILE_SERVICE_PATH,
  serviceCompletePath,
  serviceEditPath,
  serviceJobDetailPath,
  serviceManagePath,
} from "@/features/service-providers/service-providers.routes";
import { useServiceTrustSummary } from "@/features/trust/api/use-service-trust.api";
import { ServiceProfileCompletionPanel } from "@/features/trust/components/service-profile-completion-panel.view";
import { VerifyToAccessRequestsGate } from "@/features/trust/components/verify-to-access-requests-gate.view";
import { TRUST_LEVEL } from "@/features/trust/trust.types";
import {
  SERVICE_PRICING_BASIS_LABELS,
  SERVICE_REQUEST_STATUS_LABELS,
  formatServiceDate,
  formatServiceWindow,
  type ServiceJobRequest,
  type ServicePricingBasis,
  type ServiceRequestStatus,
} from "@/features/service-providers/types";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { cn } from "@/lib/utils";

const CATEGORY_QUERY = parseAsStringLiteral([
  ...CLIENT_SERVICE_CATEGORIES_PHASE0,
]);

const CARD =
  "rounded-2xl bg-white/90 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]";

const TERMINAL_JOB_STATUSES = new Set(["CANCELLED", "EXPIRED", "COMPLETED"]);
const ACTIONABLE_JOB_STATUSES = new Set(["OPEN", "QUOTED"]);
const ACTIVE_WORK_STATUSES = new Set(["ACCEPTED", "IN_PROGRESS"]);

const inboxRank = (status: string) => {
  if (status === "OPEN" || status === "QUOTED") return 0;
  if (status === "DELAYED") return 1;
  if (status === "ACCEPTED") return 2;
  if (status === "IN_PROGRESS") return 3;
  return 4;
};

const visibleInbox = (rows: ServiceJobRequest[]) =>
  [...rows]
    .filter((row) => !TERMINAL_JOB_STATUSES.has(row.status))
    .sort((a, b) => {
      const rank = inboxRank(a.status) - inboxRank(b.status);
      if (rank !== 0) return rank;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

const MAIN_TABS: Array<{
  id: "requests" | "calendar";
  label: string;
}> = [
  { id: "requests", label: "درخواست‌ها" },
  { id: "calendar", label: "تقویم" },
];

export const ProfileServiceManagePageView = () => {
  const router = useRouter();
  const goBack = useNavigateBack(PROFILE_SERVICE_PATH);
  const [categoryParam] = useQueryState("category", CATEGORY_QUERY);
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(["requests", "inquiries", "calendar", "location"])
      .withDefault("requests")
      .withOptions({
        clearOnDefault: false,
        history: "replace",
        shallow: true,
      }),
  );
  const { data: hub, isLoading, isError } = useMyBusinessHub();
  const service = hub?.service ?? null;
  const serviceActive = service?.status === "ACTIVE";

  const activeCategories = useMemo(
    () => (service?.categories ?? []).filter(isServiceCategoryPhase0),
    [service?.categories],
  );

  const category: ServiceCategoryPhase0 | null =
    categoryParam ??
    (activeCategories.length === 1 ? activeCategories[0]! : null);

  const categoryReady =
    Boolean(category) &&
    Boolean(category && activeCategories.includes(category));

  const config = category ? SERVICE_CATEGORY_CONFIG[category] : null;
  const supportsLivePresence = Boolean(config?.supportsLivePresence);
  const serviceVerified =
    (service?.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED;
  const { data: trust, isLoading: trustLoading } = useServiceTrustSummary(Boolean(service));

  const requestsQuery = useServiceJobs("provider", {
    category: category ?? undefined,
    enabled: categoryReady,
  });

  const filterByCategory = (rows: ServiceJobRequest[]) =>
    category ? rows.filter((row) => row.category === category) : rows;

  const allRequests = visibleInbox(filterByCategory(requestsQuery.data ?? []));
  const myProfileId =
    (service as { serviceProfileId?: number; id?: number; businessId?: number } | null)
      ?.serviceProfileId ??
    service?.id ??
    (service as { businessId?: number } | null)?.businessId ??
    null;
  const isMine = (row: ServiceJobRequest) => {
    if (myProfileId == null) return false;
    const target = row.targetServiceProfileId ?? row.targetBusinessId ?? null;
    const accepted = row.acceptedServiceProfileId ?? null;
    return target === myProfileId || accepted === myProfileId;
  };
  const actionableRequests = allRequests.filter((row) =>
    ACTIONABLE_JOB_STATUSES.has(row.status),
  );
  const directRequests = actionableRequests.filter((row) => isMine(row));
  const activeWork = allRequests.filter(
    (row) => ACTIVE_WORK_STATUSES.has(row.status) && isMine(row),
  );

  const tabCounts = {
    requests: serviceVerified
      ? actionableRequests.length
      : directRequests.length + activeWork.length,
    calendar: activeWork.length,
  };
  const isCalendarSection = tab === "calendar" || tab === "location";
  const activeTab = tab === "inquiries" ? "requests" : tab;
  const defaultedTabRef = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (!service) return;
    if (activeCategories.length > 1 && !categoryParam) {
      router.replace(PROFILE_SERVICE_PATH);
      return;
    }
    if (!categoryParam && category) {
      router.replace(serviceManagePath(category));
      return;
    }
    if (tab === "inquiries") {
      void setTab("requests");
      return;
    }
    if (tab === "location" && !supportsLivePresence) {
      void setTab("calendar");
      return;
    }
    if (typeof window === "undefined") return;
    if (defaultedTabRef.current) return;
    if (new URLSearchParams(window.location.search).has("tab")) {
      defaultedTabRef.current = true;
      return;
    }
    if (requestsQuery.isLoading) return;
    defaultedTabRef.current = true;
    void setTab(activeWork.length > 0 ? "calendar" : "requests");
  }, [
    isLoading,
    service,
    activeCategories.length,
    categoryParam,
    category,
    router,
    setTab,
    tab,
    supportsLivePresence,
    requestsQuery.isLoading,
    activeWork.length,
  ]);

  if (isLoading || (!categoryParam && activeCategories.length > 1)) {
    return (
      <div
        className="mx-auto min-h-dvh max-w-md space-y-4 bg-[#f6f8f6] px-5 py-5"
        dir="rtl"
      >
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !service || !category || !categoryReady || !config) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">خدمت یافت نشد</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push(PROFILE_SERVICE_PATH)}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  const logo = resolveStorageUrl(service.logoUrl ?? service.logoPath ?? null);
  const location = [service.cityName, service.provinceName]
    .filter(Boolean)
    .join("، ");
  const tradeName = service.name?.trim() || config.labelFa;
  const contactPhone =
    service.contactPhone ?? hub?.business?.contactPhone ?? null;
  const isActive = Boolean(categoryReady);

  const activeList = actionableRequests;
  const listLoading = requestsQuery.isLoading;
  const listError = requestsQuery.isError;
  const listRefetch = requestsQuery.refetch;

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#fafbfa] pb-10 text-slate-800"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={tradeName}
        subtitle={config.labelFa}
        onBack={goBack}
        centerTitle
        borderClassName="border-transparent"
        className="bg-[#fafbfa]/95"
        right={
          isActive ? (
            <Link
              href={serviceEditPath(category)}
              className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
              aria-label="ویرایش پروفایل"
            >
              <Settings2 className="size-4" />
            </Link>
          ) : (
            <span className="size-8 shrink-0" aria-hidden />
          )
        }
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "flex flex-col gap-4 px-4 pb-5")}>
        <section className="relative rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-slate-100 bg-slate-900 shadow-inner">
              {logo ? (
                <Image
                  src={logo}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-xl font-bold text-emerald-300">
                  {tradeName.charAt(0) || "خ"}
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col items-stretch pt-1 text-right">
              <div className="mb-1 flex min-w-0 flex-wrap items-center justify-start gap-1.5">
                <h1 className="truncate text-xl font-extrabold text-slate-900">
                  {tradeName}
                </h1>
                {service.status && service.status !== "ACTIVE" ? (
                  <BusinessStatusBadge status={service.status} />
                ) : null}
              </div>
              <p className="mb-3 text-xs font-medium leading-relaxed text-slate-500">
                {config.labelFa}
                {location ? ` · ${location}` : ""}
              </p>
              {contactPhone ? (
                <a
                  href={`tel:${contactPhone}`}
                  className="inline-flex items-center justify-start gap-2 self-start text-sm font-semibold tracking-wide text-slate-600 transition hover:text-emerald-600"
                >
                  <Phone className="size-4 text-emerald-600" />
                  <span dir="ltr">{contactPhone}</span>
                </a>
              ) : null}
            </div>
          </div>
        </section>

        {!serviceActive ? (
          <div className="space-y-2 rounded-2xl bg-amber-50 px-3.5 py-3 text-[12px] leading-6 text-amber-950 ring-1 ring-amber-200/80">
            <p>
              پروفایل شما توسط مدیریت غیرفعال شده است. از لیست و نقشه عمومی حذف
              شده‌اید و تا فعال‌سازی مجدد نمی‌توانید درخواست ببینید، پیشنهاد بدهید یا
              تقویم را مدیریت کنید.
            </p>
            {service?.statusReason?.trim() ? (
              <p className="rounded-xl bg-white/80 px-3 py-2 font-medium">
                دلیل: {service.statusReason.trim()}
              </p>
            ) : null}
            <Link
              href="/support/tickets/new"
              className="inline-flex font-bold text-emerald-800 underline underline-offset-2"
            >
              ثبت تیکت پشتیبانی
            </Link>
          </div>
        ) : null}

        {serviceActive ? (
          <ServiceProfileCompletionPanel enabled={Boolean(service)} />
        ) : null}

        <nav className="sticky top-[53px] z-30 -mx-4 px-4 pb-1 pt-1 backdrop-blur-sm">
          <div className="flex gap-1 rounded-2xl bg-slate-200/60 p-1.5">
            {MAIN_TABS.map((option) => {
              const active =
                option.id === "calendar"
                  ? isCalendarSection
                  : activeTab === option.id;
              const count =
                option.id === "requests"
                  ? tabCounts.requests
                  : option.id === "calendar"
                    ? tabCounts.calendar
                    : undefined;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    void setTab(option.id);
                  }}
                  className={cn(
                    "relative flex h-10 min-w-0 flex-1 items-center justify-center rounded-xl px-1 transition",
                    active
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800",
                  )}
                >
                  {count != null ? (
                    <TabCountLabel
                      label={option.label}
                      count={count}
                      active={active}
                    />
                  ) : (
                    <span className="text-[12px] font-semibold">
                      {option.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="space-y-3 px-4 pt-1">
          {!isCalendarSection ? (
            !isActive ? (
              <EmptyState
                icon={<Inbox className="size-5" />}
                title="خدمت غیرفعال است"
                subtitle="برای دریافت درخواست، خدمت باید فعال باشد."
              />
            ) : listError ? (
              <div className={cn(CARD, "px-4 py-8 text-center")}>
                <p className="text-[13px] font-bold text-rose-800">
                  دریافت فهرست ناموفق بود
                </p>
                <p className="mt-1 text-[12px] text-rose-700/80">
                  {requestsQuery.error?.message || "لطفاً دوباره تلاش کنید."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4 rounded-xl"
                  onClick={() => void listRefetch()}
                >
                  تلاش دوباره
                </Button>
              </div>
            ) : listLoading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-36 w-full rounded-2xl" />
                <Skeleton className="h-36 w-full rounded-2xl" />
              </div>
            ) : (
              <div className="space-y-3">
                {!serviceVerified ? (
                  <VerifyToAccessRequestsGate
                    variant="service"
                    verifyHref={serviceCompletePath()}
                    trustLevel={service?.trustLevel}
                    reviewStatus={trust?.specialtyReviewStatus}
                    rejectReason={trust?.specialtyRejectReason}
                    isLoading={trustLoading}
                    forceGate
                  />
                ) : null}

                {activeWork.length > 0 ? (
                  <section className="space-y-2">
                    <h3 className="px-0.5 text-[12px] font-bold text-muted-foreground">
                      کارهای جاری (
                      {activeWork.length.toLocaleString("fa-IR")})
                    </h3>
                    {activeWork.map((request) => (
                      <JobCard key={`work-${request.id}`} request={request} />
                    ))}
                  </section>
                ) : null}

                {serviceVerified ? (
                  activeList.length === 0 && activeWork.length === 0 ? (
                    <EmptyState
                      icon={<Inbox className="size-5" />}
                      title="درخواستی ندارید"
                      subtitle="وقتی کشاورز درخواست خدمت بفرستد، اینجا می‌بینید و پیشنهاد قیمت می‌دهید."
                    />
                  ) : activeList.length > 0 ? (
                    <section className="space-y-2">
                      {activeWork.length > 0 ? (
                        <h3 className="px-0.5 text-[12px] font-bold text-muted-foreground">
                          درخواست‌های باز
                        </h3>
                      ) : null}
                      {activeList.map((request) => (
                        <JobCard key={request.id} request={request} />
                      ))}
                    </section>
                  ) : null
                ) : directRequests.length > 0 ? (
                  <section className="space-y-2">
                    <h3 className="px-0.5 text-[12px] font-bold text-muted-foreground">
                      درخواست‌های مستقیم به شما
                    </h3>
                    {directRequests.map((request) => (
                      <JobCard key={request.id} request={request} />
                    ))}
                  </section>
                ) : null}
              </div>
            )
          ) : (
            <div className="space-y-3">
              {supportsLivePresence ? (
                <Accordion
                  type="single"
                  collapsible
                  defaultValue={tab === "location" ? "location" : undefined}
                  className={cn(CARD, "px-3")}
                >
                  <AccordionItem value="location" className="border-0">
                    <AccordionTrigger className="py-3 text-[13px] font-bold hover:no-underline">
                      موقعیت روی نقشه
                    </AccordionTrigger>
                    <AccordionContent className="pb-3">
                      <ServiceManageLocationPanel
                        supportsLivePresence={supportsLivePresence}
                        presenceSharingEnabled={Boolean(
                          service.presenceSharingEnabled,
                        )}
                        initialLatitude={
                          service.latitude != null
                            ? Number(service.latitude)
                            : null
                        }
                        initialLongitude={
                          service.longitude != null
                            ? Number(service.longitude)
                            : null
                        }
                        categoryLabel={config.shortLabelFa}
                      />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              ) : null}
              <ServiceManageCalendarPanel enabled={isActive} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const EmptyState = ({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
}) => (
  <div className={cn(CARD, "px-4 py-10 text-center")}>
    <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
      {icon}
    </span>
    <p className="mt-3 text-[13px] font-bold">{title}</p>
    <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
      {subtitle}
    </p>
  </div>
);

const JobCard = ({ request }: { request: ServiceJobRequest }) => {
  const windowLabel =
    formatServiceWindow(request.windowFrom, request.windowTo) ??
    (isServiceCategoryPhase0(request.category) &&
    !SERVICE_CATEGORY_CONFIG[request.category].needsScheduling
      ? "زمان توافق نشده"
      : null);
  const createdLabel = formatServiceDate(request.createdAt);
  const placeLine = [request.cityName, request.provinceName]
    .filter(Boolean)
    .join("، ");
  const locationValue =
    request.jobAddress?.trim() ||
    request.locationLabel ||
    placeLine ||
    null;
  const areaValue =
    request.areaHectare != null && String(request.areaHectare).trim() !== ""
      ? `${Number(request.areaHectare).toLocaleString("fa-IR")} هکتار`
      : null;
  const budgetValue =
    request.budgetAmount != null && Number(request.budgetAmount) > 0
      ? formatPrice(request.budgetAmount)
      : null;
  const pricingHint =
    request.preferredPricingBasis &&
    SERVICE_PRICING_BASIS_LABELS[
      request.preferredPricingBasis as ServicePricingBasis
    ]
      ? SERVICE_PRICING_BASIS_LABELS[
          request.preferredPricingBasis as ServicePricingBasis
        ]
      : null;
  const quoteCount = request.quotes?.length ?? request.quoteCount ?? 0;
  const unread = Boolean(request.providerUnread);
  const needsQuote =
    request.status === "OPEN" || request.status === "QUOTED";
  const descriptionSnippet = request.description?.trim()
    ? request.description.trim().length > 72
      ? `${request.description.trim().slice(0, 72)}…`
      : request.description.trim()
    : null;

  const ctaLabel = needsQuote ? "ارسال پیشنهاد" : "مشاهده جزئیات";

  const metaRows: Array<{ icon: ReactNode; label: string; value: string }> =
    [];
  if (windowLabel) {
    metaRows.push({
      icon: <CalendarRange className="size-3.5" />,
      label:
        formatServiceWindow(request.windowFrom, request.windowTo) == null
          ? "زمان"
          : "زمان ترجیحی",
      value: request.windowFlexible
        ? `${windowLabel} · انعطاف‌پذیر`
        : windowLabel,
    });
  }
  if (locationValue) {
    metaRows.push({
      icon: <MapPin className="size-3.5" />,
      label: "محل کار",
      value: locationValue,
    });
  }
  if (areaValue) {
    metaRows.push({
      icon: <Ruler className="size-3.5" />,
      label: "مساحت",
      value: areaValue,
    });
  }
  if (budgetValue || pricingHint) {
    metaRows.push({
      icon: <Wallet className="size-3.5" />,
      label: "بودجه / واحد",
      value: [budgetValue, pricingHint].filter(Boolean).join(" · "),
    });
  }

  return (
    <Link
      href={serviceJobDetailPath(request.id)}
      className={cn(
        "relative block overflow-hidden rounded-2xl border bg-white shadow-sm transition",
        "hover:border-emerald-200/80 hover:shadow-md active:scale-[0.99]",
        unread
          ? "border-emerald-300/80"
          : "border-slate-200/80",
      )}
    >
      <div className="space-y-3 p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-bold",
                  statusToneClass(request.status),
                )}
              >
                {SERVICE_REQUEST_STATUS_LABELS[request.status] ??
                  request.status}
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                درخواست خدمت
              </span>
              {unread ? (
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  جدید
                </span>
              ) : null}
            </div>

            <h3 className="mt-2 line-clamp-2 text-[14px] font-bold leading-6 text-slate-900">
              {descriptionSnippet || "درخواست خدمت"}
            </h3>
          </div>

          <span
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800"
            aria-hidden
          >
            <Inbox className="size-4" />
          </span>
        </div>

        {metaRows.length > 0 ? (
          <div className="space-y-1.5 rounded-xl bg-slate-50/90 px-3 py-2.5 ring-1 ring-slate-100">
            {metaRows.map((row) => (
              <div
                key={row.label}
                className="flex items-start justify-between gap-3 text-[12px]"
              >
                <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-slate-500">
                  <span className="text-slate-400">{row.icon}</span>
                  {row.label}
                </span>
                <span className="min-w-0 truncate text-end font-semibold leading-5 text-slate-800">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="min-w-0 text-[11px] text-slate-500">
            {quoteCount > 0 ? (
              <span>
                {quoteCount.toLocaleString("fa-IR")} پیشنهاد ثبت‌شده
              </span>
            ) : needsQuote ? (
              <span className="font-medium text-amber-700">
                منتظر پیشنهاد شما
              </span>
            ) : (
              <span>جزئیات کار</span>
            )}
            {createdLabel ? (
              <span className="text-slate-400"> · {createdLabel}</span>
            ) : null}
          </div>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
              needsQuote
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-700",
            )}
          >
            {ctaLabel}
            <ChevronLeft className="size-3.5 opacity-80" />
          </span>
        </div>
      </div>
    </Link>
  );
};

const statusToneClass = (status: ServiceRequestStatus) => {
  if (status === "OPEN" || status === "QUOTED") {
    return "bg-amber-50 text-amber-800";
  }
  if (status === "ACCEPTED" || status === "IN_PROGRESS") {
    return "bg-sky-50 text-sky-800";
  }
  if (status === "DELAYED") return "bg-orange-50 text-orange-800";
  if (status === "COMPLETED") return "bg-emerald-50 text-emerald-800";
  return "bg-slate-100 text-slate-600";
};

const TabCountLabel = ({
  label,
  count,
  active,
}: {
  label: string;
  count: number;
  active: boolean;
}) => (
  <span className="flex items-center justify-center gap-1 text-[12px] font-semibold">
    <span className="truncate">{label}</span>
    <span
      className={cn(
        "shrink-0 tabular-nums text-[11px] font-bold leading-none",
        count > 0
          ? active
            ? "text-foreground"
            : "text-foreground/70"
          : "text-muted-foreground/45",
      )}
    >
      ({count.toLocaleString("fa-IR")})
    </span>
  </span>
);
