"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { ProfileSupplyRequestsPanel } from "@/features/marketplace/profile-supply-requests-panel.view";
import {
  parseProfileRequestsDomain,
  profileRequestsPath,
  type ProfileRequestsDomain,
} from "@/features/marketplace/marketplace-urls.utils";
import { ServiceMineRequestsPanel } from "@/features/service-providers/jobs/service-mine-requests-panel.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

const DOMAIN_TABS: Array<{ id: ProfileRequestsDomain; label: string }> = [
  { id: "supply", label: "تأمین" },
  { id: "service", label: "خدمت" },
];

/** Farmer hub: درخواست‌های من with تأمین | خدمت tabs. */
export const ProfileRequestsHubView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const goBack = useNavigateBack("/profile");
  const domain = parseProfileRequestsDomain(searchParams.get("domain"));

  const setDomain = (next: ProfileRequestsDomain) => {
    router.replace(
      profileRequestsPath({
        domain: next,
        // Drop cross-domain filters when switching.
        filter: next === "service" ? searchParams.get("filter") ?? undefined : undefined,
        status: next === "supply" ? searchParams.get("status") ?? undefined : undefined,
        category:
          next === "service" ? searchParams.get("category") ?? undefined : undefined,
      }),
      { scroll: false },
    );
  };

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
      dir="rtl"
    >
      <header
        className="fixed inset-x-0 top-0 z-20 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 truncate text-center text-[15px] font-bold">
            درخواست‌های من
          </h1>
          <div className="size-9 shrink-0" aria-hidden />
        </div>

        <div className="grid grid-cols-2 gap-1 px-3 pb-2.5">
          {DOMAIN_TABS.map((tab) => {
            const active = domain === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDomain(tab.id)}
                className={cn(
                  "rounded-xl px-3 py-2 text-[13px] font-bold transition",
                  active
                    ? "bg-foreground text-background shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="space-y-3 px-4 py-4 pt-[calc(7.25rem+env(safe-area-inset-top))]">
        {domain === "supply" ? (
          <ProfileSupplyRequestsPanel />
        ) : (
          <ServiceMineRequestsPanel />
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
