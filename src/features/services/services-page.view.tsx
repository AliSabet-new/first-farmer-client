"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import { Link } from "@/components/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import {
  ApplyCategorySheet,
} from "@/features/businesses/components/apply-category-sheet.view";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { useServicesPageData } from "@/features/services/api/use-services-page-data.api";
import { ServicesGridCard } from "@/features/services/components/services-grid-card.view";
import { ServicesGridShimmer } from "@/features/services/components/services-grid-shimmer.view";
import { ServicesRowCard } from "@/features/services/components/services-row-card.view";
import { ServicesSectionHeader } from "@/features/services/components/services-section-header.view";
import {
  SERVICES_APP_LINK,
  SERVICES_QUICK_ACTIONS,
  SERVICES_SUPPORT_LINKS,
} from "@/features/services/services.config";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";

type SheetKind = "apply" | "apply-service";

export const ServicesPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { featuredItems, otherItems, isFeaturedLoading } = useServicesPageData();
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const [sheet, setSheet] = useState<SheetKind | null>(null);

  const applyQuery = searchParams.get("apply");
  const sheetFromQuery: SheetKind | null =
    applyQuery === "supplier"
      ? "apply"
      : applyQuery === "service" || applyQuery === "1"
        ? "apply-service"
        : null;
  const activeSheet = sheet ?? sheetFromQuery;

  const clearApplyQuery = () => {
    if (!applyQuery) return;
    router.replace("/services", { scroll: false });
  };

  const handleProtectedNav = (href: string, disabled?: boolean) => {
    if (resolveDisabled(disabled)) return;
    navigateToProtectedRoute(href);
  };

  const openSheetForAction = (action?: string) => {
    if (action === "apply-kind") setSheet("apply");
    else if (action === "apply-service-category") setSheet("apply-service");
  };

  const setSheetOpen = (kind: SheetKind, open: boolean) => {
    setSheet(open ? kind : null);
    if (!open) clearApplyQuery();
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="px-4 py-3.5 text-center">
          <h1 className="text-[15px] font-bold text-foreground">خدمات</h1>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            دسترسی سریع به بخش‌های اول‌کشاورز
          </p>
        </div>
      </header>

      <div className="space-y-5 px-4 py-4">
        <section>
          <ServicesSectionHeader title="خدمات اصلی" />
          {isFeaturedLoading ? (
            <ServicesGridShimmer count={3} cols={3} />
          ) : featuredItems.length > 0 ? (
            <div className="rounded-2xl border border-primary/10 bg-card px-2 py-3.5">
              <div className="grid grid-cols-3 justify-items-center gap-y-2">
                {featuredItems.map((item) => (
                  <ServicesGridCard
                    key={item.id}
                    item={item}
                    featured
                    showCount
                    onSelect={
                      item.action
                        ? () => openSheetForAction(item.action)
                        : undefined
                    }
                  />
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {otherItems.length > 0 ? (
          <section>
            <ServicesSectionHeader title="سایر خدمات" />
            <div className="grid grid-cols-3 justify-items-center gap-x-2 gap-y-4 py-1">
                {otherItems.map((item) => (
                  <ServicesGridCard
                    key={item.id}
                    item={item}
                    showCount
                    onSelect={
                      item.action
                        ? () => openSheetForAction(item.action)
                        : undefined
                    }
                  />
                ))}
            </div>
          </section>
        ) : null}

        <section>
          <ServicesSectionHeader title="ثبت سریع" />
          <div className="space-y-2">
            {SERVICES_QUICK_ACTIONS.map((action) => (
              <ServicesRowCard
                key={action.id}
                item={{
                  id: action.id,
                  title: action.title,
                  subtitle: action.subtitle,
                  href: action.href,
                  icon: action.icon,
                  iconSrc: action.iconSrc,
                  badgeLabel: action.badgeLabel,
                  disable: action.disable,
                }}
                onClick={() =>
                  action.id === "apply-supplier"
                    ? setSheet("apply")
                    : action.id === "apply-service-provider"
                      ? setSheet("apply-service")
                      : handleProtectedNav(action.href, action.disable)
                }
              />
            ))}
          </div>
        </section>

        <section>
          <ServicesSectionHeader title="اپلیکیشن" />
          <ServicesRowCard item={SERVICES_APP_LINK} />
        </section>

        <section>
          <ServicesSectionHeader title="پشتیبانی" />
          <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
            {SERVICES_SUPPORT_LINKS.map((link, index) => (
              <LinkRow
                key={link.id}
                item={link}
                isLast={index === SERVICES_SUPPORT_LINKS.length - 1}
              />
            ))}
          </div>
        </section>
      </div>

      <ApplyCategorySheet
        open={activeSheet === "apply"}
        onOpenChange={(open) => setSheetOpen("apply", open)}
        step="apply-kind"
      />
      <ApplyCategorySheet
        open={activeSheet === "apply-service"}
        onOpenChange={(open) => setSheetOpen("apply-service", open)}
        step="apply-service-category"
      />

      <MobileTabBarWithSuspense />
    </div>
  );
};

const LinkRow = ({
  item,
  isLast,
}: {
  item: (typeof SERVICES_SUPPORT_LINKS)[number];
  isLast: boolean;
}) => {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={`flex items-center justify-between gap-3 px-3.5 py-3.5 transition hover:bg-muted/40 ${
        isLast ? "" : "border-b border-border/50"
      }`}
    >
      <span className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          {item.iconSrc ? (
            <Image src={item.iconSrc} alt="" width={16} height={16} className="object-contain" />
          ) : Icon ? (
            <Icon className="size-4" />
          ) : null}
        </span>
        <span className="text-[13px] font-medium text-foreground">{item.title}</span>
      </span>
      <span className="text-muted-foreground">‹</span>
    </Link>
  );
};
