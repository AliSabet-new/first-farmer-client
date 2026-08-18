"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  Inbox,
  Package,
  Receipt,
  Store,
} from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { CombineIcon } from "@/components/combine-icon";
import { DroneIcon } from "@/components/drone-icon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { useMySupplierApplicationsList } from "@/features/businesses/api/use-my-supplier-application.api";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import type {
  BusinessProfile,
  PriceUnit,
  SupplierApplication,
  SupplierApplicationCategory,
} from "@/features/businesses/types";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_VISIBILITY_LABELS,
  PRICE_UNIT_LABELS,
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
  categoriesOccupiedByBusiness,
  resolveBusinessServiceCategory,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { CreateProposalSheet } from "@/features/marketplace/create-proposal-sheet.view";
import {
  useIncomingMarketplaceRequests,
  usePriceInquiryUnreadCount,
} from "@/features/marketplace/api/use-marketplace.api";
import { formatMarketplaceDate } from "@/features/marketplace/marketplace-request.utils";
import { cn } from "@/lib/utils";

const SUPPLIER_APPLY_OPTIONS: Array<{
  category: SupplierApplicationCategory;
  title: string;
  subtitle: string;
  href: string;
  icon: React.ReactNode;
}> = [
  {
    category: "SUPPLIER",
    title: "تأمین‌کننده محصولات",
    subtitle: "فروش و تأمین محصولات کشاورزی",
    href: "/suppliers/apply?category=SUPPLIER",
    icon: <Store size={18} />,
  },
  {
    category: "INPUTS",
    title: "تأمین‌کننده نهاده",
    subtitle: "کود، بذر، سم، تجهیزات آبیاری و گلخانه‌ای",
    href: "/suppliers/apply?category=INPUTS",
    icon: <Package size={18} />,
  },
];

