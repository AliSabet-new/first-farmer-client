"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  ChevronLeft,
  Clock,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Tag,
} from "lucide-react";

import { Image } from "@/components/app-image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatMarketplaceDate } from "@/features/marketplace/marketplace-request.utils";
import {
  parseProfileRequestsScope,
  profileServiceRequestsPath,
  type ProfileRequestsScope,
} from "@/features/marketplace/marketplace-urls.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { greenhouseRequestSummary } from "@/features/service-providers/browse/service-specialty-display";
import {
  usePatchServiceJobStatus,
  useServiceJobs,
} from "@/features/service-providers/api/use-service-jobs.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  serviceCategoryAllowsFarmerRequests,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_PROVIDERS_HUB_PATH,
  serviceJobDetailPath,
  serviceRequestAgainPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_REQUEST_STATUS_LABELS,
  formatServiceDeadlineRemaining,
  formatServiceWindow,
  isTargetedServiceRequest,
  resolveServiceShowEndsAt,
  type ServiceJobRequest,
  type ServiceRequestStatus,
} from "@/features/service-providers/types";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

const SCOPE_OPTIONS: Array<{ id: ProfileRequestsScope; label: string }> = [
  { id: "active", label: "فعال" },
  { id: "history", label: "تاریخچه" },
];

const ACTIVE_STATUSES = new Set<ServiceRequestStatus>([
  "PENDING_ADMIN",
  "OPEN",
  "QUOTED",
  "ACCEPTED",
  "DELAYED",
  "IN_PROGRESS",
]);

const isServiceActive = (item: ServiceJobRequest) =>
  ACTIVE_STATUSES.has(item.status);

const isServiceHistory = (item: ServiceJobRequest) => !isServiceActive(item);

const serviceStatusTone = (
  status: ServiceRequestStatus,
): "success" | "warning" | "danger" | "info" | "neutral" => {
  if (status === "COMPLETED" || status === "ACCEPTED") return "success";
  if (status === "IN_PROGRESS" || status === "QUOTED") return "info";
  if (status === "DELAYED" || status === "OPEN" || status === "PENDING_ADMIN") {
    return "warning";
  }
  if (status === "CANCELLED" || status === "EXPIRED") return "danger";
  return "neutral";
};

