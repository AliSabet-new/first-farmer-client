"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Clock3,
  Globe2,
  Instagram,
  MapPin,
  Phone,
  Radio,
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
  useServicePublicAvailability,
} from "@/features/service-providers/api/use-service-providers.api";
import { buildSpecialtySections } from "@/features/service-providers/browse/service-specialty-display";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import { ServiceInquirySheet } from "@/features/service-providers/components/service-inquiry-sheet.view";
import {
  type JalaliYmd,
} from "@/features/service-providers/components/service-calendar.utils";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  PROFILE_SERVICE_PATH,
  SERVICE_PROVIDERS_HUB_PATH,
  serviceManagePath,
  serviceProviderPublicPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

type ServiceProviderPublicPageViewProps = {
  slug: string;
};

type TabId = "availability" | "about" | "contact";

const SURFACE = "#f6f8f6";
const CARD =
  "rounded-2xl bg-white/90 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]";

const faNumber = (value: number) => value.toLocaleString("fa-IR");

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
  const router = useRouter();
  const goBack = useNavigateBack(SERVICE_PROVIDERS_HUB_PATH);
  const { data, isLoading, isError } = useServiceProviderBySlug(slug);
  const { data: provinces = [] } = useProvinces();
  const { data: profile } = useProfile();
  const { data: hub } = useMyBusinessHub(Boolean(profile?.id));
  const isAuthenticated = useIsAuthenticated();
  const [activeTab, setActiveTab] = useState<TabId>("availability");
  const [rangeFrom, setRangeFrom] = useState<JalaliYmd | null>(null);
  const [rangeTo, setRangeTo] = useState<JalaliYmd | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryFrom, setInquiryFrom] = useState<JalaliYmd | null>(null);
  const [inquiryTo, setInquiryTo] = useState<JalaliYmd | null>(null);
  const [titleNode, setTitleNode] = useState<HTMLHeadingElement | null>(null);
  const [isTitleHidden, setIsTitleHidden] = useState(false);

  const serviceProfileId = data?.serviceProfileId ?? data?.id ?? 0;
  const hasEmbeddedWindows = Array.isArray(data?.freeWindows);
  const availabilityQuery = useServicePublicAvailability(
    serviceProfileId,
    undefined,
    Boolean(data) && !hasEmbeddedWindows && serviceProfileId > 0,
  );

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
  const [inquiryCategory, setInquiryCategory] = useState<ServiceCategoryPhase0 | null>(null);
  const primaryCategory: ServiceCategoryPhase0 | null =
    inquiryCategory ?? categories[0] ?? null;

  const freeWindows = hasEmbeddedWindows
    ? (data?.freeWindows ?? [])
    : (availabilityQuery.data?.data ?? []);
  const activeOutage = hasEmbeddedWindows
    ? (data?.activeOutage ?? null)
    : (availabilityQuery.data?.activeOutage ?? data?.activeOutage ?? null);
  const outages = useMemo(() => {
    const embedded = data?.outages;
    const fromQuery = availabilityQuery.data?.outages;
    if (hasEmbeddedWindows && Array.isArray(embedded) && embedded.length > 0) {
      return embedded;
    }
    if (Array.isArray(fromQuery) && fromQuery.length > 0) return fromQuery;
    return activeOutage ? [activeOutage] : [];
  }, [
    activeOutage,
    availabilityQuery.data?.outages,
    data?.outages,
    hasEmbeddedWindows,
  ]);

  const openInquiry = (opts?: { from?: JalaliYmd; to?: JalaliYmd }) => {
    if (!data || serviceProfileId <= 0) return;
    const returnPath = serviceProviderPublicPath(data.slug);
    if (!isAuthenticated) {
      window.location.assign(
        withReturnQuery("/auth/signin", `${returnPath}?inquire=1`),
      );
      return;
    }
    setInquiryFrom(opts?.from ?? null);
    setInquiryTo(opts?.to ?? null);
    setInquiryOpen(true);
  };

  const openPublicRequest = () => {
    if (!primaryCategory) return;
    const href = serviceRequestPath(primaryCategory, {
      kind: "OPEN_REQUEST",
      title: `درخواست عمومی ${SERVICE_CATEGORY_CONFIG[primaryCategory].shortLabelFa}`,
    });
    if (!isAuthenticated) {
      window.location.assign(withReturnQuery("/auth/signin", href));
      return;
    }
    router.push(href);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!data || !isAuthenticated || serviceProfileId <= 0) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("inquire") !== "1") return;
    setInquiryOpen(true);
    params.delete("inquire");
    const qs = params.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    window.history.replaceState({}, "", next);
  }, [data, isAuthenticated, serviceProfileId]);

  const handleRangeChange = (from: JalaliYmd | null, to: JalaliYmd | null) => {
    setRangeFrom(from);
    setRangeTo(to);
  };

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

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "availability", label: "تقویم" },
    { id: "about", label: "درباره" },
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
                <h1
                  ref={setTitleNode}
                  className="truncate text-[1.05rem] font-bold tracking-tight"
                >
                  {displayName}
                </h1>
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
                    {data.presenceSharingEnabled ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-semibold text-sky-800">
                        <Radio className="size-3" />
                        حضور زنده
                      </span>
                    ) : null}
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
          {activeTab === "availability" ? (
            <section className="space-y-3">
              <SectionHeading
                title="تقویم خدمت"
                subtitle="روزهای کار، مسدود و خرابی مشخص‌اند. بقیه روزها خالی‌اند — بازه ترجیحی را انتخاب کنید حتی اگر الان مشغول باشد"
              />
              {categories.length > 1 ? (
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((id) => {
                    const active = primaryCategory === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setInquiryCategory(id)}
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

              {activeOutage ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[12px] leading-6 text-rose-900">
                  <p className="font-bold">اعلام خرابی / توقف موقت</p>
                  {activeOutage.reason ? (
                    <p className="mt-1 text-rose-800/90">{activeOutage.reason}</p>
                  ) : null}
                </div>
              ) : null}

              <div className={cn(CARD, "overflow-hidden p-2.5")}>
                {availabilityQuery.isLoading && !hasEmbeddedWindows ? (
                  <Skeleton className="h-72 w-full rounded-2xl" />
                ) : (
                  <ServiceAvailabilityCalendar
                    mode="display"
                    slots={freeWindows}
                    outages={outages}
                    selectedFrom={rangeFrom}
                    selectedTo={rangeTo}
                    onRangeChange={handleRangeChange}
                  />
                )}
              </div>

              {rangeFrom && !rangeTo ? (
                <p className="rounded-2xl border border-dashed border-black/10 bg-white/70 px-3 py-2.5 text-center text-[12px] text-muted-foreground">
                  روز پایان را هم انتخاب کنید — یا دوباره همان روز را بزنید
                </p>
              ) : null}
              {rangeFrom && rangeTo ? (
                <p className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-center text-[12px] text-emerald-900">
                  تاریخ انتخاب شد. «ارسال استعلام» را بزنید.
                </p>
              ) : null}
            </section>
          ) : null}

          {activeTab === "about" ? (
            <section className="space-y-3">
              <SectionHeading title="درباره خدمات‌دهنده" />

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
                data.defaultServiceRadiusKm != null ||
                data.coverageNotes) && (
                <div className={cn(CARD, "p-4")}>
                  <h4 className="mb-3 text-[13px] font-bold">محدوده خدمت</h4>
                  {data.coverageNationwide ? (
                    <p className="text-[13px] font-semibold text-emerald-800">
                      پوشش سراسری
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
                  {data.defaultServiceRadiusKm != null ? (
                    <p className="mt-2 text-[12px] text-muted-foreground">
                      شعاع تقریبی خدمت:{" "}
                      {faNumber(Number(data.defaultServiceRadiusKm))} کیلومتر
                    </p>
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

          {activeTab === "contact" ? (
            <section>
              <SectionHeading
                title="راه‌های ارتباطی"
                subtitle="برای هماهنگی مستقیم با خدمات‌دهنده"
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
      </main>

      {isOwner ? (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-black/[0.04] bg-[#f6f8f6]/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
          <Button asChild variant="outline" className="h-11 w-full rounded-xl">
            <Link href={ownerManageHref}>مدیریت این خدمت</Link>
          </Button>
        </footer>
      ) : (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-black/[0.04] bg-white/95 px-3 py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(18,53,31,0.06)] backdrop-blur-xl">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="h-12 rounded-2xl border-emerald-200 text-[12px] font-bold text-emerald-900"
              disabled={!primaryCategory}
              onClick={openPublicRequest}
            >
              درخواست عمومی
            </Button>
            <Button
              className="h-12 rounded-2xl bg-emerald-700 text-[12px] font-extrabold shadow-[0_8px_20px_rgba(0,106,55,0.2)] hover:bg-emerald-800"
              disabled={!primaryCategory}
              onClick={() =>
                openInquiry({
                  from: rangeFrom ?? undefined,
                  to: rangeTo ?? undefined,
                })
              }
            >
              ارسال استعلام
            </Button>
          </div>
        </footer>
      )}

      {primaryCategory ? (
        <ServiceInquirySheet
          open={inquiryOpen}
          onOpenChange={setInquiryOpen}
          category={primaryCategory}
          serviceProfileId={serviceProfileId}
          providerName={displayName}
          returnPath={serviceProviderPublicPath(data.slug)}
          initialFrom={inquiryFrom}
          initialTo={inquiryTo}
        />
      ) : null}
    </div>
  );
};
