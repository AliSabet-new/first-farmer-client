"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  BadgeCheck,
  Clock3,
  Globe2,
  Instagram,
  MapPin,
  Package,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";

import { Image } from "@/components/app-image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useProvinces } from "@/features/ads/api/use-locations.api";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { BusinessMediaHero } from "@/features/businesses/components/business-media-hero.view";
import {
  encodeExternalHref,
  toInstagramUrl,
  toTelegramUrl,
  toWebsiteUrl,
} from "@/features/businesses/utils/contact-link.utils";
import {
  useServiceProviderBySlug,
} from "@/features/service-providers/api/use-service-providers.api";
import { greenhousePhotoForCrop } from "@/features/service-providers/browse/greenhouse-photos";
import {
  buildSpecialtySections,
  greenhouseSpecialtySentence,
  readGreenhouseCrops,
} from "@/features/service-providers/browse/service-specialty-display";
import { GreenhouseRequestTypeSheet } from "@/features/service-providers/greenhouse/greenhouse-request-type-sheet.view";
import {
  formatGreenhousePrice,
  greenhouseOfferStatusLabel,
  greenhouseUnitLabel,
  resolveGreenhouseOfferStatus,
} from "@/features/service-providers/greenhouse/greenhouse-ux";
import { ServiceProviderReviewsPanel } from "@/features/service-providers/browse/service-provider-reviews.view";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  PROFILE_SERVICE_PATH,
  SERVICE_PROVIDERS_HUB_PATH,
  serviceManagePath,
  serviceMapLockedRequestPath,
  serviceProviderPublicPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { ListingReportDrawer } from "@/features/reports/components/listing-report-drawer.view";
import { ReportEntityLinks } from "@/features/reports/components/report-entity-links.view";
import { useReportDrawer } from "@/features/reports/hooks/use-listing-report-drawer";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

type ServiceProviderPublicPageViewProps = {
  slug: string;
};

type TabId = "about" | "products" | "reviews" | "contact";

const SURFACE = "#f6f8f6";
const CARD =
  "rounded-2xl bg-white/90 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]";

const faNumber = (value: number) => value.toLocaleString("fa-IR");

const nurseryUnitLabel = (unit: string) => greenhouseUnitLabel(unit) || "نشا";

const plantKindLabel = (kind: string) =>
  kind === "SAPLING" ? "نهال" : kind === "POTTED_PLANT" ? "بوته" : "نشا";

const SectionHeading = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) => (
  <div className="mb-3 px-0.5">
    <h3 className="text-[15px] font-bold tracking-tight text-[#152219]">
      {title}
    </h3>
    {subtitle ? (
      <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
        {subtitle}
      </p>
    ) : null}
  </div>
);

const toWhatsAppHref = (phone?: string | null) => {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (!digits) return null;
  const normalized = digits.startsWith("0")
    ? `98${digits.slice(1)}`
    : digits.startsWith("98")
      ? digits
      : digits;
  return `https://wa.me/${normalized}`;
};

const ProductDetailMap = dynamic(
  () =>
    import("@/features/products/components/product-detail/product-detail-map.view").then(
      (mod) => mod.ProductDetailMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[180px] animate-pulse rounded-xl bg-slate-100" />
    ),
  },
);

const ContactRow = ({
  href,
  icon,
  label,
  external,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  external?: boolean;
}) => (
  <a
    href={href}
    {...(external
      ? { target: "_blank", rel: "noreferrer" as const }
      : undefined)}
    className="flex items-center gap-3 rounded-xl bg-[#edf3eb] px-3 py-2.5 text-[13px] font-semibold text-[#152219] transition hover:bg-[#e4ece2]"
  >
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
      {icon}
    </span>
    <span className="min-w-0 truncate" dir="ltr">
      {label}
    </span>
  </a>
);

