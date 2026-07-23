"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import {
  Award,
  ChevronLeft,
  Download,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ANDROID_APK_URL,
  DOWNLOAD_FEATURES,
  DOWNLOAD_HERO_IMAGE,
  PWA_ANDROID_STEPS,
  PWA_IOS_STEPS,
} from "@/features/download/download.config";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";
import { ServicesGridCard } from "@/features/services/components/services-grid-card.view";
import { ServicesGridShimmer } from "@/features/services/components/services-grid-shimmer.view";
import { ServicesSectionHeader } from "@/features/services/components/services-section-header.view";
import { useServicesPageData } from "@/features/services/api/use-services-page-data.api";

const featureIcons = {
  free: Award,
  fast: Rocket,
  secure: ShieldCheck,
} as const;

export const DownloadPageView = () => {
  const [pwaOpen, setPwaOpen] = useState(false);
  const { items, isLoading } = useServicesPageData();

  return (
    <InfoPageShell
      title="دانلود اپلیکیشن"
      subtitle="نسخه اندروید و نصب PWA"
      fixedHeader
      className="overflow-visible"
      contentClassName="space-y-0 p-0"
    >
      <section className="fixed top-(--info-page-header-height,3.6rem) left-1/2 z-10 w-full max-w-md -translate-x-1/2 border-b border-border bg-background shadow-sm">
        <div className="bg-linear-to-b from-muted/60 via-background to-background">
          <Image
            src={DOWNLOAD_HERO_IMAGE}
            alt="دانلود اپلیکیشن اول‌کشاورز"
            width={800}
            height={600}
            className="block h-auto w-full"
            priority
          />
        </div>

        <div className="px-4 pb-3 pt-3">
          <a
            href={ANDROID_APK_URL}
            download
            rel="noopener noreferrer"
            className="group flex w-full items-center gap-3.5 rounded-2xl bg-primary px-4 py-4 text-primary-foreground shadow-md ring-1 ring-primary/20 transition hover:bg-primary/90 active:scale-[0.99]"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
              <Download className="size-6" />
            </span>
            <span className="min-w-0 flex-1 text-right">
              <span className="block text-[15px] font-bold">دانلود مستقیم اندروید</span>
              <span className="mt-0.5 block text-xs text-primary-foreground/90">
                دریافت و نصب اپلیکیشن
              </span>
            </span>
            <Smartphone className="size-8 shrink-0 opacity-90" />
          </a>
        </div>
      </section>

      <div aria-hidden className="pointer-events-none">
        <div className="aspect-[4/3] w-full" />
        <div className="px-4 pb-3 pt-3">
          <div className="h-20" />
        </div>
      </div>

      <div className="space-y-4 px-4 py-5 pt-10">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPwaOpen(true)}
            className="flex min-h-28 flex-col rounded-2xl border border-border bg-card p-4 text-right shadow-sm transition hover:border-primary/25 hover:bg-primary/5"
          >
            <p className="text-sm font-bold text-foreground">
              نصب سریع <span className="text-primary">(PWA)</span>
            </p>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              بدون نیاز به مارکت
            </p>
            <span className="mt-auto flex items-center justify-between pt-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Smartphone className="size-4" />
              </span>
              <ChevronLeft className="size-4 text-muted-foreground" />
            </span>
          </button>

          <a
            href={ANDROID_APK_URL}
            download
            rel="noopener noreferrer"
            className="flex min-h-28 flex-col rounded-2xl border border-border bg-card p-4 text-right shadow-sm transition hover:border-primary/25 hover:bg-primary/5"
          >
            <p className="text-sm font-bold text-foreground">بروزرسانی اپلیکیشن</p>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              دریافت آخرین نسخه
            </p>
            <span className="mt-auto flex items-center justify-between pt-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <RefreshCw className="size-4" />
              </span>
              <ChevronLeft className="size-4 text-muted-foreground" />
            </span>
          </a>
        </div>

        <div className="rounded-2xl border border-primary/15 bg-primary/5 px-4 py-3.5 text-center text-sm leading-7 text-foreground">
          در صورتی که پس از به‌روزرسانی اپلیکیشن اول‌کشاورز با ۲ برنامه مواجه شدید،
          نسخهٔ قدیمی را حذف کنید.
        </div>

        <p className="text-center text-base font-bold text-foreground">
          همه نیازهای کشاورزی، در یک اپلیکیشن
        </p>

        <section>
          <ServicesSectionHeader title="امکانات اپلیکیشن" />
          {isLoading ? (
            <ServicesGridShimmer />
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {items.map((item) => (
                <ServicesGridCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>

        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-border bg-card p-3">
          {DOWNLOAD_FEATURES.map((feature) => {
            const Icon = featureIcons[feature.id];
            return (
              <div
                key={feature.id}
                className="flex flex-col items-center gap-2 px-1 py-2 text-center"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
                <p className="text-[11px] font-bold text-foreground">{feature.title}</p>
                <p className="text-[10px] leading-5 text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={pwaOpen} onOpenChange={setPwaOpen}>
        <DialogContent className="max-w-sm rounded-3xl p-0" dir="rtl">
          <DialogHeader className="rounded-t-3xl bg-primary px-6 py-5 text-primary-foreground">
            <DialogTitle className="text-center text-lg">نصب نسخه وب‌اپلیکیشن</DialogTitle>
            <DialogDescription className="text-center text-primary-foreground/85">
              بدون دانلود از مارکت • همیشه به‌روز
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] space-y-5 overflow-y-auto p-5">
            <div>
              <h3 className="mb-3 text-sm font-bold text-foreground">نصب روی آیفون</h3>
              <div className="space-y-2">
                {PWA_IOS_STEPS.map((step, index) => (
                  <div
                    key={step}
                    className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-3 text-xs leading-6"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary text-[11px] font-bold text-primary-foreground">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-bold text-foreground">نصب روی اندروید</h3>
              <div className="space-y-2">
                {PWA_ANDROID_STEPS.map((step, index) => (
                  <div
                    key={step}
                    className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-3 text-xs leading-6"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary text-[11px] font-bold text-primary-foreground">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </InfoPageShell>
  );
};
