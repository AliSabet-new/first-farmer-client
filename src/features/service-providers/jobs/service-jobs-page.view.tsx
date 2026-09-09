"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { ProfileListingsSkeleton } from "@/features/profile/listings/components/profile-listings-shell.view";
import { profileRequestsPath } from "@/features/marketplace/marketplace-urls.utils";
import {
  PROFILE_SERVICE_PATH,
  serviceManagePath,
} from "@/features/service-providers/service-providers.routes";
import { isServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";

type ServiceJobsPageViewProps = {
  /** @deprecated Incoming → manage; mine → unified hub */
  defaultTab?: "mine" | "incoming";
};

const isIncomingTab = (value: string | null | undefined) =>
  value === "incoming" || value === "provider";

/**
 * Legacy `/services/jobs` entry — redirects to the unified hub (mine)
 * or service manage dashboard (incoming).
 */
export const ServiceJobsPageView = ({
  defaultTab = "mine",
}: ServiceJobsPageViewProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get("tab") ?? defaultTab;
    const categoryRaw = searchParams.get("category");
    const category = isServiceCategoryPhase0(categoryRaw ?? "")
      ? categoryRaw
      : null;
    const filter = searchParams.get("filter") ?? undefined;

    if (isIncomingTab(tab)) {
      router.replace(
        category && isServiceCategoryPhase0(category)
          ? serviceManagePath(category, "inquiries")
          : PROFILE_SERVICE_PATH,
      );
      return;
    }

    router.replace(
      profileRequestsPath({
        domain: "service",
        filter,
        category: category ?? undefined,
      }),
    );
  }, [searchParams, defaultTab, router]);

  return (
    <div className="mx-auto max-w-md px-4 py-10" dir="rtl">
      <ProfileListingsSkeleton />
    </div>
  );
};