export const ServiceProviderPublicPageView = ({
  slug,
}: ServiceProviderPublicPageViewProps) => {
  const goBack = useNavigateBack(SERVICE_PROVIDERS_HUB_PATH);
  const { data, isLoading, isError } = useServiceProviderBySlug(slug);
  const { data: provinces = [] } = useProvinces();
  const { data: profile } = useProfile();
  const { data: hub } = useMyBusinessHub(Boolean(profile?.id));
  const isAuthenticated = useIsAuthenticated();
  const report = useReportDrawer({
    entityType: "SERVICE_PROFILE",
    entityId: data?.serviceProfileId ?? data?.id ?? 0,
    detailPath: serviceProviderPublicPath(slug),
  });
  const [selectedTab, setSelectedTab] = useState<{
    slug: string;
    tab: TabId;
  } | null>(null);
  const [titleNode, setTitleNode] = useState<HTMLHeadingElement | null>(null);
  const [isTitleHidden, setIsTitleHidden] = useState(false);
  const [needSheetOpen, setNeedSheetOpen] = useState(false);

  const serviceProfileId = data?.serviceProfileId ?? data?.id ?? 0;

  const provinceNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const province of provinces) {
      map.set(province.id, province.name);
    }
    return map;
  }, [provinces]);

  useEffect(() => {
    if (!titleNode) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsTitleHidden(!entry.isIntersecting),
      { rootMargin: "-52px 0px 0px 0px", threshold: 1 },
    );
    observer.observe(titleNode);
    return () => observer.disconnect();
  }, [titleNode]);

  const categories = useMemo(
    () => (data?.categories ?? []).filter(isServiceCategoryPhase0),
    [data?.categories],
  );
  const defaultTab: TabId = categories.includes("GREENHOUSE")
    ? "products"
    : "about";
  const activeTab =
    selectedTab?.slug === slug ? selectedTab.tab : defaultTab;
  const setActiveTab = (tab: TabId) => setSelectedTab({ slug, tab });
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategoryPhase0 | null>(null);
  const primaryCategory: ServiceCategoryPhase0 | null =
    selectedCategory ?? categories[0] ?? null;

  const isVerified = (data?.trustLevel ?? 1) >= 2;

  const requestHref = useMemo(() => {
    if (!data || !primaryCategory || serviceProfileId <= 0) return null;
    if (!isVerified) return null;
    const name = data.displayName?.trim() || data.name?.trim() || null;
    const categoryConfig = SERVICE_CATEGORY_CONFIG[primaryCategory];
    if (categoryConfig.locationPolicy === "LIVE") {
      return serviceMapLockedRequestPath(primaryCategory, {
        serviceProfileId,
        providerName: name,
      });
    }
    return serviceRequestPath(primaryCategory, {
      targetServiceProfileId: serviceProfileId,
      providerName: name,
    });
  }, [data, isVerified, primaryCategory, serviceProfileId]);

  const navigateToRequest = (href: string) => {
    if (!isAuthenticated) {
      window.location.assign(withReturnQuery("/auth/signin", href));
      return;
    }
    window.location.assign(href);
  };

  const openRequest = () => {
    if (!requestHref) return;
    if (primaryCategory === "GREENHOUSE") {
      setNeedSheetOpen(true);
      return;
    }
    navigateToRequest(requestHref);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!data || !requestHref) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("inquire") !== "1" && params.get("request") !== "1") return;
    params.delete("inquire");
    params.delete("request");
    const qs = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${qs ? `?${qs}` : ""}`,
    );
    if (primaryCategory === "GREENHOUSE") {
      setNeedSheetOpen(true);
      return;
    }
    if (!isAuthenticated) return;
    window.location.assign(requestHref);
  }, [data, isAuthenticated, primaryCategory, requestHref]);

  if (isLoading) {
    return (
      <div
        className="mx-auto max-w-md space-y-3 bg-[#f6f8f6] p-4"
        dir="rtl"
      >
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-10 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        className="mx-auto max-w-md bg-[#f6f8f6] p-6 text-center text-sm text-muted-foreground"
        dir="rtl"
      >
        خدمات‌دهنده یافت نشد.
        <div className="mt-4 flex justify-center">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={SERVICE_PROVIDERS_HUB_PATH}>بازگشت</Link>
          </Button>
        </div>
      </div>
    );
  }

  const displayName = data.displayName?.trim() || data.name;
  const cover =
    resolveStorageUrl(data.media?.coverUrl ?? data.coverUrl) ?? null;
  const logo = resolveStorageUrl(data.media?.logoUrl ?? data.logoUrl) ?? null;
  const galleryUrls = (
    data.media?.galleryUrls ??
    data.media?.gallery?.map((item) => item.url) ??
    []
  )
    .map((url) => resolveStorageUrl(url))
    .filter(Boolean) as string[];
  const location =
    data.locationLabel ||
    [data.cityName, data.provinceName].filter(Boolean).join("، ");
  const lat =
    data.latitude != null && data.latitude !== ""
      ? Number(data.latitude)
      : null;
  const lng =
    data.longitude != null && data.longitude !== ""
      ? Number(data.longitude)
      : null;
  const hasMap =
    lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng);

  const specialtySections = buildSpecialtySections(
    categories,
    data.specialtyPayload,
  );
  const coverageProvinceNames = (data.coverageProvinceIds ?? [])
    .map((id) => provinceNameById.get(id))
    .filter(Boolean) as string[];

  const phone = data.contactPhone?.trim() || null;
  const whatsappHref = toWhatsAppHref(data.whatsappPhone || data.contactPhone);
  const websiteHref = toWebsiteUrl(data.websiteUrl);
  const instagramHref = toInstagramUrl(data.instagramUrl);
  const telegramHref = toTelegramUrl(data.telegramUrl);
  const hasContact =
    Boolean(phone) ||
    Boolean(whatsappHref) ||
    Boolean(websiteHref) ||
    Boolean(instagramHref) ||
    Boolean(telegramHref);

  const myService = hub?.service ?? null;
  const myServiceId =
    (myService as { id?: number; serviceProfileId?: number } | null)
      ?.serviceProfileId ??
    (myService as { id?: number } | null)?.id ??
    myService?.businessId ??
    null;
  const isOwner =
    myService != null &&
    (myService.slug === data.slug ||
      myServiceId === serviceProfileId ||
      myServiceId === data.id);

  const ownerManageHref = primaryCategory
    ? serviceManagePath(primaryCategory)
    : PROFILE_SERVICE_PATH;

  const isGreenhouse = categories.includes("GREENHOUSE");
  const greenhouseCrops = readGreenhouseCrops(data.specialtyPayload);
  const greenhouseSpecialty = greenhouseSpecialtySentence(greenhouseCrops);
  const tabs: Array<{ id: TabId; label: string }> = isGreenhouse
    ? [
        { id: "products", label: "خدمات" },
        { id: "about", label: "درباره" },
        { id: "reviews", label: "نظرات" },
        { id: "contact", label: "ارتباط" },
      ]
    : [
        { id: "about", label: "درباره" },
        { id: "reviews", label: "نظرات" },
        { id: "contact", label: "ارتباط" },
      ];

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md pb-28 text-foreground"
      style={{ backgroundColor: SURFACE }}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={isTitleHidden ? displayName : undefined}
        onBack={goBack}
        centerTitle
        borderClassName="border-black/[0.04]"
        className="bg-[#f6f8f6]/95"
      />

      <main className={MOBILE_FIXED_HEADER_PT}>
        <section className="px-4 pb-3 pt-4">
          <div className={cn(CARD, "p-3.5")}>
            <div className="flex items-center gap-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-emerald-100 shadow-[0_8px_20px_rgba(15,40,20,0.1)] ring-[3px] ring-white">
                {logo ? (
                  <Image
                    src={logo}
                    alt={displayName}
                    fill
                    unoptimized
                    aboveFold
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-base font-bold text-emerald-800">
                    {displayName.trim().charAt(0) || "خ"}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <h1
                    ref={setTitleNode}
                    className="truncate text-[1.05rem] font-bold tracking-tight"
                  >
                    {displayName}
                  </h1>
                  {isVerified ? (
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                      <BadgeCheck className="size-3" />
                      {isGreenhouse ? "هویت تأیید شده" : "تأیید شده"}
                    </span>
                  ) : null}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
                  {location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3 opacity-70" />
                      {location}
                    </span>
                  ) : null}
                  {data.yearsOfExperience != null ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3 opacity-70" />
                      {faNumber(Number(data.yearsOfExperience))} سال سابقه
                    </span>
                  ) : null}
                </div>
                {phone ? (
                  <a
                    href={`tel:${phone}`}
                    className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-800"
                    dir="ltr"
                  >
                    <Phone className="size-3.5 shrink-0" />
                    {phone}
                  </a>
                ) : null}
                {categories.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {categories.map((id) => (
                      <span
                        key={id}
                        className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-800"
                      >
                        {SERVICE_CATEGORY_CONFIG[id].shortLabelFa}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <nav className="sticky top-[53px] z-30 px-4 pb-2 pt-1 backdrop-blur-sm">
          <div className="flex gap-1 rounded-2xl bg-black/[0.04] p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex h-10 min-w-0 flex-1 items-center justify-center rounded-xl px-2 text-[12px] font-semibold transition",
                  activeTab === tab.id
                    ? "bg-white text-foreground shadow-sm ring-1 ring-black/[0.04]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="space-y-4 px-4 pb-6 pt-2">
          {activeTab === "about" ? (
            <section className="space-y-3">
              <SectionHeading
                title={isGreenhouse ? "درباره گلخانه" : "درباره خدمات‌دهنده"}
                subtitle={
                  isGreenhouse
                    ? "نوع فعالیت، امکانات و سابقه این گلخانه"
                    : "زمان ترجیحی را هنگام درخواست پیشنهاد می‌دهید؛ برنامه کاری خدمات‌دهنده خصوصی است."
                }
              />

              {categories.length > 1 ? (
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((id) => {
                    const active = primaryCategory === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedCategory(id)}
                        className={cn(
                          "rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                          active
                            ? "bg-emerald-700 text-white"
                            : "bg-emerald-50 text-emerald-800",
                        )}
                      >
                        {SERVICE_CATEGORY_CONFIG[id].shortLabelFa}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              <div className={cn(CARD, "overflow-hidden p-0")}>
                <BusinessMediaHero
                  coverUrl={cover}
                  galleryUrls={galleryUrls}
                  video={data.media?.video ?? null}
                  className="rounded-none border-0"
                />
                {data.description ? (
                  <p className="whitespace-pre-wrap px-4 py-4 text-[13px] leading-7 text-foreground/85">
                    {data.description}
                  </p>
                ) : (
                  <p className="px-4 py-4 text-[12px] text-muted-foreground">
                    توضیحاتی ثبت نشده است.
                  </p>
                )}
              </div>

              {isGreenhouse && greenhouseSpecialty ? (
                <div className={cn(CARD, "space-y-2 p-4")}>
                  <p className="text-[13px] font-bold">تخصص</p>
                  <p className="text-[12px] leading-6 text-[#3d4a3e]">
                    {greenhouseSpecialty}
                  </p>
                  {greenhouseCrops.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {greenhouseCrops.map((crop) => (
                        <span
                          key={crop}
                          className="rounded-full bg-[#edf3eb] px-2.5 py-1 text-[11px] font-medium"
                        >
                          {crop}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {specialtySections.map((section) => (
                <div key={section.category} className={cn(CARD, "p-4")}>
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="size-4 text-emerald-700" />
                    <h4 className="text-[13px] font-bold">{section.title}</h4>
                  </div>
                  {section.chips.length > 0 ? (
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {section.chips.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {section.facts.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {section.facts.map((fact) => (
                        <div
                          key={`${fact.label}-${fact.value}`}
                          className="rounded-xl bg-[#edf3eb] px-3 py-2.5"
                        >
                          <p className="text-[10px] text-muted-foreground">
                            {fact.label}
                          </p>
                          <p className="mt-0.5 text-[12px] font-semibold leading-5">
                            {fact.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {section.notes.map((note) => (
                    <p
                      key={note}
                      className="mt-3 whitespace-pre-wrap text-[12px] leading-6 text-muted-foreground"
                    >
                      {note}
                    </p>
                  ))}
                </div>
              ))}

              {(data.coverageNationwide ||
                coverageProvinceNames.length > 0 ||
                data.coverageNotes) && (
                <div className={cn(CARD, "p-4")}>
                  <h4 className="mb-3 text-[13px] font-bold">
                    {isGreenhouse ? "محدوده ارسال" : "محدوده خدمت"}
                  </h4>
                  {data.coverageNationwide ? (
                    <p className="text-[13px] font-semibold text-emerald-800">
                      {isGreenhouse ? "ارسال سراسری" : "پوشش سراسری"}
                    </p>
                  ) : coverageProvinceNames.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {coverageProvinceNames.map((name) => (
                        <span
                          key={name}
                          className="rounded-full bg-[#edf3eb] px-2.5 py-1 text-[11px] font-medium"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {data.coverageNotes ? (
                    <p className="mt-2 whitespace-pre-wrap text-[12px] leading-6 text-muted-foreground">
                      {data.coverageNotes}
                    </p>
                  ) : null}
                </div>
              )}
            </section>
          ) : null}

          {activeTab === "products" && isGreenhouse ? (
            <section className="space-y-3">
              <SectionHeading
                title="خدمات گلخانه"
                subtitle="نشاهای آماده، سفارش تولید نشا، و فضای قابل اجاره."
              />
              {(data.greenhouse?.inventory.length ?? 0) === 0 &&
              (data.greenhouse?.capacity.length ?? 0) === 0 ? (
                <div className="rounded-3xl border border-dashed border-emerald-900/15 bg-white/70 px-5 py-10 text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Package className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-bold text-[#33423a]">
                    هنوز عرضه‌ای ثبت نشده
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#7a877e]">
                    می‌توانید نیازتان را ثبت کنید تا این گلخانه پیشنهاد قیمت بفرستد.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 items-stretch gap-2">
                  {data.greenhouse?.inventory.map((item) => {
                    const title = `${item.crop}${item.variety ? ` ${item.variety}` : ""}`;
                    const unitFa = nurseryUnitLabel(item.unit);
                    const amount = `${faNumber(Number(item.available))} ${unitFa}`;
                    const status = resolveGreenhouseOfferStatus({
                      kind: "inventory",
                      supplyMode: item.supplyMode,
                      listingStatus: item.listingStatus,
                      available: Number(item.available),
                    });
                    const statusLabel = greenhouseOfferStatusLabel(status);
                    const priceLabel = formatGreenhousePrice(
                      item.priceAmount != null ? Number(item.priceAmount) : null,
                      item.unit,
                    );
                    const metaBits = [
                      statusLabel,
                      item.containerLabel ||
                        (item.cellsPerTray
                          ? `${faNumber(item.cellsPerTray)} سلولی`
                          : null),
                      item.stage === "READY_FOR_TRANSPLANT"
                        ? "مناسب انتقال"
                        : null,
                    ].filter(Boolean);
                    return (
                      <Link
                        key={`stock-${item.id}`}
                        href={serviceRequestPath("GREENHOUSE", {
                          targetServiceProfileId: data.id,
                          intent: "BUY_INVENTORY",
                          crop: item.crop,
                          variety: item.variety,
                          unit: item.unit,
                          inventoryId: item.id,
                          stock: item.supplyMode !== "SEED_TO_SEEDLING",
                          supply:
                            item.supplyMode === "SEED_TO_SEEDLING"
                              ? "SEED_TO_SEEDLING"
                              : null,
                        })}
                        className="flex min-w-0 flex-col overflow-hidden rounded-xl transition hover:opacity-95 active:scale-[0.99]"
                      >
                        <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]/80">
                          <Image
                            src={greenhousePhotoForCrop(title)}
                            alt=""
                            fill
                            className="object-cover"
                          />
                          <span className="absolute bottom-1.5 right-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                            {statusLabel}
                          </span>
                        </div>
                        <div className="min-w-0 space-y-0.5 px-1.5 pt-1.5 text-right">
                          <p className="truncate text-[10px] font-extrabold leading-4 tabular-nums text-primary">
                            {priceLabel}
                          </p>
                          <p className="line-clamp-1 text-[11px] font-semibold leading-4 text-[#1a1c1a]">
                            {title}
                          </p>
                          <p className="line-clamp-1 text-[10px] font-medium leading-4 text-[#6f7a6e]">
                            {amount}
                            {metaBits.length ? ` · ${metaBits.join(" · ")}` : ""}
                          </p>
                          <p className="truncate text-[9px] text-[#8a958b]">
                            {plantKindLabel(item.plantKind)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                  {data.greenhouse?.capacity.map((pool) => {
                    const isRent = pool.intent === "RENT_SPACE";
                    const status = resolveGreenhouseOfferStatus({
                      kind: "capacity",
                      poolStatus: pool.status,
                      available: Number(pool.available),
                    });
                    const statusLabel = isRent
                      ? "اجاره فضای گلخانه"
                      : greenhouseOfferStatusLabel(status);
                    const title = isRent
                      ? "اجاره فضای گلخانه"
                      : pool.crop
                        ? `سفارش تولید نشا ${pool.crop}`
                        : "سفارش تولید نشا";
                    const amount = isRent
                      ? `${faNumber(Number(pool.available))} متر`
                      : `${faNumber(Number(pool.available))} ${nurseryUnitLabel(pool.unit)}`;
                    return (
                      <Link
                        key={`pool-${pool.id}`}
                        href={serviceRequestPath("GREENHOUSE", {
                          targetServiceProfileId: data.id,
                          intent: isRent ? "RENT_SPACE" : "RESERVE_CAPACITY",
                          crop: pool.crop,
                          variety: pool.variety,
                          unit: pool.unit,
                          capacityId: pool.id,
                        })}
                        className="flex min-w-0 flex-col overflow-hidden rounded-xl transition hover:opacity-95 active:scale-[0.99]"
                      >
                        <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]/80">
                          <Image
                            src={greenhousePhotoForCrop(pool.crop ?? title)}
                            alt=""
                            fill
                            className="object-cover"
                          />
                          <span className="absolute bottom-1.5 right-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                            {statusLabel}
                          </span>
                        </div>
                        <div className="min-w-0 space-y-0.5 px-1.5 pt-1.5 text-right">
                          <p className="truncate text-[10px] font-extrabold leading-4 tabular-nums text-primary">
                            استعلام قیمت
                          </p>
                          <p className="line-clamp-1 text-[11px] font-semibold leading-4 text-[#1a1c1a]">
                            {title}
                          </p>
                          <p className="line-clamp-1 text-[10px] font-medium leading-4 text-[#6f7a6e]">
                            {isRent
                              ? `فضای قابل اجاره: ${amount}`
                              : `ظرفیت تولید: ${amount}`}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          ) : null}

          {activeTab === "reviews" ? (
            <ServiceProviderReviewsPanel
              slug={data.slug}
              returnPath={serviceProviderPublicPath(data.slug)}
              canSubmit={!isOwner}
              entityLabel={isGreenhouse ? "گلخانه" : "خدمات‌دهنده"}
            />
          ) : null}

          {activeTab === "contact" ? (
            <section>
              <SectionHeading
                title="راه‌های ارتباطی"
                subtitle={
                  isGreenhouse
                    ? "برای هماهنگی مستقیم با گلخانه"
                    : "برای هماهنگی مستقیم با خدمات‌دهنده"
                }
              />
              <div className={cn(CARD, "space-y-4 p-4")}>
                {hasMap ? (
                  <ProductDetailMap
                    latitude={lat!}
                    longitude={lng!}
                    showTitle={false}
                    previewHeight="180px"
                  />
                ) : null}

                <div className="space-y-2">
                  {phone ? (
                    <ContactRow
                      href={`tel:${phone}`}
                      icon={<Phone className="size-4" />}
                      label={phone}
                    />
                  ) : null}
                  {whatsappHref ? (
                    <ContactRow
                      href={encodeExternalHref(whatsappHref)}
                      icon={<Phone className="size-4 text-emerald-600" />}
                      label="واتساپ"
                      external
                    />
                  ) : null}
                  {instagramHref ? (
                    <ContactRow
                      href={encodeExternalHref(instagramHref)}
                      icon={<Instagram className="size-4 text-pink-600" />}
                      label="اینستاگرام"
                      external
                    />
                  ) : null}
                  {telegramHref ? (
                    <ContactRow
                      href={encodeExternalHref(telegramHref)}
                      icon={<Send className="size-4 text-sky-600" />}
                      label="تلگرام"
                      external
                    />
                  ) : null}
                  {websiteHref ? (
                    <ContactRow
                      href={encodeExternalHref(websiteHref)}
                      icon={<Globe2 className="size-4" />}
                      label="وب‌سایت"
                      external
                    />
                  ) : null}
                </div>

                {location || data.address ? (
                  <div className="flex items-start gap-3 border-t border-black/[0.04] pt-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                      <MapPin className="size-4" />
                    </span>
                    <span className="pt-1.5 text-sm font-medium leading-6">
                      {data.address || location}
                    </span>
                  </div>
                ) : !hasMap && !hasContact ? (
                  <p className="text-sm text-muted-foreground">
                    اطلاعات تماسی ثبت نشده است.
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}
        </div>

        {!isOwner && serviceProfileId > 0 ? (
          <div className="px-4 pb-4">
            <ReportEntityLinks onReport={report.open} />
          </div>
        ) : null}
      </main>

      {isOwner ? (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-black/[0.04] bg-[#f6f8f6]/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
          <Button asChild className="h-11 w-full rounded-xl">
            <Link href={ownerManageHref}>مدیریت</Link>
          </Button>
        </footer>
      ) : isVerified ? (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-black/[0.04] bg-white/95 px-3 py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(18,53,31,0.06)] backdrop-blur-xl">
          <Button
            className="h-12 w-full rounded-2xl bg-emerald-700 text-[13px] font-extrabold shadow-[0_8px_20px_rgba(0,106,55,0.2)] hover:bg-emerald-800"
            disabled={!requestHref}
            onClick={openRequest}
          >
            ثبت درخواست
          </Button>
        </footer>
      ) : (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-black/[0.04] bg-white/95 px-3 py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(18,53,31,0.06)] backdrop-blur-xl">
          <div className="rounded-2xl bg-amber-50 px-3 py-2.5 text-center text-[12px] font-semibold leading-5 text-amber-900">
            {isGreenhouse
              ? "هویت این گلخانه هنوز تأیید نشده و فعلاً امکان ثبت درخواست ندارد."
              : "این خدمات‌دهنده هنوز تأیید نشده و فعلاً امکان ثبت درخواست ندارد."}
          </div>
        </footer>
      )}

      {!isOwner ? (
        <ListingReportDrawer
          open={report.isOpen}
          onOpenChange={report.onOpenChange}
          body={report.body}
          onBodyChange={report.setBody}
          error={report.error}
          isPending={report.isPending}
          onSubmit={() => void report.submit()}
        />
      ) : null}

      {isGreenhouse && serviceProfileId > 0 ? (
        <GreenhouseRequestTypeSheet
          open={needSheetOpen}
          onOpenChange={setNeedSheetOpen}
          onPick={({ intent, supplyMode }) => {
            const name = data?.displayName?.trim() || data?.name?.trim() || null;
            const href = serviceRequestPath("GREENHOUSE", {
              targetServiceProfileId: serviceProfileId,
              providerName: name,
              intent,
              supply: supplyMode || null,
            });
            navigateToRequest(href);
          }}
        />
      ) : null}
    </div>
  );
};
