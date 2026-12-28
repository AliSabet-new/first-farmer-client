"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Bell,
  Bookmark,
  Building2,
  ChevronLeft,
  ClipboardList,
  Headphones,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Package,
  Plus,
  Receipt,
  Settings,
  ShoppingBag,
  Trash2,
  Wallet,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Shimmer } from "@/components/ui/shimmer";
import { useLogout } from "@/features/auth/api/logout";
import { useConfirm } from "@/hooks/confirm/use-confirm";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  useDeleteRejectedSupplierApplication,
  useMySupplierApplicationsList,
} from "@/features/businesses/api/use-my-supplier-application.api";
import {
  BUSINESS_KIND_SHORT_LABELS,
  buildApplyKindHref,
  buildBusinessManageHref,
  resolveKindTradeName,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import type { SupplierApplication } from "@/features/businesses/types";
import {
  serviceApplyPath,
  serviceManagePath,
} from "@/features/service-providers/service-providers.routes";
import {
  useDeleteRejectedServiceApplication,
  useMyServiceApplicationsList,
} from "@/features/service-providers/api/use-my-service-application.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  useProfile,
  useProfileBadges,
} from "@/features/profile/api/use-profile.api";
import {
  formatProfilePhone,
  isAdminRole,
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { useMyTickets } from "@/features/tickets/api/use-my-tickets.api";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";

type MenuItemProps = {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: number;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
  highlight?: boolean;
  /** Show lock affordance and block navigation. */
  locked?: boolean;
};

const MenuItem = ({
  icon,
  title,
  subtitle,
  badge,
  href,
  onClick,
  danger = false,
  highlight = false,
  locked = false,
}: MenuItemProps) => {
  const content = (
    <>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          danger && "bg-red-50 text-red-500",
          locked && "bg-amber-50 text-amber-700",
          highlight && !locked && "bg-primary/10 text-primary",
          !danger && !highlight && !locked && "bg-muted/80 text-foreground/70",
        )}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1 text-right">
        <span
          className={cn(
            "block text-[13px] font-semibold",
            danger
              ? "text-red-600"
              : locked
                ? "text-slate-700"
                : highlight
                  ? "text-primary"
                  : "text-foreground",
          )}
        >
          {title}
        </span>
        {subtitle ? (
          <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
            {subtitle}
          </span>
        ) : null}
      </div>
      {badge && badge > 0 ? (
        <span className="min-w-5 rounded-full bg-red-500 px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
      {locked ? (
        <LockKeyhole className="size-4 shrink-0 text-amber-600" aria-hidden />
      ) : (
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
      )}
    </>
  );

  const className = cn(
    "flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors",
    locked
      ? "cursor-not-allowed opacity-80"
      : "hover:bg-muted/60 active:bg-muted",
  );

  if (locked) {
    return (
      <div className={className} aria-disabled="true">
        {content}
      </div>
    );
  }

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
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

const StatLink = ({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) => (
  <Link
    href={href}
    className="flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1 text-center transition-opacity hover:opacity-80"
  >
    <span className="text-base font-bold tabular-nums text-foreground">
      {value.toLocaleString("fa-IR")}
    </span>
    <span className="text-[11px] text-muted-foreground">{label}</span>
  </Link>
);

export const ProfilePageShimmer = () => (
  <div className="mx-auto min-h-dvh max-w-md bg-background pb-28" dir="rtl">
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto max-w-md bg-primary px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-3">
          <Shimmer className="size-12 shrink-0" rounded="full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Shimmer className="h-4 w-28" rounded="md" />
            <Shimmer className="h-3 w-24" rounded="md" delayMs={80} />
          </div>
          <Shimmer className="size-9 shrink-0" rounded="full" delayMs={40} />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <Shimmer
              key={index}
              className="h-14 w-full"
              rounded="lg"
              delayMs={index * 60}
            />
          ))}
        </div>
      </div>
    </header>
    {/* Match loaded page spacer so layout doesn't jump */}
    <div style={{ height: 108 }} aria-hidden />

    <div className="space-y-4 px-4 py-5">
      <Shimmer className="h-11 w-full" rounded="xl" />
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card px-3.5 py-3"
        >
          <Shimmer className="size-9 shrink-0" rounded="lg" delayMs={index * 50} />
          <div className="min-w-0 flex-1 space-y-2">
            <Shimmer className="h-3.5 w-2/5" rounded="md" delayMs={index * 50} />
            <Shimmer className="h-3 w-3/5" rounded="md" delayMs={index * 50 + 40} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const ProfilePageView = () => {
  const router = useRouter();
  const isClient = useIsClient();
  const { data: profile } = useProfile();
  const { data: badges } = useProfileBadges();
  const { waitingCount } = useMyTickets();
  const { data: hub } = useMyBusinessHub(Boolean(profile?.id));
  const { data: supplierApplications = [] } = useMySupplierApplicationsList(
    Boolean(profile?.id),
  );
  const { data: serviceApplications = [] } = useMyServiceApplicationsList(
    Boolean(profile?.id),
  );
  const deleteSupplierApplication = useDeleteRejectedSupplierApplication();
  const deleteServiceApplication = useDeleteRejectedServiceApplication();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const { confirm: confirmLogout, ConfirmDialog: LogoutConfirmDialog } =
    useConfirm({
      title: "خروج از حساب",
      description: "آیا مطمئن هستید که می‌خواهید از حساب کاربری خارج شوید؟",
    });
  const {
    confirm: confirmDeleteApplication,
    ConfirmDialog: DeleteApplicationConfirmDialog,
  } = useConfirm({
    title: "حذف درخواست ردشده",
    description: "این درخواست ردشده از فهرست درخواست‌های شما حذف می‌شود.",
  });
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState(108);

  const handleDeleteApplication = async (
    type: "supplier" | "service",
    applicationId: number,
  ) => {
    if (!(await confirmDeleteApplication())) return;
    if (type === "supplier") {
      deleteSupplierApplication.mutate(applicationId);
    } else {
      deleteServiceApplication.mutate(applicationId);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    const confirmed = await confirmLogout();
    if (confirmed) logout();
  };

  const ownedBusinessRows = useMemo(() => {
    const owned = hub?.businesses?.length
      ? hub.businesses
      : hub?.business
        ? [
            {
              ...hub.business,
              product: hub.product,
              inputs: hub.inputs,
              equipment: hub.equipment,
            },
          ]
        : [];
    return owned.flatMap((item) => {
      const rows: Array<{ id: number; kind: BusinessKind; tradeName: string }> = [];
      if (item.product) {
        rows.push({
          id: item.id,
          kind: "PRODUCT",
          tradeName: resolveKindTradeName(item.product),
        });
      }
      if (item.inputs) {
        rows.push({
          id: item.id,
          kind: "INPUTS",
          tradeName: resolveKindTradeName(item.inputs),
        });
      }
      if (item.equipment) {
        rows.push({
          id: item.id,
          kind: "EQUIPMENT",
          tradeName: resolveKindTradeName(item.equipment),
        });
      }
      return rows;
    });
  }, [hub]);
  const hasApprovedBusiness = ownedBusinessRows.length > 0;
  const openSupplierApplications = supplierApplications.filter(
    (app) =>
      app.kind !== "SERVICE" &&
      (app.status === "PENDING" ||
        app.status === "DRAFT" ||
        app.status === "REJECTED" ||
        app.status === "CHANGES_REQUESTED"),
  );
  const openServiceApplications = serviceApplications.filter(
    (app) =>
      app.status === "PENDING" ||
      app.status === "DRAFT" ||
      app.status === "REJECTED" ||
      app.status === "CHANGES_REQUESTED",
  );
  const hasServiceProfile = Boolean(hub?.service);
  const serviceCategoryRows = useMemo(() => {
    const service = hub?.service;
    if (!service) return [] as ServiceCategoryPhase0[];
    return (service.categories ?? []).filter(isServiceCategoryPhase0);
  }, [hub?.service]);
  const showBusinessHubSection =
    hasApprovedBusiness ||
    openSupplierApplications.length > 0 ||
    hasServiceProfile ||
    openServiceApplications.length > 0;
  const isAdmin = isAdminRole(profile?.role);

  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;

    const update = () => setHeaderHeight(node.offsetHeight);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [profile]);

  // SSR + first client paint must match. Profile query/cache only exist after
  // `useIsClient()`, so keep the shimmer until then (and until data arrives).
  if (!isClient || !profile) {
    return <ProfilePageShimmer />;
  }

  const avatarUrl = resolveStorageUrl(profile.avatar);
  const displayName = profileDisplayName(profile);
  const walletBalance = Number(profile.wallet.balance ?? 0);

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-background pb-28" dir="rtl">
      <header className="fixed inset-x-0 top-0 z-40">
        <div
          ref={headerRef}
          className="mx-auto max-w-md bg-primary px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-primary-foreground shadow-md"
        >
          <div className="flex items-center gap-3">
            <Avatar className="size-12 shrink-0 border-2 border-white/80">
              {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt="" className="object-cover" />
              ) : null}
              <AvatarFallback className="bg-white/15 text-sm font-bold">
                {profileInitials(profile)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <h1 className="truncate text-sm font-bold">{displayName}</h1>
                {profile?.isVerified ? (
                  <BadgeCheck
                    className="size-3.5 shrink-0 text-secondary"
                    aria-label="تأیید شده"
                  />
                ) : null}
              </div>
              <p
                dir="ltr"
                className="mt-0.5 text-right font-mono text-[11px] text-primary-foreground/70"
              >
                {formatProfilePhone(profile?.phone)}
              </p>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="size-9 shrink-0 rounded-full bg-white/15 text-white hover:bg-white/25"
              asChild
            >
              <Link href="/profile/update" aria-label="ویرایش پروفایل">
                <Settings className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-primary-foreground/85">
            <Link href="/profile/followers" className="hover:text-white">
              <span className="font-bold tabular-nums">
                {(profile?.stats.followersCount ?? 0).toLocaleString("fa-IR")}
              </span>{" "}
              دنبال‌کننده
            </Link>
            <span className="text-white/25" aria-hidden>
              ·
            </span>
            <Link href="/profile/following" className="hover:text-white">
              <span className="font-bold tabular-nums">
                {(profile?.stats.followingCount ?? 0).toLocaleString("fa-IR")}
              </span>{" "}
              دنبال‌شونده
            </Link>
            {/* Hidden until business APIs are ready
            <span className="text-white/25" aria-hidden>
              ·
            </span>
            <Link
              href="/profile/following?tab=businesses"
              className="hover:text-white"
            >
              <span className="font-bold tabular-nums">
                {(profile?.stats.followingBusinessesCount ?? 0).toLocaleString(
                  "fa-IR",
                )}
              </span>{" "}
              کسب و کار
            </Link>
            */}
            <Link
              href="/profile/wallet"
              className="mr-auto inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-medium hover:bg-white/15"
            >
              <Wallet className="size-3" />
              <span className="tabular-nums">
                {walletBalance.toLocaleString("fa-IR")}
              </span>
              <span className="text-primary-foreground/65">تومان</span>
            </Link>
          </div>
        </div>
      </header>

      <div aria-hidden style={{ height: headerHeight }} />

      <div className="space-y-6 px-4 py-5">
        <div className="flex items-stretch border-b border-border pb-4">
          <StatLink
            label="محصولات من"
            value={profile?.stats.productsCount ?? 0}
            href="/profile/products"
          />
          <div className="w-px self-stretch bg-border" aria-hidden />
          <StatLink
            label="آگهی‌های من"
            value={profile?.stats.adsCount ?? 0}
            href="/profile/ads"
          />
          <div className="w-px self-stretch bg-border" aria-hidden />
          <StatLink
            label="علاقه‌مندی"
            value={profile?.stats.savedCount ?? 0}
            href="/profile/bookmarks"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/products/new")}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-[13px] font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]"
          >
            <Plus className="size-4" strokeWidth={2.5} />
            محصول جدید
          </button>
          <button
            type="button"
            onClick={() => router.push("/ads/new")}
            className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-[13px] font-semibold text-foreground transition hover:bg-muted/50 active:scale-[0.98]"
          >
            <Plus className="size-4" strokeWidth={2.5} />
            آگهی جدید
          </button>
        </div>

        <MenuSection title="حساب کاربری">
          <MenuItem
            icon={<Wallet size={18} />}
            title="کیف پول"
            subtitle={`${walletBalance.toLocaleString("fa-IR")} تومان`}
            href="/profile/wallet"
          />
          <MenuItem
            icon={<Package size={18} />}
            title="محصولات من"
            href="/profile/products"
          />
          <MenuItem
            icon={<ShoppingBag size={18} />}
            title="آگهی‌های من"
            href="/profile/ads"
          />
          <MenuItem
            icon={<Bookmark size={18} />}
            title="علاقه‌مندی‌ها"
            href="/profile/bookmarks"
          />
          <MenuItem
            icon={<Bell size={18} />}
            title="اعلان‌ها"
            badge={badges?.notifications}
            href="/notifications"
          />
          <MenuItem
            icon={<Mail size={18} />}
            title="پیام‌ها"
            subtitle="گفتگوها و استعلام قیمت"
            badge={badges?.messages}
            href="/chats"
          />
          <MenuItem
            icon={<Headphones size={18} />}
            title="پشتیبانی"
            subtitle="تیکت‌ها و گفتگو با ادمین"
            badge={waitingCount}
            href="/support/tickets"
          />
        </MenuSection>
        {/* 
        <MenuSection title="تنظیمات">
          <MenuItem
            icon={<Settings size={18} />}
            title="ویرایش پروفایل"
            subtitle="نام، تصویر، وضعیت و اعلان‌ها"
            href="/profile/update"
          />
          {profile?.vendor ? (
            <MenuItem
              icon={<MapPin size={18} />}
              title="فروشگاه من"
              subtitle={profile.vendor.name}
              href={`/vendors/${profile.vendor.slug}`}
              highlight
            />
          ) : null}
        </MenuSection> */}

        <MenuSection title="درخواست و سفارش">
          <MenuItem
            icon={<ClipboardList size={18} />}
            title="درخواست‌های تأمین"
            subtitle="فعال و تاریخچه"
            href="/profile/requests"
          />
          <MenuItem
            icon={<Headphones size={18} />}
            title="درخواست‌های خدمت"
            subtitle="فعال و تاریخچه"
            href="/profile/requests/service"
          />
          <MenuItem
            icon={<Receipt size={18} />}
            title="سفارش‌های من"
            subtitle="سفارش‌های تأمین پذیرفته‌شده"
            href="/profile/orders"
          />
        </MenuSection>
        <MenuSection title="کسب‌وکار و خدمات من">
          {openSupplierApplications.map((application) => (
            <SupplierApplicationStatusItem
              key={application.id}
              application={application}
              onDelete={() =>
                void handleDeleteApplication("supplier", application.id)
              }
              isDeleting={
                deleteSupplierApplication.isPending &&
                deleteSupplierApplication.variables === application.id
              }
            />
          ))}
          {ownedBusinessRows.map((row) => (
            <MenuItem
              key={`${row.id}-${row.kind}`}
              icon={<Building2 size={18} />}
              title={row.tradeName}
              subtitle={BUSINESS_KIND_SHORT_LABELS[row.kind]}
              href={buildBusinessManageHref(row.id, row.kind)}
              highlight
            />
          ))}
          {openServiceApplications.map((application) => (
            <ServiceApplicationStatusItem
              key={application.id}
              application={application}
              onDelete={() =>
                void handleDeleteApplication("service", application.id)
              }
              isDeleting={
                deleteServiceApplication.isPending &&
                deleteServiceApplication.variables === application.id
              }
            />
          ))}
          {serviceCategoryRows.map((category) => {
            const config = SERVICE_CATEGORY_CONFIG[category];
            const serviceName =
              hub?.service?.name?.trim() || config.labelFa;
            return (
              <MenuItem
                key={category}
                icon={<Headphones size={18} />}
                title={serviceName}
                subtitle={config.shortLabelFa}
                href={serviceManagePath(category)}
                highlight={hub?.service?.status === "ACTIVE"}
              />
            );
          })}
          {!showBusinessHubSection ? (
            <>
              <MenuItem
                icon={<Building2 size={18} />}
                title="تأمین‌کننده شوید"
                subtitle="ثبت‌نام محصول، نهاده یا تجهیزات"
                href="/?apply=supplier"
              />
              <MenuItem
                icon={<Headphones size={18} />}
                title="خدمات‌دهنده شوید"
                subtitle="ثبت‌نام پهپاد، کمباین یا آزمایشگاه"
                href="/?apply=service"
              />
            </>
          ) : null}
        </MenuSection>

        {isAdmin ? (
          <MenuSection title="مدیریت">
            <MenuItem
              icon={<LayoutDashboard size={18} />}
              title="پنل مدیریت"
              href="/admin"
              highlight
            />
          </MenuSection>
        ) : null}

        <MenuSection>
          <MenuItem
            icon={<LogOut size={18} />}
            title={isLoggingOut ? "در حال خروج..." : "خروج از حساب"}
            onClick={() => void handleLogout()}
            danger
          />
        </MenuSection>
      </div>

      <DeleteApplicationConfirmDialog />
      <LogoutConfirmDialog />
    </div>
  );
};

