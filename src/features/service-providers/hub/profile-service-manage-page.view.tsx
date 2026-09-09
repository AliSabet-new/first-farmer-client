"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import {
  ChevronLeft,
  ClipboardList,
  ExternalLink,
  Inbox,
  Phone,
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
  serviceJobDetailPath,
  serviceManagePath,
  serviceProviderPublicPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_REQUEST_KIND_LABELS,
  SERVICE_REQUEST_STATUS_LABELS,
  resolveServiceRequestKind,
  type ServiceJobRequest,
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
const ACTIVE_WORK_STATUSES = new Set(["DELAYED", "ACCEPTED", "IN_PROGRESS"]);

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
  id: "inquiries" | "requests" | "calendar";
  label: string;
}> = [
  { id: "inquiries", label: "استعلام‌ها" },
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
      .withDefault("inquiries")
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

  const openRequestsQuery = useServiceJobs("provider", {
    kind: "OPEN_REQUEST",
    category: category ?? undefined,
    enabled: categoryReady,
  });
  const inquiriesQuery = useServiceJobs("provider", {
    kind: "DIRECT_INQUIRY",
    category: category ?? undefined,
    enabled: categoryReady,
  });

  const filterByCategory = (rows: ServiceJobRequest[]) =>
    category ? rows.filter((row) => row.category === category) : rows;

  const openRequests = visibleInbox(filterByCategory(openRequestsQuery.data ?? []));
  const inquiries = visibleInbox(filterByCategory(inquiriesQuery.data ?? []));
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
  const actionableOpen = openRequests.filter((row) =>
    ACTIONABLE_JOB_STATUSES.has(row.status),
  );
  const actionableInquiries = inquiries.filter((row) =>
    ACTIONABLE_JOB_STATUSES.has(row.status),
  );
  const activeOpenWork = openRequests.filter(
    (row) => ACTIVE_WORK_STATUSES.has(row.status) && isMine(row),
  );
  const activeInquiryWork = inquiries.filter(
    (row) => ACTIVE_WORK_STATUSES.has(row.status) && isMine(row),
  );

  const tabCounts = {
    requests: actionableOpen.length,
    inquiries: actionableInquiries.length,
  };
  const isCalendarSection = tab === "calendar" || tab === "location";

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
    if (tab === "location" && !supportsLivePresence) {
      void setTab("calendar");
      return;
    }
    if (
      typeof window !== "undefined" &&
      !new URLSearchParams(window.location.search).has("tab")
    ) {
      void setTab(tab);
    }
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
  const publicSlug = service.slug ?? null;
  const tradeName = service.name?.trim() || config.labelFa;
  const contactPhone = service.contactPhone ?? null;
  const isActive = Boolean(categoryReady);

  const activeList = tab === "inquiries" ? actionableInquiries : actionableOpen;
  const activeWork = tab === "inquiries" ? activeInquiryWork : activeOpenWork;
  const listLoading =
    tab === "inquiries"
      ? inquiriesQuery.isLoading
      : openRequestsQuery.isLoading;
  const listError =
    tab === "inquiries" ? inquiriesQuery.isError : openRequestsQuery.isError;
  const listRefetch =
    tab === "inquiries" ? inquiriesQuery.refetch : openRequestsQuery.refetch;

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#f6f8f6] pb-10 text-foreground"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title="مدیریت خدمت"
        onBack={goBack}
        centerTitle
        borderClassName="border-black/[0.04]"
        className="bg-[#f6f8f6]/95"
        right={
          publicSlug ? (
            <Link
              href={serviceProviderPublicPath(publicSlug)}
              className="flex size-9 items-center justify-center rounded-full bg-black/[0.04] text-foreground transition hover:bg-black/[0.07]"
              aria-label="صفحه عمومی"
            >
              <ExternalLink className="size-4" />
            </Link>
          ) : (
            <span className="size-9 shrink-0" aria-hidden />
          )
        }
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "pb-5")}>
        <section className="px-4 pt-4">
          <div className={cn(CARD, "p-3.5")}>
            <div className="flex items-center gap-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-emerald-100 shadow-[0_8px_20px_rgba(15,40,20,0.1)] ring-[3px] ring-white">
                {logo ? (
                  <Image
                    src={logo}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-base font-bold text-emerald-800">
                    {tradeName.charAt(0) || "خ"}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <h1 className="truncate text-[1.05rem] font-bold tracking-tight">
                    {tradeName}
                  </h1>
                  {service.status && service.status !== "ACTIVE" ? (
                    <BusinessStatusBadge status={service.status} />
                  ) : null}
                </div>
                <p className="mt-1 truncate text-[12px] text-muted-foreground">
                  {config.labelFa}
                  {location ? ` · ${location}` : ""}
                </p>
                {contactPhone ? (
                  <p
                    className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-emerald-800"
                    dir="ltr"
                  >
                    <Phone className="size-3.5 shrink-0" />
                    {contactPhone}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {!serviceActive ? (
          <p className="mx-4 mt-3 rounded-2xl bg-amber-50 px-3.5 py-3 text-[12px] leading-6 text-amber-950 ring-1 ring-amber-200/80">
            این خدمت فعلاً فعال نیست. تا فعال شدن، درخواست جدید دریافت نمی‌کنید.
          </p>
        ) : null}

        <nav className="sticky top-[53px] z-30 px-4 pb-2 pt-3 backdrop-blur-sm">
          <div className="flex gap-1 rounded-2xl bg-black/[0.04] p-1">
            {MAIN_TABS.map((option) => {
              const active =
                option.id === "calendar"
                  ? isCalendarSection
                  : tab === option.id;
              const count =
                option.id === "requests"
                  ? tabCounts.requests
                  : option.id === "inquiries"
                    ? tabCounts.inquiries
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
                      ? "bg-white text-foreground shadow-sm ring-1 ring-black/[0.04]"
                      : "text-muted-foreground hover:text-foreground",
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
                  {(tab === "inquiries"
                    ? inquiriesQuery.error?.message
                    : openRequestsQuery.error?.message) ||
                    "لطفاً دوباره تلاش کنید."}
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
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-24 w-full rounded-2xl" />
              </div>
            ) : activeList.length === 0 && activeWork.length === 0 ? (
              <EmptyState
                icon={
                  tab === "inquiries" ? (
                    <ClipboardList className="size-5" />
                  ) : (
                    <Inbox className="size-5" />
                  )
                }
                title={
                  tab === "inquiries"
                    ? "استعلامی ندارید"
                    : "درخواست عمومی ندارید"
                }
                subtitle={
                  tab === "inquiries"
                    ? "وقتی کشاورز از پروفایل شما استعلام بفرستد، اینجا می‌بینید و پیشنهاد قیمت می‌دهید."
                    : "درخواست‌های عمومی دسته خدمت اینجا می‌آیند تا پیشنهاد بدهید."
                }
              />
            ) : (
              <div className="space-y-3">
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
                {activeList.length > 0 ? (
                  <section className="space-y-2">
                    {activeWork.length > 0 ? (
                      <h3 className="px-0.5 text-[12px] font-bold text-muted-foreground">
                        {tab === "inquiries"
                          ? "استعلام‌های باز"
                          : "درخواست‌های باز"}
                      </h3>
                    ) : null}
                    {activeList.map((request) => (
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
  const kind = resolveServiceRequestKind(request);
  return (
    <Link
      href={serviceJobDetailPath(request.id)}
      className={cn(
        CARD,
        "block p-3.5 transition hover:bg-white active:scale-[0.99]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[13px] font-bold leading-snug">{request.title}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {SERVICE_REQUEST_KIND_LABELS[kind]}
            {request.cityName ? ` · ${request.cityName}` : ""}
          </p>
        </div>
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px]">
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 font-semibold",
            (request.status === "OPEN" || request.status === "QUOTED") &&
              "bg-amber-50 text-amber-800",
            (request.status === "ACCEPTED" ||
              request.status === "IN_PROGRESS") &&
              "bg-sky-50 text-sky-800",
            request.status === "DELAYED" && "bg-orange-50 text-orange-800",
            request.status === "COMPLETED" && "bg-emerald-50 text-emerald-800",
            (request.status === "CANCELLED" || request.status === "EXPIRED") &&
              "bg-slate-100 text-slate-600",
          )}
        >
          {SERVICE_REQUEST_STATUS_LABELS[request.status] ?? request.status}
        </span>
        {(request.quotes?.length ?? request.quoteCount) ? (
          <span className="font-medium text-muted-foreground">
            {(request.quotes?.length ?? request.quoteCount ?? 0).toLocaleString(
              "fa-IR",
            )}{" "}
            پیشنهاد
          </span>
        ) : null}
      </div>
    </Link>
  );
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
