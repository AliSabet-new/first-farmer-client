"use client";

import { useCallback, useEffect, useRef } from "react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { DownloadFeatureStrip } from "@/features/download/components/download-feature-strip.view";
import { DownloadHero } from "@/features/download/components/download-hero.view";
import { DownloadInstallGuide } from "@/features/download/components/download-install-guide.view";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";

import { useFloatNav } from "@/store/use-float-nav";

export const DownloadPageView = () => {
  const setFloatNavVisible = useFloatNav((state) => state.setIsVisible);
  const guideRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFloatNavVisible(true);
  }, [setFloatNavVisible]);

  const scrollToGuide = useCallback(() => {
    guideRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <>
      <InfoPageShell
        title="دانلود اپلیکیشن"
        subtitle="نسخه اندروید و نصب وب‌اپ"
        backHref="/services"
        className="pb-28"
        contentClassName="space-y-7 px-0 pb-0"
        fixedHeader
      >
        <DownloadHero onOpenGuide={scrollToGuide} />

        <div className="space-y-7 px-4 pb-5">
          <DownloadFeatureStrip />

          <div ref={guideRef} className="scroll-mt-20">
            <DownloadInstallGuide />
          </div>

         <div className="border rounded-md bg-muted">
         <p className="text-center text-[11px] leading-6 text-muted-foreground">
            پس از به‌روزرسانی، اگر دو برنامه اول‌کشاورز روی گوشی دیدید، نسخه قدیمی
            را حذف کنید.
          </p>
         </div>
        </div>
      </InfoPageShell>

      <MobileTabBarWithSuspense reserveSpace={false} />
    </>
  );
};