const SupplierApplicationStatusItem = ({
  application,
  onDelete,
  isDeleting,
}: {
  application: SupplierApplication;
  onDelete: () => void;
  isDeleting: boolean;
}) => {
  const kind = (application.kind ?? "PRODUCT") as BusinessKind;
  const canResubmit =
    application.status === "REJECTED" ||
    application.status === "CHANGES_REQUESTED" ||
    application.status === "DRAFT";
  const href = canResubmit
    ? buildApplyKindHref(kind, application.id)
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
        <div className="flex flex-wrap items-center justify-start gap-1.5">
          <span className="text-[13px] font-semibold">
            {BUSINESS_KIND_SHORT_LABELS[kind]}
          </span>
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

  return (
    <ApplicationStatusRow
      href={href}
      canDelete={application.status === "REJECTED"}
      onDelete={onDelete}
      isDeleting={isDeleting}
    >
      {content}
    </ApplicationStatusRow>
  );
};

const ApplicationStatusRow = ({
  href,
  canDelete,
  onDelete,
  isDeleting,
  children,
}: {
  href?: string;
  canDelete: boolean;
  onDelete: () => void;
  isDeleting: boolean;
  children: React.ReactNode;
}) => (
  <div className="flex items-center gap-1">
    {href ? (
      <Link
        href={href}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
      >
        {children}
      </Link>
    ) : (
      <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2.5 py-2.5">
        {children}
      </div>
    )}
    {canDelete ? (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="حذف درخواست ردشده"
        title="حذف درخواست ردشده"
        disabled={isDeleting}
        onClick={onDelete}
        className="size-9 shrink-0 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        {isDeleting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Trash2 className="size-4" />
        )}
      </Button>
    ) : null}
  </div>
);

