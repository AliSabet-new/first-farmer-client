"use client";

import { useState } from "react";

import {
  PWA_ANDROID_STEPS,
  PWA_IOS_STEPS,
} from "@/features/download/download.config";
import { ServicesSectionHeader } from "@/features/services/components/services-section-header.view";
import { cn } from "@/lib/utils";

type GuidePlatform = "android" | "ios";

const PLATFORM_TABS: Array<{ id: GuidePlatform; label: string }> = [
  { id: "android", label: "اندروید" },
  { id: "ios", label: "آیفون" },
];

const PLATFORM_STEPS: Record<GuidePlatform, readonly string[]> = {
  android: PWA_ANDROID_STEPS,
  ios: PWA_IOS_STEPS,
};

export const DownloadInstallGuide = () => {
  const [platform, setPlatform] = useState<GuidePlatform>("android");
  const steps = PLATFORM_STEPS[platform];

  return (
    <section className="space-y-3">
      <ServicesSectionHeader title="نصب نسخه وب‌اپ" />

      <div
        role="tablist"
        aria-label="راهنمای نصب"
        className="flex gap-2"
      >
        {PLATFORM_TABS.map((tab) => {
          const active = tab.id === platform;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setPlatform(tab.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-[12px] font-bold transition",
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <ol className="space-y-3 pt-1">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3 text-[12px] leading-6">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary tabular-nums">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 text-foreground">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};
