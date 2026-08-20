"use client";

import { useEffect, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import { ChevronLeft, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
import {
  SUPPLIER_APPLY_INTRO_BANNER,
  SUPPLIER_APPLY_INTRO_PATH,
} from "@/features/suppliers/apply/supplier-apply-intro.constants";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";

export const SupplierApplyIntroPageView = () => {
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const redirectedRef = useRef(false);
  const [applyOpen, setApplyOpen] = useState(false);

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    window.location.replace(
      `/auth/signin?backlink=${encodeURIComponent(SUPPLIER_APPLY_INTRO_PATH)}`,
    );
  }, [isAuthenticated, profileLoading]);

  if (profileLoading || !isAuthenticated) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-[#0d2818]" dir="rtl">
        <Skeleton className="h-full min-h-dvh w-full" />
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md overflow-hidden bg-[#0d2818]"
      dir="rtl"
    >
      <div className="relative min-h-dvh w-full">
        <Image
          src={SUPPLIER_APPLY_INTRO_BANNER}
          alt="ثبت‌نام تأمین‌کنندگان اول‌کشاورز"
          fill
          priority
          aboveFold
          sizes="100vw"
          className="object-cover object-center"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-[#0d2818] via-[#0d2818]/85 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6">
          <Button
            type="button"
            size="lg"
            onClick={() => setApplyOpen(true)}
            className="h-auto w-full rounded-2xl border border-white/15 bg-primary py-4 text-[15px] font-bold text-primary-foreground shadow-[0_12px_40px_-8px_rgba(0,140,69,0.65)] transition hover:bg-primary/95 active:scale-[0.98]"
          >
            <span className="flex items-center justify-center gap-2">
              <Sparkles className="size-5 shrink-0" />
              <span>شروع ثبت‌نام تأمین‌کنندگان</span>
              <ChevronLeft className="size-5 shrink-0 opacity-90" />
            </span>
          </Button>
        </div>
      </div>

      <ApplyCategorySheet
        open={applyOpen}
        onOpenChange={setApplyOpen}
        title="ثبت‌نام تأمین‌کننده"
      />
    </div>
  );
};
