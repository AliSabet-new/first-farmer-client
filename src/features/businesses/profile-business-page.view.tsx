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
  Receipt,
  Store,
} from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { useMySupplierApplicationsList } from "@/features/businesses/api/use-my-supplier-application.api";
import { APPLY_KIND_OPTIONS } from "@/features/businesses/components/apply-category-sheet.view";
import {
  BUSINESS_KIND_LABELS,
  buildBusinessManageHref,
  buildBusinessPublicHref,
  resolveKindTradeName,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { FeaturedRequestSheet } from "@/features/trust/components/featured-request-sheet.view";
import { SupplierTrustHub } from "@/features/trust/components/supplier-trust-hub.view";
import type {
  BusinessProfile,
  MarketplaceRequest,
  PriceUnit,
  SupplierApplication,
} from "@/features/businesses/types";
import { CreateProposalSheet } from "@/features/marketplace/create-proposal-sheet.view";
import {
  useIncomingMarketplaceRequests,
} from "@/features/marketplace/api/use-marketplace.api";
import { MarketplaceRequestCard } from "@/features/marketplace/components/marketplace-request-card.view";
import { cn } from "@/lib/utils";

const CATEGORY_APPLY_OPTIONS = APPLY_KIND_OPTIONS.map((option) => ({
  category: option.kind as BusinessKind,
  title: option.title ?? BUSINESS_KIND_LABELS[option.kind!],
  subtitle: option.subtitle,
  href: option.href,
  icon: option.kind === "INPUTS" ? <Store size={18} /> : <Store size={18} />,
}));

export const ProfileBusinessPageView = () => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile");
  const { data: applications = [], isLoading: appsLoading } = useMySupplierApplicationsList();
  const { data: hub, isLoading: bizLoading } = useMyBusinessHub();
  const parent = hub?.business ?? null;
  const productActive = hub?.product?.status === "ACTIVE";
  const inputsActive = hub?.inputs?.status === "ACTIVE";
  const kindRows: Array<{ kind: BusinessKind; status: string }> = [];
  if (parent && hub?.product) kindRows.push({ kind: "PRODUCT", status: hub.product.status });
  if (parent && hub?.inputs) kindRows.push({ kind: "INPUTS", status: hub.inputs.status });
  const visibleApplications = applications;
  const hasProductChild = productActive;
  const hasInputsChild = inputsActive;
  const { data: incomingProduct = [], isLoading: incomingProductLoading } =
    useIncomingMarketplaceRequests(hasProductChild, "PRODUCT", "PRODUCT");
  const { data: incomingInputs = [], isLoading: incomingInputsLoading } =
    useIncomingMarketplaceRequests(hasInputsChild, "PRODUCT", "INPUTS");
  const incomingLoading = incomingProductLoading || incomingInputsLoading;
  const { data: incomingProductInquiries = [], isLoading: productInquiryLoading } =
    useIncomingMarketplaceRequests(hasProductChild, "PRICE_INQUIRY", "PRODUCT");
  const { data: incomingInputsInquiries = [], isLoading: inputsInquiryLoading } =
    useIncomingMarketplaceRequests(hasInputsChild, "PRICE_INQUIRY", "INPUTS");
  const inquiriesLoading = productInquiryLoading || inputsInquiryLoading;

  const [proposalSheet, setProposalSheet] = useState<{
    requestId: number;
    title: string;
    remainingQuantity?: number | string | null;
    unit?: PriceUnit | null;
    stack?: BusinessKind;
  } | null>(null);
  const [featuredOpen, setFeaturedOpen] = useState(false);

  const isLoading = appsLoading || bizLoading;
  // Hidden for now — drone / combine equipment count
  // const totalEquipment = businesses.reduce((sum, b) => sum + (b.equipmentCount ?? 0), 0);

  const blockedKinds = useMemo(() => {
    const blocked = new Set<BusinessKind>();
    for (const app of applications) {
      const kind = (app.kind ?? "PRODUCT") as BusinessKind;
      if (app.status === "PENDING" || app.status === "APPROVED" || app.status === "DRAFT") {
        blocked.add(kind);
      }
    }
    if (hub?.product) blocked.add("PRODUCT");
    if (hub?.inputs) blocked.add("INPUTS");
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
      <div className="mx-auto min-h-dvh max-w-md space-y-4 bg-background px-4 py-5" dir="rtl">
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <MobileTabBarWithSuspense />
      </div>
    );
  }

  if (visibleApplications.length === 0 && kindRows.length === 0) {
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
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
      <PageHeader title="کسب‌وکارهای من" onBack={goBack} />

      <div className="space-y-6 px-4 py-5">
        <div className="flex items-stretch border-b border-border pb-4">
          <StatCell label="کسب‌وکار" value={kindRows.length} />
          <div className="w-px self-stretch bg-border" aria-hidden />
          <StatCell label="نوع فعالیت" value={kindRows.filter((row) => row.status === "ACTIVE").length} />
          {/* Hidden for now — drone / combine
          <div className="w-px self-stretch bg-border" aria-hidden />
          <StatCell label="ماشین" value={totalEquipment} />
          */}
        </div>

        {kindRows.length > 0 && parent ? (
          <MenuSection title="کسب‌وکارهای من">
            {kindRows.map((row) => (
              <BusinessKindRow
                key={row.kind}
                kind={row.kind}
                status={row.status}
                business={parent}
                tradeName={resolveKindTradeName(
                  parent.name,
                  row.kind === "PRODUCT" ? hub?.product : hub?.inputs,
                )}
              />
            ))}
          </MenuSection>
        ) : null}

        {parent?.id ? (
          <MenuSection title="اعتبار تأمین‌کننده">
            <div className="px-3 py-3">
              <SupplierTrustHub
                businessId={parent.id}
                trustLevel={parent.trustLevel}
                onOpenSpecialty={() =>
                  router.push(`/profile/business/${parent.id}/complete`)
                }
                onOpenFeatured={() => setFeaturedOpen(true)}
              />
            </div>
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
          <MenuSection title="درخواست جدید">
            {availableApplyOptions.map((option) => (
              <MenuRow
                key={option.category}
                icon={option.icon}
                title={option.title}
                subtitle={option.subtitle}
                href={option.href}
              />
            ))}
          </MenuSection>
        ) : null}

        {hasProductChild ? (
          <section className="space-y-2">
            <div className="flex items-end justify-between gap-2 px-1">
              <div>
                <h3 className="text-[11px] font-semibold text-muted-foreground">استعلام قیمت محصول</h3>
                <p className="mt-0.5 text-[11px] text-muted-foreground/80">
                  خریداران درباره قیمت محصولات شما پرسیده‌اند
                </p>
              </div>
              <Link
                href="/chats?tab=inquiries"
                className="shrink-0 text-[11px] font-semibold text-primary"
              >
                همه
              </Link>
            </div>
            {inquiriesLoading ? (
              <Skeleton className="h-28 w-full rounded-2xl" />
            ) : null}
            {!inquiriesLoading && incomingProductInquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-6 text-center text-[12px] text-muted-foreground">
                هنوز استعلامی روی محصولات شما نیست.
              </div>
            ) : null}
            <div className="space-y-2.5">
              {incomingProductInquiries.slice(0, 4).map((request) => (
                <MarketplaceRequestCard
                  key={request.id}
                  request={request}
                  href={`/profile/requests/${request.id}?from=business&source=inquiry&stack=PRODUCT`}
                  mode="inquiry-received"
                  unread={Boolean(request.supplierUnread)}
                />
              ))}
            </div>
          </section>
        ) : null}

        {hasInputsChild ? (
          <section className="space-y-2">
            <div className="px-1">
              <h3 className="text-[11px] font-semibold text-muted-foreground">استعلام قیمت نهاده</h3>
              <p className="mt-0.5 text-[11px] text-muted-foreground/80">
                خریداران درباره قیمت نهاده‌های شما پرسیده‌اند
              </p>
            </div>
            {inquiriesLoading ? (
              <Skeleton className="h-28 w-full rounded-2xl" />
            ) : null}
            {!inquiriesLoading && incomingInputsInquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-6 text-center text-[12px] text-muted-foreground">
                هنوز استعلامی روی نهاده‌های شما نیست.
              </div>
            ) : null}
            <div className="space-y-2.5">
              {incomingInputsInquiries.slice(0, 4).map((request) => (
                <MarketplaceRequestCard
                  key={request.id}
                  request={request}
                  href={`/profile/requests/${request.id}?from=business&source=inquiry&stack=INPUTS`}
                  mode="inquiry-received"
                  unread={Boolean(request.supplierUnread)}
                />
              ))}
            </div>
          </section>
        ) : null}

        {hasProductChild ? (
          <IncomingRfpSection
            title="درخواست‌های ورودی محصول"
            hint="نیاز خریداران را ببینید و پیشنهاد قیمت بدهید"
            requests={incomingProduct}
            loading={incomingLoading}
            onOpenDetails={(request) =>
              router.push(`/profile/requests/${request.id}?from=business&stack=PRODUCT`)
            }
            onPropose={(request) =>
              setProposalSheet({
                requestId: request.id,
                title: request.title,
                remainingQuantity: request.remainingQuantity,
                unit: request.unit,
                stack: "PRODUCT",
              })
            }
          />
        ) : null}

        {hasInputsChild ? (
          <IncomingRfpSection
            title="درخواست‌های ورودی نهاده"
            hint="نیاز خریداران نهاده را ببینید و پیشنهاد قیمت بدهید"
            requests={incomingInputs}
            loading={incomingLoading}
            onOpenDetails={(request) =>
              router.push(`/profile/requests/${request.id}?from=business&stack=INPUTS`)
            }
            onPropose={(request) =>
              setProposalSheet({
                requestId: request.id,
                title: request.title,
                remainingQuantity: request.remainingQuantity,
                unit: request.unit,
                stack: "INPUTS",
              })
            }
          />
        ) : null}

        {(hasProductChild || hasInputsChild) ? (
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

      {proposalSheet ? (
        <CreateProposalSheet
          open
          onOpenChange={(open) => !open && setProposalSheet(null)}
          requestId={proposalSheet.requestId}
          requestTitle={proposalSheet.title}
          businesses={parent ? [parent] : []}
          remainingQuantity={proposalSheet.remainingQuantity}
          unit={proposalSheet.unit}
          stack={proposalSheet.stack}
        />
      ) : null}

      {parent?.id ? (
        <FeaturedRequestSheet
          open={featuredOpen}
          onOpenChange={setFeaturedOpen}
          businessId={parent.id}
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

const IncomingRfpSection = ({
  title,
  hint,
  requests,
  loading,
  onOpenDetails,
  onPropose,
}: {
  title: string;
  hint: string;
  requests: MarketplaceRequest[];
  loading: boolean;
  onOpenDetails: (request: MarketplaceRequest) => void;
  onPropose: (request: MarketplaceRequest) => void;
}) => (
  <section className="space-y-2">
    <div className="px-1">
      <h3 className="text-[11px] font-semibold text-muted-foreground">{title}</h3>
      <p className="mt-0.5 text-[11px] text-muted-foreground/80">{hint}</p>
    </div>
    {loading ? <Skeleton className="h-32 w-full rounded-2xl" /> : null}
    {!loading && requests.length === 0 ? (
      <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-6 text-center text-[12px] text-muted-foreground">
        هنوز درخواست تأییدشده‌ای برای این نقش نیست.
      </div>
    ) : null}
    <div className="space-y-2.5">
      {requests.map((request) => (
        <MarketplaceRequestCard
          key={request.id}
          request={request}
          href={`/profile/requests/${request.id}`}
          mode="incoming"
          onOpenDetails={() => onOpenDetails(request)}
          onPropose={() => onPropose(request)}
        />
      ))}
    </div>
  </section>
);

const BusinessKindRow = ({
  kind,
  status,
  business,
  tradeName,
}: {
  kind: BusinessKind;
  status: string;
  business: BusinessProfile;
  tradeName: string;
}) => {
  const location = [business.cityName, business.provinceName].filter(Boolean).join("، ");

  return (
    <div className="flex items-center gap-1 rounded-xl px-1 py-1">
      <Link
        href={buildBusinessManageHref(business.id, kind)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Store size={18} />
        </span>
        <div className="min-w-0 flex-1 text-right">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold">
              {tradeName}
            </span>
            <BusinessStatusBadge status={status} />
          </div>
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
            {BUSINESS_KIND_LABELS[kind]}
            {location ? ` · ${location}` : ""}
          </span>
        </div>
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
      </Link>
      {business.slug ? (
        <Link
          href={buildBusinessPublicHref(business.slug, kind)}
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
  const kind = (application.kind ?? "PRODUCT") as "PRODUCT" | "INPUTS";
  const canResubmit =
    application.status === "REJECTED" ||
    application.status === "CHANGES_REQUESTED" ||
    application.status === "DRAFT";
  const href = canResubmit
    ? `/suppliers/apply?kind=${kind}&applicationId=${application.id}`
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
          application.status === "CHANGES_REQUESTED" && "bg-orange-50 text-orange-700",
          application.status === "DRAFT" && "bg-muted text-muted-foreground",
        )}
      >
        <ClipboardList size={18} />
      </span>
      <div className="min-w-0 flex-1 text-right">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <span className="text-[13px] font-semibold">
            {BUSINESS_KIND_LABELS[kind]}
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
