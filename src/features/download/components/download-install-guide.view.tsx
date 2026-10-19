"use client";

import { useState } from "react";

import { PWA_ANDROID_STEPS, PWA_IOS_STEPS } from "@/features/download/download.config";
import { cn } from "@/lib/utils";

type GuidePlatform = "android" | "ios";

const PLATFORM_TABS: Array<{ id: GuidePlatform; label: string }> = [
  { id: "android", label: "اندروید (Chrome)" },
  { id: "ios", label: "آیفون (Safari iOS)" },
];

const PLATFORM_STEPS: Record<GuidePlatform, readonly string[]> = {
  android: PWA_ANDROID_STEPS,
  ios: PWA_IOS_STEPS,
};

const STEP_MARK = ["۱", "۲", "۳", "۴"] as const;

export const DownloadInstallGuide = () => {
  const [platform, setPlatform] = useState<GuidePlatform>("android");
  const steps = PLATFORM_STEPS[platform];

  return (
    <div className="space-y-3 px-4">
      <section id="pwa-section" className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_8px_24px_-4px_rgba(0,140,69,0.08),0_4px_12px_-2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2">
          <span className="block h-5 w-1.5 shrink-0 rounded-full bg-[#008c45]" />
          <h2 className="text-sm font-extrabold text-slate-800">راهنمای نصب آسان وب‌اپلیکیشن (PWA)</h2>
        </div>

        <div role="tablist" aria-label="راهنمای نصب" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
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
                  "rounded-lg py-2 text-xs transition",
                  active
                    ? "bg-slate-800 font-bold text-white shadow-sm"
                    : "font-semibold text-slate-600 hover:text-slate-900",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <ol className="space-y-3 pt-1 text-xs text-slate-700">
          {steps.map((step, index) => (
            <li key={step} className="flex items-start gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-[#076b36]">
                {STEP_MARK[index]}
              </span>
              <p className="leading-relaxed">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-right">
        <svg className="size-4 shrink-0 text-amber-600" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="text-[11px] leading-normal font-medium text-amber-900">
          <span className="font-bold text-amber-800">نکته:</span> در صورت وجود نسخه پیشین بر روی تلفن همراه، لطفاً آن را حذف فرمایید.
        </p>
      </div>
    </div>
  );
};
