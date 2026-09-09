"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Skeleton } from "@/components/ui/skeleton";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  PROFILE_SERVICE_PATH,
  serviceManagePath,
} from "@/features/service-providers/service-providers.routes";
import { isServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";

/** Legacy `/me/service/calendar` → owner dashboard calendar tab. */
export const ServiceCalendarManagePageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: hub, isLoading } = useMyBusinessHub();

  useEffect(() => {
    if (isLoading) return;
    const fromQuery = searchParams.get("category");
    const queryCategory = isServiceCategoryPhase0(fromQuery ?? "")
      ? fromQuery
      : null;
    const active = (hub?.service?.categories ?? []).filter(isServiceCategoryPhase0);
    const category = queryCategory ?? (active.length === 1 ? active[0] : null);
    if (category) {
      router.replace(serviceManagePath(category, "calendar"));
      return;
    }
    router.replace(PROFILE_SERVICE_PATH);
  }, [hub?.service?.categories, isLoading, router, searchParams]);

  return (
    <div className="mx-auto max-w-md space-y-3 px-4 py-10" dir="rtl">
      <Skeleton className="h-10 w-full rounded-xl" />
      <Skeleton className="h-72 w-full rounded-3xl" />
    </div>
  );
};
