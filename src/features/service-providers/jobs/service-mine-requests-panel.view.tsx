"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Loader2 } from "lucide-react";

import {
  ProfileListingsEmpty,
  ProfileListingsSkeleton,
} from "@/features/profile/listings/components/profile-listings-shell.view";
import { useServiceJobs } from "@/features/service-providers/api/use-service-jobs.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_PROVIDERS_HUB_PATH,
  serviceJobDetailPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_REQUEST_KIND_LABELS,
  SERVICE_REQUEST_STATUS_LABELS,
  resolveServiceRequestKind,
  type ServiceJobRequest,
  type ServiceRequestKind,
  type ServiceRequestStatus,
} from "@/features/service-providers/types";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { profileRequestsPath } from "@/features/marketplace/marketplace-urls.utils";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

type SubFilter = "all" | "OPEN_REQUEST" | "DIRECT_INQUIRY" | "ACCEPTED";

const ACCEPTED_STATUSES = new Set<ServiceRequestStatus>([
  "ACCEPTED",
  "DELAYED",
  "IN_PROGRESS",
  "COMPLETED",
]);

const SUB_FILTERS: Array<{ id: SubFilter; label: string }> = [
  { id: "all", label: "همه" },
  { id: "OPEN_REQUEST", label: "درخواست عمومی" },
  { id: "DIRECT_INQUIRY", label: "استعلام" },
  { id: "ACCEPTED", label: "پذیرفته‌شده" },
];

const resolveSubFilter = (value: string | null | undefined): SubFilter => {
  if (value === "DIRECT_INQUIRY" || value === "inquiry" || value === "direct") {
    return "DIRECT_INQUIRY";
  }
  if (value === "ACCEPTED" || value === "accepted") return "ACCEPTED";
  if (value === "OPEN_REQUEST" || value === "open") return "OPEN_REQUEST";
  return "all";
};

/** Service (خدمت) mine list for the unified requests hub. */
export const ServiceMineRequestsPanel = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFromQuery = isServiceCategoryPhase0(
    searchParams.get("category") ?? "",
  )
    ? searchParams.get("category")
    : null;
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const redirectedRef = useRef(false);
  const [subFilter, setSubFilter] = useState<SubFilter>(() =>
    resolveSubFilter(searchParams.get("filter")),
  );

  useEffect(() => {
    setSubFilter(resolveSubFilter(searchParams.get("filter")));
  }, [searchParams]);

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    window.location.replace(
      withReturnQuery("/auth/signin", profileRequestsPath({ domain: "service" })),
    );
  }, [isAuthenticated, profileLoading]);

  const kindFilter: ServiceRequestKind | undefined =
    subFilter === "all" || subFilter === "ACCEPTED" ? undefined : subFilter;

  const query = useServiceJobs("requester", {
    kind: kindFilter,
    enabled: isAuthenticated,
  });
  const rawItems = query.data ?? [];
  const items = useMemo(() => {
    let next = rawItems;
    if (categoryFromQuery) {
      next = next.filter((row) => row.category === categoryFromQuery);
    }
    if (subFilter !== "ACCEPTED") return next;
    return next.filter((row) => ACCEPTED_STATUSES.has(row.status));
  }, [rawItems, subFilter, categoryFromQuery]);

  const isLoading = profileLoading || query.isLoading;
  const isError = query.isError;

  const switchSubFilter = (next: SubFilter) => {
    setSubFilter(next);
    router.replace(
      profileRequestsPath({
        domain: "service",
        filter: next === "all" ? undefined : next,
        category: categoryFromQuery ?? undefined,
      }),
      { scroll: false },
    );
  };

  if (profileLoading || !isAuthenticated) {
    return <ProfileListingsSkeleton />;
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-1 overflow-x-auto scrollbar-none">
        {SUB_FILTERS.map((chip) => {
          const active = subFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => switchSubFilter(chip.id)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                active
                  ? "bg-foreground text-background"
                  : "bg-muted/70 text-muted-foreground hover:bg-muted",
              )}
            >
              {chip.label}
            </button>
          );
        })}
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

      {!isLoading && !isError && items.length === 0 ? (
        <ProfileListingsEmpty
          title="موردی در این فیلتر نیست"
          description="از فهرست هر دسته «درخواست خدمت» را بزنید، یا از جزئیات یک خدمات‌دهنده استعلام بفرستید."
          actionHref={SERVICE_PROVIDERS_HUB_PATH}
          actionLabel="خدمات‌دهندگان"
        />
      ) : null}

      {!isLoading && !isError && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((request) => (
            <JobCard key={request.id} request={request} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

const JobCard = ({ request }: { request: ServiceJobRequest }) => {
  const categoryLabel = isServiceCategoryPhase0(request.category)
    ? SERVICE_CATEGORY_CONFIG[request.category].shortLabelFa
    : request.category;
  const kind = resolveServiceRequestKind(request);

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
            {SERVICE_REQUEST_KIND_LABELS[kind]}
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
