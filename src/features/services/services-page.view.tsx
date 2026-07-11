"use client";

import { Link } from "@/components/link";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { useServicesPageData } from "@/features/services/api/use-services-page-data.api";
import { ServicesGridCard } from "@/features/services/components/services-grid-card.view";
import { ServicesGridShimmer } from "@/features/services/components/services-grid-shimmer.view";
import { ServicesRowCard } from "@/features/services/components/services-row-card.view";
import { ServicesSectionHeader } from "@/features/services/components/services-section-header.view";
import {
  SERVICES_ANALYTICS_LINK,
  SERVICES_APP_LINK,
  SERVICES_MAP_LINK,
  SERVICES_QUICK_ACTIONS,
  SERVICES_SUPPORT_LINKS,
} from "@/features/services/services.config";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";

export const ServicesPageView = () => {
  const { items, isLoading } = useServicesPageData();

  const handleProtectedNav = (href: string) => {
    navigateToProtectedRoute(href);
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="px-4 py-4 text-center">
          <h1 className="text-base font-bold text-foreground">خدمات</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">دسترسی سریع به بخش‌های اول‌کشاورز</p>
        </div>
      </header>

      <div className="space-y-6 px-4 py-5">
        <section>
          <ServicesSectionHeader title="دسته‌بندی خدمات" />
          {isLoading ? (
            <ServicesGridShimmer />
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {items.map((item) => (
                <ServicesGridCard key={item.id} item={item} showCount />
              ))}
            </div>
          )}
        </section>

        <section>
          <ServicesSectionHeader title="آمار و نقشه" />
          <div className="space-y-2">
            <ServicesRowCard item={SERVICES_MAP_LINK} />
            <ServicesRowCard item={SERVICES_ANALYTICS_LINK} />
          </div>
        </section>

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
                }}
                onClick={() => handleProtectedNav(action.href)}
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
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {SERVICES_SUPPORT_LINKS.map((link, index) => (
              <LinkRow key={link.id} item={link} isLast={index === SERVICES_SUPPORT_LINKS.length - 1} />
            ))}
          </div>
        </section>
      </div>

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
      className={`flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-muted/50 ${
        isLast ? "" : "border-b border-border/60"
      }`}
    >
      <span className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Icon className="size-4" />
        </span>
        <span className="text-sm font-medium text-foreground">{item.title}</span>
      </span>
      <span className="text-muted-foreground">‹</span>
    </Link>
  );
};
