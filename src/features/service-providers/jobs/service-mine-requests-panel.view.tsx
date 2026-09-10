"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";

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
  SERVICE_REQUEST_STATUS_LABELS,
  type ServiceJobRequest,
  type ServiceRequestStatus,
} from "@/features/service-providers/types";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { profileRequestsPath } from "@/features/marketplace/marketplace-urls.utils";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

type SubFilter = "all" | "ACCEPTED";

const ACCEPTED_STATUSES = new Set<ServiceRequestStatus>([
  "ACCEPTED",
  "DELAYED",
  "IN_PROGRESS",
  "COMPLETED",
]);

const SUB_FILTERS: Array<{ id: SubFilter; label: string }> = [
  { id: "all", label: "همه" },
  { id: "ACCEPTED", label: "پذیرفته‌شده" },
];

const resolveSubFilter = (value: string | null | undefined): SubFilter => {
  if (
    value === "ACCEPTED" ||
    value === "accepted" ||
    value === "OPEN_REQUEST" ||
    value === "DIRECT_INQUIRY" ||
    value === "inquiry" ||
    value === "direct" ||
    value === "open"
  ) {
    // Legacy kind filters collapse to all / accepted only
    if (value === "ACCEPTED" || value === "accepted") return "ACCEPTED";
    return "all";
  }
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

  const query = useServiceJobs("requester", {
    enabled: isAuthenticated,
  });
  const rawItems = query.data ?? [];
  const items = useMemo(() => {
    let next = rawItems;
    if (categoryFromQuery) {
      next = next.filter((row) => row.category === categoryFromQuery);
    }
    if (subFilter === "ACCEPTED") {
      next = next.filter((row) => ACCEPTED_STATUSES.has(row.status));
    }
    return next;
  }, [rawItems, categoryFromQuery, subFilter]);

  if (profileLoading || !isAuthenticated || query.isLoading) {
    return <ProfileListingsSkeleton />;
  }

  if (query.isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-8 text-center">
        <p className="text-sm font-bold text-rose-800">
          دریافت درخواست‌ها ناموفق بود
        </p>
        <button
          type="button"
          className="mt-3 text-[13px] font-semibold text-rose-700 underline"
          onClick={() => void query.refetch()}
        >
          تلاش دوباره
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {SUB_FILTERS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setSubFilter(option.id)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition",
              subFilter === option.id
                ? "bg-emerald-700 text-white"
                : "bg-muted text-muted-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <ProfileListingsEmpty
          title="هنوز درخواست خدمتی ندارید"
          description="از فهرست هر دسته «درخواست خدمت» را بزنید، یا از پروفایل یک خدمات‌دهنده درخواست بفرستید."
          actionHref={SERVICE_PROVIDERS_HUB_PATH}
          actionLabel="مشاهده خدمات‌دهندگان"
        />
      ) : (
        <div className="space-y-2">
          {items.map((row) => (
            <MineRequestCard
              key={row.id}
              request={row}
              onOpen={() => router.push(serviceJobDetailPath(row.id))}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const MineRequestCard = ({
  request,
  onOpen,
}: {
  request: ServiceJobRequest;
  onOpen: () => void;
}) => {
  const categoryLabel = isServiceCategoryPhase0(request.category)
    ? SERVICE_CATEGORY_CONFIG[request.category].shortLabelFa
    : request.category;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-start gap-3 rounded-2xl border border-border/70 bg-card p-3.5 text-right transition hover:bg-muted/40"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
            {categoryLabel}
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
            {SERVICE_REQUEST_STATUS_LABELS[request.status] ?? request.status}
          </span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-[13px] font-bold leading-6">
          {request.title}
        </p>
      </div>
      <ChevronLeft className="mt-1 size-4 shrink-0 text-muted-foreground" />
    </button>
  );
};