export const ProfileBusinessPageView = () => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile");
  const { data: applications = [], isLoading: appsLoading } = useMySupplierApplicationsList();
  const { data: businesses = [], isLoading: bizLoading } = useMyBusinesses();
  const visibleBusinesses = businesses.filter((business) => {
    const category = resolveBusinessServiceCategory(business);
    return category === "SUPPLIER" || category === "INPUTS";
  });
  const visibleApplications = applications.filter((application) => {
    const category = application.applicationCategory ?? "SUPPLIER";
    return category === "SUPPLIER" || category === "INPUTS";
  });
  const activeBusinesses = visibleBusinesses.filter((b) => b.status === "ACTIVE");
  const activeSupplierBusinesses = useMemo(
    () => activeBusinesses.filter((b) => {
      const cats = categoriesOccupiedByBusiness(b);
      return cats.includes("SUPPLIER") || cats.includes("INPUTS");
    }),
    [activeBusinesses],
  );
  const { data: incoming = [], isLoading: incomingLoading } = useIncomingMarketplaceRequests(
    activeSupplierBusinesses.length > 0,
  );
  const { data: incomingInquiries = [], isLoading: inquiriesLoading } =
    useIncomingMarketplaceRequests(activeSupplierBusinesses.length > 0, "PRICE_INQUIRY");
  const inquiryUnread = usePriceInquiryUnreadCount(activeSupplierBusinesses.length > 0);

  const [proposalSheet, setProposalSheet] = useState<{
    requestId: number;
    title: string;
    remainingQuantity?: number | string | null;
    unit?: PriceUnit | null;
  } | null>(null);

  const isLoading = appsLoading || bizLoading;
  const totalProducts = visibleBusinesses.reduce((sum, b) => sum + (b.productCount ?? 0), 0);
  // Hidden for now — drone / combine equipment count
  // const totalEquipment = businesses.reduce((sum, b) => sum + (b.equipmentCount ?? 0), 0);

  const blockedCategories = useMemo(() => {
    const blocked = new Set<SupplierApplicationCategory>();
    for (const app of applications) {
      const category = app.applicationCategory ?? "SUPPLIER";
      if (app.status === "PENDING" || app.status === "APPROVED") {
        blocked.add(category);
      }
    }
    for (const business of businesses) {
      if (business.status !== "ACTIVE") continue;
      for (const category of categoriesOccupiedByBusiness(business)) {
        blocked.add(category);
      }
    }
    return blocked;
  }, [applications, businesses]);

  const availableApplyOptions = SUPPLIER_APPLY_OPTIONS.filter(
    (option) => !blockedCategories.has(option.category),
  );
  const [applySheetOpen, setApplySheetOpen] = useState(false);

  const pendingApps = visibleApplications.filter((app) => app.status === "PENDING");
  const rejectedApps = visibleApplications.filter(
    (app) => app.status === "REJECTED" || app.status === "CHANGES_REQUESTED",
  );

  if (isLoading) {
    return (
      <div className="mx-auto min-h-dvh max-w-md space-y-4 bg-background px-4 py-5" dir="rtl">
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <MobileTabBarWithSuspense />
      </div>
    );
  }

  if (visibleApplications.length === 0 && visibleBusinesses.length === 0) {
    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
        <PageHeader title="کسب‌وکارهای من" onBack={goBack} />
        <div className="space-y-4 px-4 py-6">
          <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-8 text-center shadow-sm">
            <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="size-6" />
            </span>
            <p className="mt-4 text-[15px] font-bold">هنوز کسب‌وکاری ندارید</p>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
              نوع تأمین‌کنندگی خود را انتخاب کنید و درخواست دهید.
            </p>
            <Button
              className="mt-4 w-full"
              onClick={() => setApplySheetOpen(true)}
            >
              ثبت نام تأمین‌کننده
            </Button>
          </div>
        </div>
        <ApplyCategorySheet
          open={applySheetOpen}
          onOpenChange={setApplySheetOpen}
          title="ثبت نام تأمین‌کننده"
          options={availableApplyOptions.map((o) => ({
            category: o.category,
            title: o.title,
            subtitle: o.subtitle,
            href: o.href,
          }))}
        />
        <MobileTabBarWithSuspense />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
      <PageHeader title="کسب‌وکارهای من" onBack={goBack} />

      <div className="space-y-6 px-4 py-5">
        <div className="flex items-stretch border-b border-border pb-4">
          <StatCell label="کسب‌وکار" value={visibleBusinesses.length} />
          <div className="w-px self-stretch bg-border" aria-hidden />
          <StatCell label="محصول" value={totalProducts} />
          {/* Hidden for now — drone / combine
          <div className="w-px self-stretch bg-border" aria-hidden />
          <StatCell label="ماشین" value={totalEquipment} />
          */}
        </div>

        {visibleBusinesses.length > 0 ? (
          <MenuSection title="کسب‌وکارهای من">
            {visibleBusinesses.map((business) => (
              <BusinessRow key={business.id} business={business} />
            ))}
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

        {availableApplyOptions.length > 0 ? (
          <section className="space-y-1.5">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setApplySheetOpen(true)}
            >
              <Store size={16} className="ml-2" />
              ثبت نام تأمین‌کننده
            </Button>
          </section>
        ) : null}

        {activeSupplierBusinesses.length > 0 ? (
          <MenuSection
            title={
              (inquiryUnread.data?.supplierUnread ?? 0) > 0
                ? `استعلام‌های قیمت (${(inquiryUnread.data?.supplierUnread ?? 0).toLocaleString("fa-IR")})`
                : "استعلام‌های قیمت"
            }
          >
            {inquiriesLoading ? (
              <div className="px-2.5 py-3">
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ) : null}
            {!inquiriesLoading && incomingInquiries.length === 0 ? (
              <p className="px-3 py-4 text-center text-[12px] text-muted-foreground">
                هنوز استعلام قیمتی روی محصولات شما ثبت نشده است.
              </p>
            ) : null}
            {incomingInquiries.slice(0, 5).map((request) => (
              <MenuRow
                key={request.id}
                icon={<Inbox size={18} />}
                title={request.supplierProduct?.title ?? request.title}
                subtitle={[
                  request.status === "CLOSED" ? "پاسخ‌داده‌شده" : null,
                  request.quantity
                    ? `${Number(request.quantity).toLocaleString("fa-IR")}${
                        request.unit ? ` ${PRICE_UNIT_LABELS[request.unit]}` : ""
                      }`
                    : null,
                  request.supplierUnread ? "خوانده‌نشده" : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                href={`/profile/requests/${request.id}?from=business&source=inquiry`}
              />
            ))}
            <MenuRow
              icon={<ClipboardList size={18} />}
              title="مشاهده همه در پیام‌ها"
              subtitle="تب استعلام‌ها ← دریافتی"
              href="/chats?tab=inquiries"
            />
          </MenuSection>
        ) : null}

        {activeSupplierBusinesses.length > 0 ? (
          <MenuSection title="درخواست‌های ورودی">
            {incomingLoading ? (
              <div className="px-2.5 py-3">
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ) : null}
            {!incomingLoading && incoming.length === 0 ? (
              <p className="px-3 py-4 text-center text-[12px] text-muted-foreground">
                هنوز پیش‌درخواست تأییدشده‌ای برای نقش تأمین شما نیست. درخواست‌های خودتان در
                «درخواست‌های ارسال‌شده» دیده می‌شوند.
              </p>
            ) : null}
            {incoming.map((request) => {
              const location = [request.provinceName, request.cityName].filter(Boolean).join("، ");
              return (
                <div
                  key={request.id}
                  className="rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60"
                >
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 text-right"
                    onClick={() =>
                      router.push(`/profile/requests/${request.id}?from=business`)
                    }
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-foreground/70">
                      <Inbox size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold">{request.title}</span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {MARKETPLACE_VISIBILITY_LABELS[request.visibility]}
                        {request.quantity
                          ? ` · ${Number(request.quantity).toLocaleString("fa-IR")}${
                              request.unit ? ` ${PRICE_UNIT_LABELS[request.unit]}` : ""
                            }`
                          : ""}
                        {request.deliveryMode
                          ? ` · ${MARKETPLACE_DELIVERY_MODE_LABELS[request.deliveryMode]}`
                          : ""}
                      </span>
                      {location || formatMarketplaceDate(request.expiresAt) ? (
                        <span className="mt-0.5 block truncate text-[10px] text-muted-foreground/80">
                          {[location, formatMarketplaceDate(request.expiresAt)
                            ? `تا ${formatMarketplaceDate(request.expiresAt)}`
                            : null]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      ) : null}
                    </div>
                    <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
                  </button>
                  <div className="mt-2 flex gap-2 pr-12">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 flex-1 text-[11px]"
                      onClick={() =>
                        router.push(`/profile/requests/${request.id}?from=business`)
                      }
                    >
                      جزئیات
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 flex-1 text-[11px]"
                      onClick={() =>
                        setProposalSheet({
                          requestId: request.id,
                          title: request.title,
                          remainingQuantity: request.remainingQuantity,
                          unit: request.unit,
                        })
                      }
                    >
                      پیشنهاد قیمت
                    </Button>
                  </div>
                </div>
              );
            })}
          </MenuSection>
        ) : null}

        {activeSupplierBusinesses.length > 0 ? (
          <MenuSection title="میانبرها">
            <MenuRow
              icon={<Receipt size={18} />}
              title="سفارش‌های دریافتی"
              subtitle="سفارش‌هایی که به‌عنوان تأمین‌کننده گرفته‌اید"
              href="/profile/orders?role=supplier"
            />
            {/* Hidden for now — drone / combine
            <MenuRow
              icon={<ClipboardList size={18} />}
              title="درخواست‌های ماشین"
              href="/equipment/requests"
            />
            <MenuRow
              icon={<Receipt size={18} />}
              title="سفارش‌های ماشین"
              href="/equipment/orders"
            />
            */}
          </MenuSection>
        ) : null}
      </div>

      <ApplyCategorySheet
        open={applySheetOpen}
        onOpenChange={setApplySheetOpen}
        title="ثبت نام تأمین‌کننده"
        options={availableApplyOptions.map((o) => ({
          category: o.category,
          title: o.title,
          subtitle: o.subtitle,
          href: o.href,
        }))}
      />

      {proposalSheet ? (
        <CreateProposalSheet
          open
          onOpenChange={(open) => !open && setProposalSheet(null)}
          requestId={proposalSheet.requestId}
          requestTitle={proposalSheet.title}
          businesses={activeSupplierBusinesses}
          remainingQuantity={proposalSheet.remainingQuantity}
          unit={proposalSheet.unit}
        />
      ) : null}

      <MobileTabBarWithSuspense />
    </div>
  );
};

const PageHeader = ({ title, onBack }: { title: string; onBack: () => void }) => (
  <header className="sticky top-0 z-10 border-b border-border/70 bg-background/95 backdrop-blur">
    <div className="flex items-center gap-2 px-3 py-3">
      <button
        type="button"
        onClick={onBack}
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
        aria-label="بازگشت"
      >
        <ChevronRight className="size-5" />
      </button>
      <h1 className="min-w-0 flex-1 truncate text-[15px] font-bold">{title}</h1>
    </div>
  </header>
);

const StatCell = ({ label, value }: { label: string; value: number }) => (
  <div className="flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1 text-center">
    <span className="text-base font-bold tabular-nums">{value.toLocaleString("fa-IR")}</span>
    <span className="text-[11px] text-muted-foreground">{label}</span>
  </div>
);

const MenuSection = ({ title, children }: { title?: string; children: React.ReactNode }) => (
  <section className="space-y-1.5">
    {title ? (
      <h3 className="px-1 text-[11px] font-semibold text-muted-foreground">{title}</h3>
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
    <div className="min-w-0 flex-1 text-right">
      <span className="block text-[13px] font-semibold">{title}</span>
      {subtitle ? (
        <span className="mt-0.5 block text-[11px] text-muted-foreground">{subtitle}</span>
      ) : null}
    </div>
    <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
  </Link>
);

const BusinessRow = ({ business }: { business: BusinessProfile }) => {
  const category = resolveBusinessServiceCategory(business);
  const kindLabel = SUPPLIER_APPLICATION_CATEGORY_LABELS[category];
  const location = [business.cityName, business.provinceName].filter(Boolean).join("، ");
  const countLabel =
    category === "SUPPLIER" || category === "INPUTS"
      ? `${(business.productCount ?? 0).toLocaleString("fa-IR")} محصول`
      : `${(business.equipmentCount ?? 0).toLocaleString("fa-IR")} ماشین`;
  const subtitle = [location || null, countLabel].filter(Boolean).join(" · ");

  const categoryIcon =
    category === "DRONE" ? (
      <DroneIcon size={18} />
    ) : category === "COMBINE" ? (
      <CombineIcon size={18} />
    ) : category === "INPUTS" ? (
      <Package size={18} />
    ) : (
      <Building2 size={18} />
    );

  return (
    <div className="flex items-center gap-1 rounded-xl px-1 py-1">
      <Link
        href={`/profile/business/${business.id}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {categoryIcon}
        </span>
        <div className="min-w-0 flex-1 text-right">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold">{kindLabel}</span>
            <BusinessStatusBadge status={business.status} />
          </div>
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
            {business.name}
            {subtitle ? ` · ${subtitle}` : ""}
          </span>
        </div>
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
      </Link>
      {business.slug ? (
        <Link
          href={`/businesses/${business.slug}`}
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

const ApplicationRow = ({ application }: { application: SupplierApplication }) => {
  const category = application.applicationCategory ?? "SUPPLIER";
  const canResubmit =
    application.status === "REJECTED" || application.status === "CHANGES_REQUESTED";
  const href = canResubmit
    ? `/suppliers/apply?category=${category}&applicationId=${application.id}${
        category !== "SUPPLIER" ? `&equipment=${category}` : ""
      }`
    : application.status === "APPROVED" && application.businessProfileId
      ? `/profile/business/${application.businessProfileId}`
      : undefined;

  const content = (
    <>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          application.status === "PENDING" && "bg-amber-50 text-amber-700",
          application.status === "APPROVED" && "bg-emerald-50 text-emerald-700",
          application.status === "REJECTED" && "bg-rose-50 text-rose-600",
          application.status === "CHANGES_REQUESTED" && "bg-orange-50 text-orange-700",
        )}
      >
        {category === "DRONE" ? (
          <DroneIcon size={18} />
        ) : category === "COMBINE" ? (
          <CombineIcon size={18} />
        ) : category === "INPUTS" ? (
          <Package size={18} />
        ) : (
          <ClipboardList size={18} />
        )}
      </span>
      <div className="min-w-0 flex-1 text-right">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <span className="text-[13px] font-semibold">
            {SUPPLIER_APPLICATION_CATEGORY_LABELS[category]}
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
      {href ? <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" /> : null}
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

  return <div className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5">{content}</div>;
};
