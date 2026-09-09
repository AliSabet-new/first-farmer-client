"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Image } from "@/components/app-image";
import { ChevronLeft, ClipboardList, Megaphone, Sparkles } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Button } from "@/components/ui/button";
import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
import { SERVICE_CATEGORY_PHASE0_LIST } from "@/features/service-providers/service-category.registry";
import {
  resolveServiceDefaultBrowseHref,
  serviceJobsPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { cn } from "@/lib/utils";

const SURFACE = "#f3f7f2";
const CARD =
  "rounded-3xl border border-emerald-950/8 bg-white shadow-[0_10px_32px_rgba(26,61,39,0.055)]";

/**
 * Browse: three on-page tiles (drone/combine → map, lab → list).
 * Apply: `?apply=1` opens the service-category sheet.
 */
export const ServiceProvidersHubPageView = () => {
  const router = useRouter();
  const goBack = useNavigateBack("/");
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
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col pb-28 text-[#171d18]"
      style={{ backgroundColor: SURFACE }}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title="خدمات‌دهندگان"
        subtitle="پهپاد، کمباین و آزمایشگاه"
        onBack={goBack}
        centerTitle
        borderClassName="border-emerald-950/5"
        className="bg-white/90"
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "flex-1 space-y-5 px-4 py-4")}>
        <section className={cn(CARD, "px-3 py-4")}>
          <p className="mb-3 px-1 text-center text-[12px] font-semibold text-[#718076]">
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
                    "relative block size-[4rem] overflow-hidden rounded-full bg-[#edf3eb] ring-1 ring-emerald-950/8 transition",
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
          <div className={cn(CARD, "space-y-3 px-3.5 py-3.5")}>
            <div className="flex items-start gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Megaphone className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold">درخواست خدمت عمومی</p>
                <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
                  دسته را انتخاب کنید تا درخواست برای همه ارائه‌دهندگان منتشر شود
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {SERVICE_CATEGORY_PHASE0_LIST.map((item) => (
                <Button
                  key={item.id}
                  asChild
                  variant="outline"
                  className="h-10 rounded-xl px-1 text-[11px] font-bold"
                >
                  <Link
                    href={serviceRequestPath(item.id, { kind: "OPEN_REQUEST" })}
                  >
                    {item.shortLabelFa}
                  </Link>
                </Button>
              ))}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-12 w-full rounded-xl text-[13px] font-bold"
            onClick={() => setApplyOpen(true)}
          >
            <Sparkles className="size-4" />
            ثبت‌نام خدمات‌دهنده
            <ChevronLeft className="size-4 opacity-80" />
          </Button>

          <Button
            asChild
            variant="ghost"
            className="h-11 w-full rounded-xl text-[12px] font-semibold"
          >
            <Link href={serviceJobsPath("mine")}>
              <ClipboardList className="size-3.5" />
              درخواست‌ها و استعلام‌های من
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