/** Service (خدمت) mine list — Active | History only. */
export const ServiceMineRequestsPanel = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFromQuery = isServiceCategoryPhase0(
    searchParams.get("category") ?? "",
  )
    ? (searchParams.get("category") as ServiceCategoryPhase0)
    : null;
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const redirectedRef = useRef(false);
  const scope = parseProfileRequestsScope(searchParams.get("scope"));

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    window.location.replace(
      withReturnQuery("/auth/signin", profileServiceRequestsPath()),
    );
  }, [isAuthenticated, profileLoading]);

  const query = useServiceJobs("requester", {
    enabled: isAuthenticated,
  });
  const rawItems = query.data?.items ?? [];

  const items = useMemo(() => {
    let next = rawItems;
    if (categoryFromQuery) {
      next = next.filter((row) => row.category === categoryFromQuery);
    }
    return next;
  }, [rawItems, categoryFromQuery]);

  const filteredItems = useMemo(
    () =>
      items.filter((item) =>
        scope === "history" ? isServiceHistory(item) : isServiceActive(item),
      ),
    [items, scope],
  );

  const counts = useMemo(() => {
    let active = 0;
    let history = 0;
    for (const item of items) {
      if (isServiceActive(item)) active += 1;
      else history += 1;
    }
    return { active, history };
  }, [items]);

  const setScope = (next: ProfileRequestsScope) => {
    router.replace(
      profileServiceRequestsPath({
        scope: next,
        category: categoryFromQuery ?? undefined,
      }),
      { scroll: false },
    );
  };

  const isLoading = profileLoading || !isAuthenticated || query.isLoading;
  const hasAny = items.length > 0;
  const isFilterEmpty =
    !isLoading && !query.isError && hasAny && filteredItems.length === 0;
  const isTrulyEmpty = !isLoading && !query.isError && !hasAny;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/70 p-1">
        {SCOPE_OPTIONS.map((option) => {
          const active = scope === option.id;
          const count = counts[option.id];
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setScope(option.id)}
              className={cn(
                "rounded-xl px-2 py-2.5 text-[13px] font-bold transition",
                active
                  ? "bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-100"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              {option.label}
              <span className="ms-1 tabular-nums opacity-80">
                ({count.toLocaleString("fa-IR")})
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-36 w-full rounded-3xl" />
          <Skeleton className="h-36 w-full rounded-3xl" />
          <Skeleton className="h-36 w-full rounded-3xl" />
        </div>
      ) : null}

      {!isLoading && query.isError ? (
        <section className="rounded-3xl border border-dashed border-rose-200 bg-rose-50/60 px-6 py-10 text-center">
          <h2 className="text-[15px] font-bold text-rose-800">
            دریافت درخواست‌ها ناموفق بود
          </h2>
          <p className="mt-2 text-[12px] text-rose-700/80">
            {query.error?.message || "لطفاً دوباره تلاش کنید."}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4 rounded-2xl"
            onClick={() => void query.refetch()}
          >
            تلاش دوباره
          </Button>
        </section>
      ) : null}

      {!isLoading && isTrulyEmpty ? (
        <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-sm">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Tag className="size-7" />
          </span>
          <h2 className="mt-4 text-[15px] font-bold text-foreground">
            درخواست خدمتی ندارید
          </h2>
          <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
            نیاز خدماتی خود را ثبت کنید تا خدمات‌دهندگان پیشنهاد بفرستند.
          </p>
          <Button asChild className="mt-5 rounded-2xl px-6">
            <Link href={SERVICE_PROVIDERS_HUB_PATH}>مشاهده خدمات‌دهندگان</Link>
          </Button>
        </section>
      ) : null}

      {!isLoading && isFilterEmpty ? (
        <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-10 text-center shadow-sm">
          <h2 className="text-[15px] font-bold text-foreground">
            {scope === "active"
              ? "درخواست فعالی ندارید"
              : "تاریخچه‌ای ثبت نشده"}
          </h2>
          <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
            {scope === "active"
              ? "درخواست‌های تکمیل‌شده، لغو‌شده یا منقضی در تاریخچه هستند."
              : "هنوز درخواست پایان‌یافته‌ای ندارید."}
          </p>
          {scope === "active" && counts.history > 0 ? (
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-2xl"
              onClick={() => setScope("history")}
            >
              مشاهده تاریخچه
            </Button>
          ) : null}
          {scope === "history" && counts.active > 0 ? (
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-2xl"
              onClick={() => setScope("active")}
            >
              مشاهده فعال‌ها
            </Button>
          ) : null}
        </section>
      ) : null}

      {!isLoading && filteredItems.length > 0 ? (
        <div className="space-y-2.5">
          {filteredItems.map((request) => (
            <ServiceMineRequestCard
              key={request.id}
              request={request}
              href={serviceJobDetailPath(request.id)}
              againHref={
                scope === "history" &&
                serviceCategoryAllowsFarmerRequests(request.category)
                  ? serviceRequestAgainPath(request)
                  : null
              }
              showCancel={scope === "active"}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

const ServiceMineRequestCard = ({
  request,
  href,
  againHref,
  showCancel = false,
}: {
  request: ServiceJobRequest;
  href: string;
  againHref?: string | null;
  showCancel?: boolean;
}) => {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelReasonDraft, setCancelReasonDraft] = useState("");
  const patchStatus = usePatchServiceJobStatus();

  const canCancel =
    showCancel &&
    (typeof request.canCancel === "boolean"
      ? request.canCancel
      : ["PENDING_ADMIN", "OPEN", "QUOTED", "ACCEPTED", "DELAYED"].includes(
          request.status,
        ));
  const cancelReasonRequired =
    typeof request.cancelReasonRequired === "boolean"
      ? request.cancelReasonRequired
      : ["ACCEPTED", "DELAYED"].includes(request.status);
  const cancelReasonTrimmed = cancelReasonDraft.trim();
  const cancelReasonReady =
    !cancelReasonRequired || cancelReasonTrimmed.length >= 10;

  const categoryLabel = isServiceCategoryPhase0(request.category)
    ? SERVICE_CATEGORY_CONFIG[request.category].shortLabelFa
    : request.category;
  const categoryIcon = isServiceCategoryPhase0(request.category)
    ? SERVICE_CATEGORY_CONFIG[request.category].iconSrc
    : null;
  const statusLabel =
    SERVICE_REQUEST_STATUS_LABELS[request.status] ?? request.status;
  const statusTone = serviceStatusTone(request.status);
  const description = request.description?.trim() || null;
  const greenhouseLine = greenhouseRequestSummary(request.category, request.specialtyJson);
  const displayTitle = `درخواست خدمت ${categoryLabel}`;
  const subtitle = [greenhouseLine, description].filter(Boolean).join(" — ") || null;
  const imageUrl = resolveStorageUrl(
    request.media?.[0]?.url ?? request.media?.[0]?.path ?? null,
  );
  const locationLabel =
    request.locationLabel?.trim() ||
    request.jobAddress?.trim() ||
    [request.cityName, request.provinceName].filter(Boolean).join("، ") ||
    null;
  const windowLabel = formatServiceWindow(request.windowFrom, request.windowTo);
  const createdLabel = formatMarketplaceDate(request.createdAt);
  const showEndsAt = resolveServiceShowEndsAt(request);
  const deadlineHint =
    ["OPEN", "QUOTED"].includes(request.status) && showEndsAt
      ? formatServiceDeadlineRemaining(showEndsAt)
      : request.status === "EXPIRED"
        ? "منقضی"
        : null;
  const quotesLabel =
    (request.quoteCount ?? 0) > 0
      ? `${(request.quoteCount ?? 0).toLocaleString("fa-IR")} پیشنهاد`
      : null;
  const isDirect = isTargetedServiceRequest(request);
  const areaLabel =
    request.areaHectare != null && Number(request.areaHectare) > 0
      ? `${Number(request.areaHectare).toLocaleString("fa-IR")} هکتار`
      : null;

  const body = (
    <>
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="inline-flex min-w-0 items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
          <Calendar className="size-3.5 shrink-0 text-slate-400" aria-hidden />
          <span className="truncate">{createdLabel ?? "—"}</span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {isDirect ? (
            <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[9px] font-bold text-violet-700">
              مستقیم
            </span>
          ) : null}
          {quotesLabel ? (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
              {quotesLabel}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700">
            مشاهده جزئیات
            <ChevronLeft className="size-3.5" aria-hidden />
          </span>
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
        ) : categoryIcon ? (
          <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element -- category icon from /public */}
            <img
              src={categoryIcon}
              alt=""
              className="size-9 object-contain"
              draggable={false}
            />
          </div>
        ) : (
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 text-slate-400 shadow-sm">
            <ImageIcon className="size-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="mb-0.5 line-clamp-2 text-base font-extrabold leading-snug text-slate-900">
            {displayTitle}
          </h3>
          {subtitle ? (
            <p className="line-clamp-2 text-xs font-medium leading-relaxed text-slate-500">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          "mb-3 flex items-center justify-between gap-2 rounded-2xl border p-3",
          statusTone === "info"
            ? "border-sky-100 bg-sky-50/70"
            : statusTone === "success"
              ? "border-emerald-100 bg-emerald-50/70"
              : "border-emerald-100 bg-emerald-50/60",
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              "shrink-0 text-xs font-semibold",
              statusTone === "info" ? "text-sky-700" : "text-emerald-700",
            )}
          >
            {areaLabel ? "مساحت:" : "نوع خدمت:"}
          </span>
          <span
            className={cn(
              "truncate text-sm font-extrabold",
              statusTone === "info" ? "text-sky-800" : "text-emerald-700",
            )}
          >
            {areaLabel ?? categoryLabel}
          </span>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold",
            statusTone === "success" &&
              "border-emerald-500/30 bg-emerald-50 text-emerald-700",
            statusTone === "warning" &&
              "border-amber-500/30 bg-amber-50 text-amber-600",
            statusTone === "danger" && "border-rose-200 bg-rose-50 text-rose-700",
            statusTone === "info" && "border-sky-200 bg-sky-50 text-sky-700",
            statusTone === "neutral" &&
              "border-slate-200 bg-slate-50 text-slate-600",
          )}
        >
          {statusLabel}
        </span>
      </div>

      {locationLabel ? (
        <div className="mb-3 flex items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-600">
          <MapPin className="size-3.5 shrink-0 text-emerald-600" aria-hidden />
          <span className="min-w-0 truncate">
            <span className="font-medium text-slate-500">محل کار: </span>
            <span className="font-bold text-slate-800">{locationLabel}</span>
          </span>
        </div>
      ) : null}

      {(windowLabel || deadlineHint) && (
        <div className="flex flex-col gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 text-xs">
          {windowLabel ? (
            <div className="flex items-center justify-between gap-2 text-slate-600">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Clock className="size-3.5 text-amber-500" aria-hidden />
                <span className="font-medium">بازه زمانی:</span>
              </div>
              <span className="text-left font-bold text-slate-800">
                {windowLabel}
              </span>
            </div>
          ) : null}
          {deadlineHint ? (
            <div className="flex items-center justify-between gap-2 text-slate-600">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Clock className="size-3.5 text-sky-500" aria-hidden />
                <span className="font-medium">مهلت نمایش:</span>
              </div>
              <span
                className={cn(
                  "text-left font-bold",
                  request.status === "EXPIRED" ? "text-rose-700" : "text-sky-800",
                )}
              >
                {deadlineHint}
              </span>
            </div>
          ) : null}
        </div>
      )}
    </>
  );

  const cancelBlock = canCancel ? (
    confirmCancel ? (
      <div className="mt-3 space-y-3 rounded-xl border border-rose-100 bg-rose-50/60 p-3">
        <p className="text-[12px] leading-5 text-rose-900/90">
          {request.status === "ACCEPTED" || request.status === "DELAYED"
            ? "تا قبل از شروع کار می‌توانید لغو کنید. با لغو، توافق آزاد می‌شود و طرف مقابل مطلع می‌شود."
            : "مطمئن هستید؟ بعد از لغو، پیشنهاد جدید پذیرفته نمی‌شود."}
        </p>
        {cancelReasonRequired ? (
          <div className="space-y-1.5">
            <label
              htmlFor={`service-cancel-reason-${request.id}`}
              className="block text-[11px] font-semibold text-rose-950"
            >
              دلیل لغو (الزامی)
            </label>
            <Textarea
              id={`service-cancel-reason-${request.id}`}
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
              htmlFor={`service-cancel-reason-optional-${request.id}`}
              className="block text-[11px] font-medium text-slate-600"
            >
              توضیح (اختیاری)
            </label>
            <Textarea
              id={`service-cancel-reason-optional-${request.id}`}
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
            type="button"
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
            type="button"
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
    ) : (
      <button
        type="button"
        className="mt-3 w-full py-2 text-[13px] font-medium text-rose-600"
        onClick={() => {
          setCancelReasonDraft("");
          setConfirmCancel(true);
        }}
      >
        لغو درخواست خدمت
      </button>
    )
  ) : null;

  if (againHref || canCancel) {
    return (
      <article className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
        <Link href={href} className="block active:scale-[0.99]">
          {body}
        </Link>
        {againHref ? (
          <Button
            asChild
            variant="outline"
            className="mt-3 h-auto w-full rounded-xl border-emerald-200 bg-emerald-50/70 py-3 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
          >
            <Link href={againHref}>درخواست مجدد</Link>
          </Button>
        ) : null}
        {cancelBlock}
      </article>
    );
  }

  return (
    <Link
      href={href}
      className="relative block overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md active:scale-[0.99]"
    >
      {body}
    </Link>
  );
};
