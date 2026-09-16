"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { ProfileSupplyRequestsPanel } from "@/features/marketplace/profile-supply-requests-panel.view";
import {
  parseProfileRequestsDomain,
} from "@/features/marketplace/marketplace-urls.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { Z_INDEX } from "@/constants";

/** Farmer supply requests — Active | History. */
export const ProfileRequestsHubView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const goBack = useNavigateBack("/profile");

  useEffect(() => {
    // Legacy `?domain=service` → dedicated service page.
    if (parseProfileRequestsDomain(searchParams.get("domain")) === "service") {
      const params = new URLSearchParams();
      const scope = searchParams.get("scope");
      const filter = searchParams.get("filter") ?? searchParams.get("status");
      const category = searchParams.get("category");
      if (
        scope === "history" ||
        filter === "COMPLETED" ||
        filter === "CANCELLED" ||
        filter === "EXPIRED" ||
        filter === "CLOSED" ||
        filter === "history"
      ) {
        params.set("scope", "history");
      }
      if (category) params.set("category", category);
      const qs = params.toString();
      router.replace(qs ? `/profile/requests/service?${qs}` : "/profile/requests/service");
    }
  }, [router, searchParams]);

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
            درخواست‌های تأمین
          </h1>
          <div className="size-9 shrink-0" aria-hidden />
        </div>
      </header>

      <main className="space-y-3 px-4 py-4 pt-[calc(4.75rem+env(safe-area-inset-top))]">
        <ProfileSupplyRequestsPanel />
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
