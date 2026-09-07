"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Image } from "@/components/app-image";
import { ChevronLeft, ClipboardList, Sparkles } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
import { SERVICE_CATEGORY_PHASE0_LIST } from "@/features/service-providers/service-category.registry";
import {
  resolveServiceDefaultBrowseHref,
  serviceJobsPath,
} from "@/features/service-providers/service-providers.routes";
import { cn } from "@/lib/utils";

/**
 * Browse: three on-page tiles.
 * Apply: same bottom drawer pattern as supplier apply-kind.
 */
export const ServiceProvidersHubPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const applyFromQuery = searchParams.get("apply") === "1";
  const [applyOpen, setApplyOpen] = useState(false);
  const sheetOpen = applyOpen || applyFromQuery;

  const clearApplyQuery = () => {
    if (!applyFromQuery) return;
    router.replace("/service-providers", { scroll: false });
  };

  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-muted/20 pb-28"
      dir="rtl"
    >
      <header className="sticky top-0 z-10 border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="px-4 py-3.5 text-center">
          <h1 className="text-[15px] font-bold text-foreground">خدمات‌دهندگان</h1>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            پهپاد، کمباین و آزمایشگاه — مستقیم وارد شوید
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-5 px-4 py-4">
        <section className="rounded-2xl border border-primary/10 bg-card px-3 py-4 shadow-sm">
          <p className="mb-3 px-1 text-center text-[12px] font-semibold text-muted-foreground">
            انتخاب خدمت
          </p>
          <div className="grid grid-cols-3 justify-items-center gap-y-3">
            {SERVICE_CATEGORY_PHASE0_LIST.map((item) => (
              <Link
                key={item.id}
                href={resolveServiceDefaultBrowseHref(item.slug)}
                className="group flex w-full max-w-[5.5rem] flex-col items-center gap-1.5 text-center transition active:scale-[0.97]"
              >
                <span
                  className={cn(
                    "relative block size-[4rem] overflow-hidden rounded-full bg-muted/50 ring-1 ring-border/60 transition",
                    "group-hover:ring-primary/35",
                    item.id === "DRONE" && "bg-sky-50",
                    item.id === "COMBINE" && "bg-amber-50",
                    item.id === "LAB" && "bg-emerald-50",
                  )}
                >
                  <Image
                    src={item.iconSrc}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-contain p-2.5"
                  />
                </span>
                <span className="line-clamp-2 text-[12px] font-semibold leading-snug text-foreground group-hover:text-primary">
                  {item.shortLabelFa}
                </span>
                <span className="text-[9px] font-medium text-muted-foreground">
                  {item.mapBadgeFa}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <Button
            type="button"
            className="h-12 w-full rounded-xl text-[13px] font-bold"
            onClick={() => setApplyOpen(true)}
          >
            <Sparkles className="size-4" />
            ثبت‌نام خدمات‌دهنده
            <ChevronLeft className="size-4 opacity-80" />
          </Button>

          <Button
            asChild
            variant="outline"
            className="h-11 w-full rounded-xl text-[12px] font-semibold"
          >
            <Link href={serviceJobsPath("mine")}>
              <ClipboardList className="size-3.5" />
              درخواست‌های من
              <ChevronLeft className="size-3.5 opacity-70" />
            </Link>
          </Button>
        </section>
      </div>

      <ApplyCategorySheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setApplyOpen(open);
          if (!open) clearApplyQuery();
        }}
        step="apply-service-category"
      />

      <MobileTabBarWithSuspense />
    </div>
  );
};
