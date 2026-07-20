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
    <InfoPageShell title="دانلود اپلیکیشن" subtitle="نسخه اندروید و نصب PWA">
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="relative aspect-[4/3] w-full bg-muted">
          <Image
            src={DOWNLOAD_HERO_IMAGE}
            alt="دانلود اپلیکیشن اول‌کشاورز"
            fill
            className="object-cover"
            sizes="(max-width: 448px) 100vw, 448px"
            priority
          />
        </div>
        <div className="space-y-4 p-5 text-center">
          <h2 className="text-base font-bold text-foreground">
            همه نیازهای کشاورزی در یک اپلیکیشن
          </h2>
          <p className="text-sm leading-7 text-muted-foreground">
            اپلیکیشن اول‌کشاورز را دانلود کنید و به محصولات، آگهی‌ها، قیمت‌ها و
            اخبار کشاورزی دسترسی داشته باشید.
          </p>
          <a
            href={ANDROID_APK_URL}
            download
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground shadow-md transition hover:bg-primary/90 active:scale-[0.99]"
          >
            <Download className="size-4" />
            دانلود مستقیم اندروید
          </a>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setPwaOpen(true)}
          className="flex min-h-28 flex-col rounded-2xl border border-border bg-card p-4 text-right shadow-sm transition hover:border-primary/25 hover:bg-primary/5"
        >
          <Smartphone className="size-5 text-primary" />
          <p className="mt-3 text-sm font-bold text-foreground">نصب سریع PWA</p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            بدون نیاز به مارکت
          </p>
          <span className="mt-auto flex items-center justify-end pt-3 text-primary">
            <ChevronLeft className="size-4" />
          </span>
        </button>

        <a
          href={ANDROID_APK_URL}
          download
          rel="noopener noreferrer"
          className="flex min-h-28 flex-col rounded-2xl border border-border bg-card p-4 text-right shadow-sm transition hover:border-primary/25 hover:bg-primary/5"
        >
          <RefreshCw className="size-5 text-primary" />
          <p className="mt-3 text-sm font-bold text-foreground">بروزرسانی اپ</p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            دریافت آخرین نسخه
          </p>
          <span className="mt-auto flex items-center justify-end pt-3 text-primary">
            <ChevronLeft className="size-4" />
          </span>
        </a>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-950">
        پس از به‌روزرسانی، اگر دو نسخه از اپلیکیشن روی گوشی دارید، نسخه قدیمی را
        حذف کنید.
      </div>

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
            <div key={feature.id} className="flex flex-col items-center gap-2 px-1 py-2 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-4" />
              </span>
              <p className="text-[11px] font-bold text-foreground">{feature.title}</p>
              <p className="text-[10px] leading-5 text-muted-foreground">{feature.description}</p>
            </div>
          );
        })}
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
