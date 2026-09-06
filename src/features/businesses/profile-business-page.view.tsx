"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Building2,
  ChevronLeft,
  ClipboardList,
  ExternalLink,
  Receipt,
  Sprout,
  Store,
  Wrench,
} from "lucide-react";

import { Image } from "@/components/app-image";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { useMySupplierApplicationsList } from "@/features/businesses/api/use-my-supplier-application.api";
import { APPLY_KIND_OPTIONS } from "@/features/businesses/components/apply-category-sheet.view";
import {
  BUSINESS_KIND_LABELS,
  buildApplyKindHref,
  buildBusinessManageHref,
  buildBusinessPublicHref,
  businessKindChildFromHub,
  resolveKindLogoSource,
  resolveKindTradeName,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import {
  serviceJobsPath,
  serviceManageOfferingsPath,
  serviceManagePresencePath,
} from "@/features/service-providers/service-providers.routes";
import { SERVICE_CATEGORY_CONFIG } from "@/features/service-providers/service-category.registry";
import { isServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import type {
  BusinessChildProfile,
  BusinessShell,
  SupplierApplication,
} from "@/features/businesses/types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

const CATEGORY_APPLY_OPTIONS = APPLY_KIND_OPTIONS.map((option) => ({
  category: option.kind as BusinessKind,
  title: option.title ?? BUSINESS_KIND_LABELS[option.kind!],
  subtitle: option.subtitle,
  href: option.href,
  icon:
    option.kind === "INPUTS" ? (
      <Sprout size={18} />
    ) : option.kind === "EQUIPMENT" ? (
      <Wrench size={18} />
    ) : (
      <Building2 size={18} />
    ),
}));

export const ProfileBusinessPageView = () => {
  const goBack = useNavigateBack("/profile");
  const { data: applications = [], isLoading: appsLoading } =
    useMySupplierApplicationsList();
  const { data: hub, isLoading: bizLoading } = useMyBusinessHub();
  const shell = hub?.business ?? null;
  const productActive = hub?.product?.status === "ACTIVE";
  const inputsActive = hub?.inputs?.status === "ACTIVE";
  const equipmentActive = hub?.equipment?.status === "ACTIVE";
  const kindRows: Array<{ kind: BusinessKind; status: string }> = [];
  if (shell && hub?.product)
    kindRows.push({ kind: "PRODUCT", status: hub.product.status });
  if (shell && hub?.inputs)
    kindRows.push({ kind: "INPUTS", status: hub.inputs.status });
  if (shell && hub?.equipment)
    kindRows.push({ kind: "EQUIPMENT", status: hub.equipment.status });
  const visibleApplications = applications;
  const hasProductChild = productActive;
  const hasInputsChild = inputsActive;
  const hasEquipmentChild = equipmentActive;

  const isLoading = appsLoading || bizLoading;
  // Hidden for now — drone / combine equipment count
  // const totalEquipment = businesses.reduce((sum, b) => sum + (b.equipmentCount ?? 0), 0);

  const blockedKinds = useMemo(() => {
    const blocked = new Set<BusinessKind>();
    for (const application of applications) {
      if (application.kind === "SERVICE") continue;
      const kind = (application.kind ?? "PRODUCT") as BusinessKind;
      if (
        application.status === "PENDING" ||
        application.status === "APPROVED" ||
        application.status === "DRAFT"
      ) {
        blocked.add(kind);
      }
    }
    if (hub?.product) blocked.add("PRODUCT");
    if (hub?.inputs) blocked.add("INPUTS");
    if (hub?.equipment) blocked.add("EQUIPMENT");
    return blocked;
  }, [applications, hub]);

  const availableApplyOptions = CATEGORY_APPLY_OPTIONS.filter(
    (option) => !blockedKinds.has(option.category),
  );

  const pendingApps = visibleApplications.filter(
    (app) => app.status === "PENDING" || app.status === "DRAFT",
  );
  const rejectedApps = visibleApplications.filter(
    (app) => app.status === "REJECTED" || app.status === "CHANGES_REQUESTED",
  );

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

  if (visibleApplications.length === 0 && kindRows.length === 0) {
    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
        dir="rtl"
      >
        <MobileFixedPageHeader
          title="کسب‌وکارهای من"
          onBack={goBack}
          centerTitle
        />
        <div className={cn(MOBILE_FIXED_HEADER_PT, "space-y-4 px-4 pb-6")}>
          <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-8 text-center shadow-sm">
            <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="size-6" />
            </span>
            <p className="mt-4 text-[15px] font-bold">هنوز کسب‌وکاری ندارید</p>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
              یکی از انواع زیر را انتخاب کنید و درخواست دهید.
            </p>
          </div>
          <MenuSection title="شروع درخواست">
            {CATEGORY_APPLY_OPTIONS.map((option) => (
              <MenuRow
                key={option.category}
                icon={option.icon}
                title={option.title}
                subtitle={option.subtitle}
                href={option.href}
              />
            ))}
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
      <MobileFixedPageHeader
        title="کسب‌وکارهای من"
        onBack={goBack}
        centerTitle
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "space-y-6 px-4 pb-5")}>
        {kindRows.length > 0 && shell ? (
          <MenuSection title="کسب‌وکارهای من">
            {kindRows.map((row) => {
              const child = businessKindChildFromHub(hub, row.kind);
              return (
                <BusinessKindRow
                  key={row.kind}
                  kind={row.kind}
                  status={row.status}
                  shell={shell}
                  child={child}
                  tradeName={resolveKindTradeName(child)}
                />
              );
            })}
          </MenuSection>
        ) : null}

        {hub?.service?.status === "ACTIVE" ? (
          <MenuSection title="خدمات‌دهنده">
            <MenuRow
              icon={<Store size={18} />}
              title={hub.service.name?.trim() || "پروفایل خدمات"}
              subtitle={
                (hub.service.categories ?? [])
                  .map((id) =>
                    isServiceCategoryPhase0(id)
                      ? SERVICE_CATEGORY_CONFIG[id].shortLabelFa
                      : id,
                  )
                  .join(" · ") || "خدمات‌دهنده"
              }
              href={serviceManageOfferingsPath(hub.service.businessId)}
            />
            {(hub.service.categories ?? []).some((id) => {
              if (!isServiceCategoryPhase0(id)) return false;
              return SERVICE_CATEGORY_CONFIG[id].supportsLivePresence;
            }) ? (
              <MenuRow
                icon={<ClipboardList size={18} />}
                title="حضور روی نقشه"
                subtitle="اشتراک موقعیت زنده"
                href={serviceManagePresencePath(hub.service.businessId)}
              />
            ) : null}
            <MenuRow
              icon={<Receipt size={18} />}
              title="درخواست‌های ورودی"
              subtitle="پیشنهاد قیمت برای درخواست‌های خدمت"
              href={serviceJobsPath("incoming")}
            />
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

const BusinessKindRow = ({
  kind,
  status,
  shell,
  child,
  tradeName,
}: {
  kind: BusinessKind;
  status: string;
  shell: BusinessShell;
  child?: BusinessChildProfile | null;
  tradeName: string;
}) => {
  const location = [shell.cityName, shell.provinceName]
    .filter(Boolean)
    .join("، ");
  const logo = resolveStorageUrl(resolveKindLogoSource(child));

  return (
    <div className="flex items-center gap-1 rounded-xl px-1 py-1">
      <Link
        href={buildBusinessManageHref(shell.id, kind)}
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
            <Store size={18} />
          )}
        </span>
        <div className="min-w-0 flex-1 text-right">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold">
              {tradeName}
            </span>
            <BusinessStatusBadge status={status} />
          </div>
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
            {location || "مدیریت کسب‌وکار"}
          </span>
        </div>
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
      </Link>
      {shell.slug ? (
        <Link
          href={buildBusinessPublicHref(shell.slug, kind)}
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
  const kind = (application.kind ?? "PRODUCT") as BusinessKind;
  const canResubmit =
    application.status === "REJECTED" ||
    application.status === "CHANGES_REQUESTED" ||
    application.status === "DRAFT";
  const href = canResubmit
    ? buildApplyKindHref(kind, application.id)
    : application.status === "APPROVED"
      ? "/profile/business"
      : undefined;

  const content = (
    <>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          application.status === "PENDING" && "bg-amber-50 text-amber-700",
          application.status === "APPROVED" && "bg-emerald-50 text-emerald-700",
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
          <span className="text-[13px] font-semibold">
            {application.displayName?.trim() || "درخواست کسب‌وکار"}
          </span>
          <AdminApprovalBadge status={application.status} />
        </div>
        <span className="mt-0.5 block text-[11px] text-muted-foreground">
          {new Date(application.createdAt).toLocaleDateString("fa-IR")}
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

  if (href) {
    return (
      <Link
        href={href}
        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5">
      {content}
    </div>
  );
};
