"use client";

import { Image } from "@/components/app-image";
import { BarChart3, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AnalyticsSelectionDrawer } from "@/features/analytics/components/analytics-selection-drawer.view";
import {
  ANALYTICS_BACK_HREF,
  ANALYTICS_INTRO_BANNER,
} from "@/features/analytics/analytics-intro.constants";
import { useAnalyticsDrawer } from "@/features/analytics/store/use-analytics-drawer";
import { useNavigateBack } from "@/hooks/use-navigate-back";

export const AnalyticsPageView = () => {
  const goBack = useNavigateBack(ANALYTICS_BACK_HREF);
  const { open } = useAnalyticsDrawer();

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md overflow-hidden bg-background"
      dir="rtl"
    >
      <div className="relative min-h-dvh w-full">
        <Image
          src={ANALYTICS_INTRO_BANNER}
          alt="آمار و گزارشات اول‌کشاورز"
          fill
          priority
          aboveFold
          sizes="(max-width: 28rem) 100vw, 28rem"
          className="object-cover object-center"
        />

        <button
          type="button"
          onClick={goBack}
          className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-30 flex size-9 items-center justify-center rounded-full text-white/90 transition hover:text-white active:scale-95"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </button>

        <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6">
          <Button
            type="button"
            size="lg"
            onClick={open}
            className="h-auto w-full rounded-2xl border border-white/15 bg-primary py-4 text-[15px] font-bold text-primary-foreground shadow-[0_12px_40px_-8px_rgba(0,140,69,0.65)] transition hover:bg-primary/95 active:scale-[0.98]"
          >
            <span className="flex items-center justify-center gap-2">
              <BarChart3 className="size-5 shrink-0" />
              <span>مشاهده آمار و تحلیل </span>
              <ChevronLeft className="size-5 shrink-0 opacity-90" />
            </span>
          </Button>
        </div>
      </div>

      <AnalyticsSelectionDrawer />
    </div>
  );
};
