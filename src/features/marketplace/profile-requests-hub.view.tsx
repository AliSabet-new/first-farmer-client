"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Package, Wrench } from "lucide-react";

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

const DOMAIN_TABS: Array<{
  id: ProfileRequestsDomain;
  label: string;
  icon: typeof Package;
}> = [
  {
    id: "supply",
    label: "درخواست تأمین",
    icon: Package,
  },
  {
    id: "service",
    label: "درخواست خدمت",
    icon: Wrench,
  },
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
        filter:
          next === "service"
            ? (searchParams.get("filter") ?? undefined)
            : undefined,
        status:
          next === "supply"
            ? (searchParams.get("status") ?? undefined)
            : undefined,
        category:
          next === "service"
            ? (searchParams.get("category") ?? undefined)
            : undefined,
      }),
      { scroll: false },
    );
  };

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-[#f7f8f6] pb-28"
      dir="rtl"
    >
      <header
        className="fixed inset-x-0 top-0 z-20 mx-auto w-full max-w-md border-b border-slate-200/80 bg-[#f7f8f6]/95 backdrop-blur"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-white hover:text-slate-800"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 truncate text-center text-[15px] font-bold text-slate-900">
            درخواست‌های من
          </h1>
          <div className="size-9 shrink-0" aria-hidden />
        </div>

        <div className="px-3 pb-3">
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/70 p-1">
            {DOMAIN_TABS.map((tab) => {
              const active = domain === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDomain(tab.id)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[12px] font-bold transition sm:text-[13px]",
                    active
                      ? "bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-100"
                      : "text-slate-500 hover:text-slate-700",
                  )}
                >
                  <Icon
                    className={cn(
                      "size-3.5 shrink-0",
                      active ? "text-emerald-600" : "text-slate-400",
                    )}
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="space-y-3 px-4 py-4 pt-[calc(8rem+env(safe-area-inset-top))]">
        {domain === "service" ? (
          <ServiceMineRequestsPanel />
        ) : (
          <ProfileSupplyRequestsPanel />
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