const serviceApplicationCategory = (
  row: SupplierApplication,
): ServiceCategoryPhase0 | null => {
  const categories = (row.kindPayload as { categories?: unknown } | null)
    ?.categories;
  if (!Array.isArray(categories) || categories.length === 0) return null;
  const first = String(categories[0]);
  return isServiceCategoryPhase0(first) ? first : null;
};

const ServiceApplicationStatusItem = ({
  application,
  onDelete,
  isDeleting,
}: {
  application: SupplierApplication;
  onDelete: () => void;
  isDeleting: boolean;
}) => {
  const category = serviceApplicationCategory(application);
  const categoryLabel = category
    ? SERVICE_CATEGORY_CONFIG[category].shortLabelFa
    : "خدمات";
  const canResubmit =
    application.status === "REJECTED" ||
    application.status === "CHANGES_REQUESTED" ||
    application.status === "DRAFT";
  const href =
    canResubmit && category
      ? `${serviceApplyPath(category)}?applicationId=${application.id}`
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
        <div className="flex flex-wrap items-center justify-start gap-1.5">
          <span className="truncate text-[13px] font-semibold">
            {application.displayName}
          </span>
          <AdminApprovalBadge status={application.status} />
        </div>
        <span className="mt-0.5 block text-[11px] text-muted-foreground">
          {categoryLabel}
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

  return (
    <ApplicationStatusRow
      href={href}
      canDelete={application.status === "REJECTED"}
      onDelete={onDelete}
      isDeleting={isDeleting}
    >
      {content}
    </ApplicationStatusRow>
  );
};
