"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Loader2 } from "lucide-react";

import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  ProfileListingsEmpty,
  ProfileListingsShell,
  ProfileListingsSkeleton,
} from "@/features/profile/listings/components/profile-listings-shell.view";
import { useServiceJobs } from "@/features/service-providers/api/use-service-jobs.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_PROVIDERS_APPLY_INTRO_PATH,
  SERVICE_PROVIDERS_HUB_PATH,
  serviceJobDetailPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_REQUEST_STATUS_LABELS,
  SERVICE_REQUEST_VISIBILITY_LABELS,
  type ServiceJobRequest,
} from "@/features/service-providers/types";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

type Tab = "mine" | "incoming";

type ServiceJobsPageViewProps = {
  defaultTab?: Tab;
};

const resolveTab = (value: string | null | undefined, fallback: Tab): Tab => {
  if (value === "incoming" || value === "provider") return "incoming";
  if (value === "mine" || value === "requester") return "mine";
  return fallback;
};

export const ServiceJobsPageView = ({
  defaultTab = "mine",
}: ServiceJobsPageViewProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const redirectedRef = useRef(false);
  const [tab, setTab] = useState<Tab>(() =>
    resolveTab(searchParams.get("tab"), defaultTab),
  );

  useEffect(() => {
    setTab(resolveTab(searchParams.get("tab"), defaultTab));
  }, [searchParams, defaultTab]);

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    const path =
      tab === "incoming"
        ? "/services/jobs?tab=incoming"
        : "/services/jobs?tab=mine";
    window.location.replace(withReturnQuery("/auth/signin", path));
  }, [isAuthenticated, profileLoading, tab]);

  const role = tab === "mine" ? "requester" : "provider";
  const query = useServiceJobs(role, isAuthenticated);
  const { data: hub } = useMyBusinessHub(isAuthenticated && tab === "incoming");
  const items = query.data ?? [];
  const isLoading = profileLoading || query.isLoading;
  const isError = query.isError;
  const serviceActive = hub?.service?.status === "ACTIVE";

  const switchTab = (next: Tab) => {
    setTab(next);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.replace(`/services/jobs?${params.toString()}`, { scroll: false });
  };

  if (profileLoading || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-10" dir="rtl">
        <ProfileListingsSkeleton />
      </div>
    );
  }

  return (
    <ProfileListingsShell
      title="درخواست‌های خدمت"
      subtitle="درخواست‌های ارسالی و ورودی — پیشنهاد قیمت"
      newHref={SERVICE_PROVIDERS_HUB_PATH}
      newLabel="مشاهده خدمات"
      backHref="/profile"
    >
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => switchTab("mine")}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition",
              tab === "mine"
                ? "bg-background shadow-sm"
                : "text-muted-foreground",
            )}
          >
            درخواست‌های من
          </button>
          <button
            type="button"
            onClick={() => switchTab("incoming")}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition",
              tab === "incoming"
                ? "bg-background shadow-sm"
                : "text-muted-foreground",
            )}
          >
            درخواست‌های ورودی
          </button>
        </div>

        {isLoading ? <ProfileListingsSkeleton /> : null}

        {!isLoading && isError ? (
          <div className="rounded-2xl border border-dashed border-rose-200 bg-rose-50/60 px-4 py-8 text-center">
            <p className="text-[13px] font-semibold text-rose-800">
              دریافت درخواست‌ها ناموفق بود
            </p>
            <p className="mt-1 text-[12px] text-rose-700/80">
              {query.error?.message || "لطفاً دوباره تلاش کنید."}
            </p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-[12px] font-semibold text-white"
              onClick={() => void query.refetch()}
            >
              {query.isFetching ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : null}
              تلاش دوباره
            </button>
          </div>
        ) : null}

        {!isLoading &&
        !isError &&
        tab === "incoming" &&
        !serviceActive &&
        items.length === 0 ? (
          <ProfileListingsEmpty
            title="پروفایل خدمات‌دهنده فعال نیست"
            description="برای دیدن درخواست‌های ورودی باید به‌عنوان خدمات‌دهنده فعال باشید."
            actionHref={SERVICE_PROVIDERS_APPLY_INTRO_PATH}
            actionLabel="ثبت‌نام خدمات‌دهنده"
          />
        ) : null}

        {!isLoading &&
        !isError &&
        items.length === 0 &&
        !(tab === "incoming" && !serviceActive) ? (
          <div className="space-y-3">
            <ProfileListingsEmpty
              title={
                tab === "mine"
                  ? "درخواست خدمتی ثبت نکرده‌اید"
                  : "درخواست ورودی ندارید"
              }
              description={
                tab === "mine"
                  ? "از فهرست هر دسته «درخواست خدمت» را بزنید، یا از جزئیات یک خدمت درخواست مستقیم بفرستید."
                  : "وقتی کسی برای خدمات شما درخواست عمومی یا مستقیم بفرستد اینجا دیده می‌شود."
              }
              actionHref={
                tab === "mine" ? SERVICE_PROVIDERS_HUB_PATH : "/profile/business"
              }
              actionLabel={tab === "mine" ? "خدمات‌دهندگان" : "کسب‌وکار من"}
            />
            {tab === "mine" ? (
            <Link
              href={SERVICE_PROVIDERS_HUB_PATH}
              className="block w-full rounded-2xl border border-dashed border-primary/30 bg-primary/5 px-4 py-3 text-center text-[13px] font-semibold text-primary"
            >
              انتخاب دسته و ثبت درخواست
            </Link>
          ) : null}
        </div>
      ) : null}

      {!isLoading && !isError && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((request) => (
            <JobCard key={request.id} request={request} />
          ))}
        </div>
      ) : null}
    </ProfileListingsShell>
  );
};

const JobCard = ({ request }: { request: ServiceJobRequest }) => {
  const categoryLabel = isServiceCategoryPhase0(request.category)
    ? SERVICE_CATEGORY_CONFIG[request.category].shortLabelFa
    : request.category;

  return (
    <Link
      href={serviceJobDetailPath(request.id)}
      className={cn(
        "block rounded-2xl border border-border/70 bg-card p-4 shadow-sm transition",
        "hover:border-primary/30 active:scale-[0.99]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold leading-snug">{request.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {categoryLabel}
            {" · "}
            {SERVICE_REQUEST_VISIBILITY_LABELS[request.visibility]}
            {request.cityName ? ` · ${request.cityName}` : ""}
          </p>
        </div>
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/50" />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 font-semibold",
            (request.status === "OPEN" || request.status === "QUOTED") &&
              "bg-amber-50 text-amber-800",
            (request.status === "ACCEPTED" ||
              request.status === "IN_PROGRESS") &&
              "bg-sky-50 text-sky-800",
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
