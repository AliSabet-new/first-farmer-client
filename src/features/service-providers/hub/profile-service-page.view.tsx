"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ClipboardList,
  ExternalLink,
  Headphones,
} from "lucide-react";

import { Image } from "@/components/app-image";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import type { SupplierApplication } from "@/features/businesses/types";
import { useMyServiceApplicationsList } from "@/features/service-providers/api/use-my-service-application.api";
import {
  PROFILE_SERVICE_PATH,
  serviceApplyPath,
  serviceManagePath,
  serviceProviderPublicPath,
} from "@/features/service-providers/service-providers.routes";
import {
  CLIENT_SERVICE_CATEGORIES_PHASE0,
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { cn } from "@/lib/utils";

const applicationCategory = (
  row: SupplierApplication,
): ServiceCategoryPhase0 | null => {
  const categories = (row.kindPayload as { categories?: unknown } | null)
    ?.categories;
  if (!Array.isArray(categories) || categories.length === 0) return null;
  const first = String(categories[0]);
  return isServiceCategoryPhase0(first) ? first : null;
};

const buildServiceApplyHref = (
  category: ServiceCategoryPhase0,
  applicationId?: number,
) => {
  const base = serviceApplyPath(category);
  if (applicationId != null && applicationId > 0) {
    return `${base}?applicationId=${applicationId}`;
  }
  return base;
};

export const ProfileServicePageView = () => {
  const goBack = useNavigateBack("/profile");
  const { data: hub, isLoading: hubLoading } = useMyBusinessHub();
  const { data: applications = [], isLoading: appsLoading } =
    useMyServiceApplicationsList();
  const service = hub?.service ?? null;
  const serviceActive = service?.status === "ACTIVE";

  const activeCategories = useMemo(
    () => (service?.categories ?? []).filter(isServiceCategoryPhase0),
    [service?.categories],
  );

  const pendingApps = applications.filter(
    (app) => app.status === "PENDING" || app.status === "DRAFT",
  );
  const rejectedApps = applications.filter(
    (app) => app.status === "REJECTED" || app.status === "CHANGES_REQUESTED",
  );

  const blockedCategories = useMemo(() => {
    const blocked = new Set<ServiceCategoryPhase0>();
    for (const category of activeCategories) blocked.add(category);
    for (const application of applications) {
      const category = applicationCategory(application);
      if (!category) continue;
      if (
        application.status === "PENDING" ||
        application.status === "APPROVED" ||
        application.status === "DRAFT"
      ) {
        blocked.add(category);
      }
    }
    return blocked;
  }, [activeCategories, applications]);

  const availableApplyOptions = CLIENT_SERVICE_CATEGORIES_PHASE0.filter(
    (category) => !blockedCategories.has(category),
  );

  const publicSlug = service?.slug ?? null;
  const logo = resolveStorageUrl(service?.logoUrl ?? service?.logoPath ?? null);
  const location = [service?.cityName, service?.provinceName]
    .filter(Boolean)
    .join("، ");

  const isLoading = hubLoading || appsLoading;

  if (isLoading) {
    return (
      <div
        className="mx-auto min-h-dvh max-w-md space-y-4 bg-background px-4 py-5"
        dir="rtl"
      >
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <MobileTabBarWithSuspense />
      </div>
    );
  }

  if (!service && applications.length === 0) {
    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
        dir="rtl"
      >
        <MobileFixedPageHeader title="خدمات من" onBack={goBack} centerTitle />
        <div className={cn(MOBILE_FIXED_HEADER_PT, "space-y-4 px-4 pb-6")}>
          <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-8 text-center shadow-sm">
            <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Headphones className="size-6" />
            </span>
            <p className="mt-4 text-[15px] font-bold">هنوز خدمات‌دهنده نیستید</p>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
              یکی از انواع خدمت را انتخاب کنید و درخواست دهید.
            </p>
          </div>
          <MenuSection title="شروع درخواست">
            {CLIENT_SERVICE_CATEGORIES_PHASE0.map((category) => {
              const config = SERVICE_CATEGORY_CONFIG[category];
              return (
                <MenuRow
                  key={category}
                  icon={
                    <Image
                      src={config.iconSrc}
                      alt=""
                      width={22}
                      height={22}
                      unoptimized
                      className="size-[22px] object-contain"
                    />
                  }
                  title={config.labelFa}
                  subtitle="درخواست عضویت خدمات‌دهنده"
                  href={serviceApplyPath(category)}
                />
              );
            })}
          </MenuSection>
        </div>
        <MobileTabBarWithSuspense />
      </div>
    );
  }

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader title="خدمات من" onBack={goBack} centerTitle />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "space-y-6 px-4 pb-5")}>
        {service && activeCategories.length > 0 ? (
          <MenuSection title="خدمات من">
            {activeCategories.map((category) => {
              const config = SERVICE_CATEGORY_CONFIG[category];
              return (
                <CategoryRow
                  key={category}
                  category={category}
                  status={service.status}
                  name={service.name?.trim() || config.labelFa}
                  location={location}
                  logo={logo}
                  publicSlug={publicSlug}
                />
              );
            })}
          </MenuSection>
        ) : null}

        {availableApplyOptions.length > 0 ? (
          <MenuSection title="افزودن خدمت">
            {availableApplyOptions.map((category) => {
              const config = SERVICE_CATEGORY_CONFIG[category];
              return (
                <MenuRow
                  key={category}
                  icon={
                    <Image
                      src={config.iconSrc}
                      alt=""
                      width={22}
                      height={22}
                      unoptimized
                      className="size-[22px] object-contain"
                    />
                  }
                  title={config.labelFa}
                  subtitle="درخواست عضویت این خدمت"
                  href={serviceApplyPath(category)}
                />
              );
            })}
          </MenuSection>
        ) : null}

        {(pendingApps.length > 0 || rejectedApps.length > 0) && (
          <MenuSection title="وضعیت درخواست‌ها">
            {pendingApps.map((application) => (
              <ApplicationRow key={application.id} application={application} />
            ))}
            {rejectedApps.map((application) => (
              <ApplicationRow key={application.id} application={application} />
            ))}
          </MenuSection>
        )}
      </div>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const MenuSection = ({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) => (
  <section className="space-y-1.5">
    {title ? (
      <h3 className="px-1 text-[11px] font-semibold text-muted-foreground">
        {title}
      </h3>
    ) : null}
    <div className="space-y-0.5 rounded-2xl border border-border/70 bg-card p-1.5 shadow-sm">
      {children}
    </div>
  </section>
);

const MenuRow = ({
  icon,
  title,
  subtitle,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  href: string;
}) => (
  <Link
    href={href}
    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
  >
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-foreground/70">
      {icon}
    </span>
    <div className="min-w-0 flex-1 overflow-hidden text-right">
      <span className="block truncate text-[13px] font-semibold">{title}</span>
      {subtitle ? (
        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
          {subtitle}
        </span>
      ) : null}
    </div>
    <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
  </Link>
);

const CategoryRow = ({
  category,
  status,
  name,
  location,
  logo,
  publicSlug,
}: {
  category: ServiceCategoryPhase0;
  status: string;
  name: string;
  location: string;
  logo: string | null;
  publicSlug: string | null;
}) => {
  const config = SERVICE_CATEGORY_CONFIG[category];
  return (
    <div className="flex items-center gap-1 rounded-xl px-1 py-1">
      <Link
        href={serviceManagePath(category)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
      >
        <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-primary">
          {logo ? (
            <Image
              src={logo}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <Image
              src={config.iconSrc}
              alt=""
              width={22}
              height={22}
              unoptimized
              className="object-contain"
            />
          )}
        </span>
        <div className="min-w-0 flex-1 text-right">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold">
              {name}
            </span>
            <BusinessStatusBadge status={status} />
          </div>
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
            {config.shortLabelFa}
            {location ? ` · ${location}` : ""}
          </span>
        </div>
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
      </Link>
      {publicSlug ? (
        <Link
          href={serviceProviderPublicPath(publicSlug)}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
          aria-label="صفحه عمومی"
          title="صفحه عمومی"
        >
          <ExternalLink className="size-4" />
        </Link>
      ) : null}
    </div>
  );
};

const ApplicationRow = ({
  application,
}: {
  application: SupplierApplication;
}) => {
  const category = applicationCategory(application);
  const categoryLabel = category
    ? SERVICE_CATEGORY_CONFIG[category].shortLabelFa
    : "خدمات";
  const canResubmit =
    application.status === "REJECTED" ||
    application.status === "CHANGES_REQUESTED" ||
    application.status === "DRAFT";
  const href = canResubmit
    ? category
      ? buildServiceApplyHref(category, application.id)
      : PROFILE_SERVICE_PATH
    : application.status === "APPROVED"
      ? category
        ? serviceManagePath(category)
        : PROFILE_SERVICE_PATH
      : undefined;

  const content = (
    <>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          application.status === "PENDING" && "bg-amber-50 text-amber-700",
          application.status === "REJECTED" && "bg-rose-50 text-rose-600",
          application.status === "CHANGES_REQUESTED" &&
            "bg-orange-50 text-orange-700",
          application.status === "DRAFT" && "bg-muted text-muted-foreground",
        )}
      >
        <ClipboardList size={18} />
      </span>
      <div className="min-w-0 flex-1 text-right">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <span className="text-[13px] font-semibold">{categoryLabel}</span>
          <AdminApprovalBadge status={application.status} />
        </div>
        <span className="mt-0.5 block text-[11px] text-muted-foreground">
          {application.displayName}
          {canResubmit && application.rejectReason
            ? ` · ${application.rejectReason.split("\n")[0]}`
            : ""}
        </span>
      </div>
      {href ? (
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
      ) : null}
    </>
  );

  if (!href) {
    return (
      <div className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={href}
      className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
    >
      {content}
    </Link>
  );
};
