"use client";

import { useEffect } from "react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { DownloadFeatureStrip } from "@/features/download/components/download-feature-strip.view";
import { DownloadHero } from "@/features/download/components/download-hero.view";
import { DownloadInstallGuide } from "@/features/download/components/download-install-guide.view";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";

import { useFloatNav } from "@/store/use-float-nav";

export const DownloadPageView = () => {
  const setFloatNavVisible = useFloatNav((state) => state.setIsVisible);

  useEffect(() => {
    setFloatNavVisible(true);
  }, [setFloatNavVisible]);

  return (
    <>
      <InfoPageShell
        title="دانلود اپلیکیشن"
        subtitle="نسخه اندروید و وب‌اپلیکیشن (PWA)"
        backHref="/services"
        className="bg-[#f8faf8] pb-28"
        contentClassName="space-y-5 px-0 pb-6"
        fixedHeader
      >
        <DownloadHero />
        <DownloadFeatureStrip />
        <DownloadInstallGuide />
      </InfoPageShell>

      <MobileTabBarWithSuspense reserveSpace={false} />
    </>
  );
};
