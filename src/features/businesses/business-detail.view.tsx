"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Image } from "@/components/app-image";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Boxes,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Heart,
  Globe2,
  Instagram,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Scale,
  Send,
  Sparkles,
  Star,
  Truck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { supplierListingBuyHref } from "@/features/businesses/api/listing-owner-path";
import {
  buildBusinessManageHref,
  buildBusinessPublicHref,
  buildSupplierListingDetailHref,
  businessKindCatalogPluralLabel,
  businessKindCatalogSingularLabel,
  businessKindFeedPath,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useFollowBusiness } from "@/features/business-follows/api/use-follow-business.api";
import { ListingReportDrawer } from "@/features/reports/components/listing-report-drawer.view";
import { ReportEntityLinks } from "@/features/reports/components/report-entity-links.view";
import { useReportDrawer } from "@/features/reports/hooks/use-listing-report-drawer";
import { useStartConversation } from "@/features/chat/api/use-chat-actions.api";
import {
  useBusinessBySlug,
  useBusinessEquipmentByBusiness,
  useBusinessReviewsByOwner,
  useCreateBusinessReview,
} from "@/features/businesses/api/use-business-by-slug.api";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { BusinessMediaHero } from "@/features/businesses/components/business-media-hero.view";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import type { BusinessCoworker } from "@/features/businesses/api/use-business-coworkers.api";
import { useBusinessCoworkers } from "@/features/businesses/api/use-business-coworkers.api";
import { ListingOwnerCard } from "@/features/follows/components/listing-owner-card.view";
import { resolveBusinessDisplayName } from "@/features/businesses/utils/business-display-name";
import {
  formatPrice,
  resolveSupplierListingAvailability,
  SUPPLIER_LISTING_AVAILABILITY_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { EquipmentRequestSheet } from "@/features/equipment/components/equipment-request-sheet.view";
import { PriceInquirySheet } from "@/features/marketplace/price-inquiry-sheet.view";
import { supplyRequestCopy } from "@/features/marketplace/components/supply-request-form.shared";
import {
  buildDirectSupplyRequestHref,
  normalizeBusinessProductToCardItem,
  type BusinessProductCardItem,
} from "@/features/businesses/utils/business-product-card.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { formatReviewUserName } from "@/features/products/api/product-reviews.utils";
import {
  SUPPLIER_COOPERATION_TYPE_LABELS,
  SUPPLIER_PAYMENT_TERM_LABELS,
  ALL_SUPPLIER_TRANSACTION_TYPE_LABELS,
  parseActivityScopes,
  splitActivityScopes,
  labelSupplierRoles,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  buildCategorySlugLabelMap,
  formatCatalogSlugLabels,
} from "@/features/businesses/utils/catalog-slug-label.utils";
import { encodeExternalHref } from "@/features/businesses/utils/contact-link.utils";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import { TRUST_LEVEL_SHORT } from "@/features/trust/trust.types";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { cn } from "@/lib/utils";
import { asStringList } from "@/lib/as-string-list";
import { formatSupplierLastActiveLabel } from "@/lib/format-relative-time";
import { toast } from "sonner";

export type BusinessDetailViewProps = {
  slug: string;
  kind?: BusinessKind;
};

type TabId = "products" | "about" | "reviews" | "contact";

const SURFACE = "#f3f7f2";
const CARD =
  "rounded-3xl border border-emerald-950/8 bg-white shadow-[0_10px_32px_rgba(26,61,39,0.055)]";

const faNumber = (value: number) => value.toLocaleString("fa-IR");

const SectionHeading = ({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) => (
  <div className="mb-4 flex items-end justify-between gap-3">
    <div>
      <h3 className="text-[17px] font-extrabold tracking-tight text-[#152219]">
        {title}
      </h3>
      {subtitle ? (
        <p className="mt-1 text-[11px] leading-5 text-[#718076]">{subtitle}</p>
      ) : null}
    </div>
    {action}
  </div>
);

const MetaDot = () => (
  <span aria-hidden className="mx-1.5 size-1 rounded-full bg-[#c2cdc5]" />
);

const formatMemberSince = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("fa-IR", { year: "numeric" });
};

const formatScore = (score: number) =>
  score.toLocaleString("fa-IR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

const StarRow = ({
  score,
  size = "size-3.5",
}: {
  score: number;
  size?: string;
}) => (
  <div
    className="flex items-center gap-0.5"
    dir="ltr"
    aria-label={`امتیاز ${score} از ۵`}
  >
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={cn(
          size,
          star <= Math.round(score)
            ? "fill-amber-400 text-amber-400"
            : "fill-muted text-muted-foreground/25",
        )}
      />
    ))}
  </div>
);

const resolveRoleLine = (roles: unknown) => {
  const line = labelSupplierRoles(asStringList(roles));
  if (!line) return null;
  return line.split("، ").slice(0, 3).join("، ");
};

const CoworkerInitials = ({ name }: { name: string }) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("") || "ک";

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

export const BusinessDetailView = ({
  slug,
  kind = "PRODUCT",
}: BusinessDetailViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack(businessKindFeedPath(kind));
  const { data: profile } = useProfile();
  const { data: business, isLoading, isError } = useBusinessBySlug(slug, kind);
  const { data: myBusinesses = [] } = useMyBusinesses(Boolean(profile?.id));
  const { data: productCategoryTree = [] } = useProductCategories(
    "OWNER_PRODUCT",
    { enabled: kind === "PRODUCT" },
  );
  const categoryLabelBySlug = useMemo(
    () => buildCategorySlugLabelMap(productCategoryTree),
    [productCategoryTree],
  );
  const [requestOpen, setRequestOpen] = useState(false);
  const [inquiryProduct, setInquiryProduct] =
    useState<BusinessProductCardItem | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("products");
  const [reviewScore, setReviewScore] = useState(0);
  const [reviewBody, setReviewBody] = useState("");
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [titleNode, setTitleNode] = useState<HTMLHeadingElement | null>(null);
  const [isTitleHidden, setIsTitleHidden] = useState(false);

  useEffect(() => {
    if (!titleNode) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsTitleHidden(!entry.isIntersecting),
      { rootMargin: "-52px 0px 0px 0px", threshold: 1 },
    );
    observer.observe(titleNode);
    return () => observer.disconnect();
  }, [titleNode]);

  const businessKind =
    business?.kind === "DRONE" ||
    business?.kind === "COMBINE" ||
    business?.kind === "SUPPLIER"
      ? business.kind
      : business?.applicationCategory === "DRONE" ||
          business?.applicationCategory === "COMBINE" ||
          business?.applicationCategory === "SUPPLIER"
        ? business.applicationCategory
        : "SUPPLIER";
  const isEquipmentBusiness =
    kind !== "EQUIPMENT" &&
    (businessKind === "DRONE" || businessKind === "COMBINE");
  const catalogSingular = businessKindCatalogSingularLabel(kind);
  const catalogPlural = businessKindCatalogPluralLabel(kind);

  const productsTabActive = activeTab === "products";
  const reviewsTabActive = activeTab === "reviews";

  const equipmentQuery = useBusinessEquipmentByBusiness(
    business?.id,
    Boolean(business?.id) && isEquipmentBusiness && productsTabActive,
  );
  const reviewsQuery = useBusinessReviewsByOwner(
    business?.id,
    Boolean(business?.id) && reviewsTabActive,
  );
  const coworkersQuery = useBusinessCoworkers(
    business?.id ?? 0,
    kind === "PRODUCT" && Boolean(business?.id),
  );
  const createReviewMutation = useCreateBusinessReview(business?.id ?? 0);
  const report = useReportDrawer({
    entityType: "BUSINESS",
    entityId: business?.id ?? 0,
    entityKind: kind === "INPUTS" || kind === "EQUIPMENT" || kind === "PRODUCT" ? kind : undefined,
    detailPath: buildBusinessPublicHref(slug, kind),
  });
  const {
    isFollowing,
    isPending: isFollowPending,
    toggle: toggleFollow,
  } = useFollowBusiness(business?.id ?? 0, {
    backlink: buildBusinessPublicHref(slug, kind),
    ownerUserId: business?.ownerUserId ?? business?.owner?.id ?? null,
    initialFollowing: business?.isFollowing,
  });
  const { startDirect } = useStartConversation();

  const ownedMatch = myBusinesses.find(
    (item) =>
      item.id === business?.id || (item.slug && item.slug === business?.slug),
  );
  const mergedBusiness = (
    ownedMatch && business ? { ...ownedMatch, ...business } : business
  ) as NonNullable<typeof business>;

  const products = useMemo(
    () =>
      (business?.products ?? []).map((product) =>
        normalizeBusinessProductToCardItem(
          { ...product, kind: "SUPPLIER_CATALOG" },
          {
            cityName: business?.cityName,
            provinceName: business?.provinceName,
          },
        ),
      ),
    [business?.products, business?.cityName, business?.provinceName],
  );

  if (isLoading) {
    return (
      <div
        className="mx-auto max-w-md pb-10"
        style={{ backgroundColor: SURFACE }}
        dir="rtl"
      >
        <div className="space-y-3 px-4 pt-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Skeleton className="mt-4 h-56 w-full rounded-none" />
      </div>
    );
  }

  if (isError || !business) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">تأمین‌کننده یافت نشد</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push(businessKindFeedPath(kind))}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  const owner = mergedBusiness.owner;
  const coworkers = (
    coworkersQuery.data?.length
      ? coworkersQuery.data
      : (mergedBusiness.coworkers ?? [])
  ) as BusinessCoworker[];
  const businessName = resolveBusinessDisplayName(mergedBusiness);
  const location = [mergedBusiness.cityName, mergedBusiness.provinceName]
    .filter(Boolean)
    .join("، ");
  const logoUrl = resolveStorageUrl(
    mergedBusiness.media?.logoUrl ||
      mergedBusiness.media?.displayLogoUrl ||
      mergedBusiness.logoUrl ||
      mergedBusiness.logoPath,
  );
  const coverUrl = resolveStorageUrl(
    mergedBusiness.media?.coverUrl || mergedBusiness.coverPath,
  );
  const galleryUrls = (
    mergedBusiness.media?.galleryUrls ??
    mergedBusiness.media?.gallery?.map((item) => item.url) ??
    mergedBusiness.galleryPaths ??
    []
  )
    .map((url) => resolveStorageUrl(url) || url)
    .filter(Boolean) as string[];
  const introVideo =
    mergedBusiness.media?.video ?? mergedBusiness.video ?? null;
  const productsCount = mergedBusiness.productsCount ?? products.length;
  const equipmentItems = equipmentQuery.data?.items ?? [];
  const equipmentTotal =
    equipmentQuery.data?.total ?? mergedBusiness.equipmentCount ?? 0;
  const stats = mergedBusiness.stats;
  const reviewsStats = reviewsQuery.data?.stats;
  const recentReviews = reviewsQuery.data?.reviews ?? [];
  const averageScore =
    reviewsStats?.averageScore ?? stats?.averageScore ?? null;
  const reviewsCount =
    reviewsStats?.reviewsCount ??
    stats?.reviewsCount ??
    stats?.reviewCount ??
    0;
  const trustLevel =
    mergedBusiness.trustLevel ??
    (owner?.isVerified || mergedBusiness.status === "ACTIVE" ? 1 : 0);
  const trustLabel =
    trustLevel >= 2 ? (TRUST_LEVEL_SHORT[trustLevel] ?? null) : null;
  const isVerified = trustLevel >= 2;
  const isGold = trustLevel >= 3;
  const memberSince = formatMemberSince(mergedBusiness.createdAt);
  const lastActiveLabel = formatSupplierLastActiveLabel(
    mergedBusiness.lastActiveAt ??
      mergedBusiness.updatedAt ??
      mergedBusiness.createdAt,
  );
  const roleLine = resolveRoleLine(mergedBusiness.supplierRoles);
  const scopeGroups = splitActivityScopes(
    parseActivityScopes([
      ...asStringList(mergedBusiness.transactionTypes),
      ...asStringList(mergedBusiness.cooperationTypes),
      ...asStringList(mergedBusiness.paymentTerms),
      ...asStringList(mergedBusiness.activityScopes),
    ]),
  );
  const transactionLine = scopeGroups.transactionTypes
    .map((type) => ALL_SUPPLIER_TRANSACTION_TYPE_LABELS[type] ?? type)
    .filter(Boolean)
    .join("، ");
  const cooperationLine = scopeGroups.cooperationTypes
    .map((type) => SUPPLIER_COOPERATION_TYPE_LABELS[type] ?? type)
    .filter(Boolean)
    .join("، ");
  const paymentLine = scopeGroups.paymentTerms
    .map((term) => SUPPLIER_PAYMENT_TERM_LABELS[term] ?? term)
    .filter(Boolean)
    .join("، ");
  const interestTags = formatCatalogSlugLabels(mergedBusiness.interestTags, {
    limit: 12,
    labels: kind === "PRODUCT" ? categoryLabelBySlug : undefined,
  });
  const activityCategories = formatCatalogSlugLabels(
    mergedBusiness.activityCategories,
    {
      limit: 8,
      labels: kind === "PRODUCT" ? categoryLabelBySlug : undefined,
    },
  );
  const isOwnBusiness =
    Boolean(profile?.id) &&
    (mergedBusiness.ownerUserId === profile?.id || owner?.id === profile?.id);

  const isBuyLinkBusiness = mergedBusiness.listingMode === "BUY_LINK";
  const ownerPhone = mergedBusiness.owner?.phone?.trim() || null;
  const supportPhone = mergedBusiness.supportPhone?.trim() || null;
  const contactPhone = isBuyLinkBusiness
    ? null
    : mergedBusiness.contactPhone?.trim() || null;
  const whatsappPhone = isBuyLinkBusiness
    ? null
    : mergedBusiness.whatsappPhone?.trim() || null;
  const instagramUrl = mergedBusiness.instagramUrl?.trim() || null;
  const websiteUrl = mergedBusiness.websiteUrl?.trim() || null;
  const telegramUrl = mergedBusiness.telegramUrl?.trim() || null;
  const addressLine = mergedBusiness.addressLine?.trim() || null;
  const hasMap =
    mergedBusiness.latitude != null &&
    mergedBusiness.longitude != null &&
    Number.isFinite(Number(mergedBusiness.latitude)) &&
    Number.isFinite(Number(mergedBusiness.longitude));

  const contactLinkClass =
    "flex min-w-0 items-center gap-3 rounded-xl bg-[#f5fbf2] px-3 py-3 text-sm font-medium transition hover:bg-[#eaf0e7]";
  const contactIconClass =
    "flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary";

  const instagramHref = instagramUrl
    ? encodeExternalHref(
        instagramUrl.startsWith("http")
          ? instagramUrl
          : `https://instagram.com/${instagramUrl.replace(/^@/, "")}`,
      )
    : null;
  const instagramLabel = instagramUrl
    ? instagramUrl.startsWith("http")
      ? "صفحه اینستاگرام"
      : instagramUrl.startsWith("@")
        ? instagramUrl
        : `@${instagramUrl}`
    : null;
  const websiteHref = websiteUrl
    ? encodeExternalHref(
        websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`,
      )
    : null;
  const telegramHref = telegramUrl
    ? encodeExternalHref(
        telegramUrl.startsWith("http")
          ? telegramUrl
          : `https://t.me/${telegramUrl.replace(/^@/, "")}`,
      )
    : null;
  const telegramLabel = telegramUrl
    ? telegramUrl.startsWith("http")
      ? "تلگرام"
      : telegramUrl.startsWith("@")
        ? telegramUrl
        : `@${telegramUrl}`
    : null;

  const hasContactLinks = Boolean(
    supportPhone || contactPhone || whatsappPhone || instagramUrl || websiteUrl || telegramUrl,
  );

  const contactLinks = (
    <div className="grid grid-cols-1 gap-2.5">
      {supportPhone ? (
        <a href={`tel:${supportPhone}`} className={contactLinkClass}>
          <span className={contactIconClass}>
            <Phone className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold text-[#6e7a6f]">
              پشتیبانی
            </span>
            <span dir="ltr">{supportPhone}</span>
          </span>
        </a>
      ) : null}
      {contactPhone ? (
        <a href={`tel:${contactPhone}`} className={contactLinkClass}>
          <span className={contactIconClass}>
            <Phone className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold text-[#6e7a6f]">
              تلفن تماس
            </span>
            <span dir="ltr">{contactPhone}</span>
          </span>
        </a>
      ) : null}
      {whatsappPhone ? (
        <a
          href={`https://wa.me/${whatsappPhone.replace(/\D/g, "").replace(/^0/, "98")}`}
          target="_blank"
          rel="noopener noreferrer"
          className={contactLinkClass}
        >
          <span className={contactIconClass}>
            <MessageCircle className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold text-[#6e7a6f]">
              واتساپ
            </span>
            <span dir="ltr">{whatsappPhone}</span>
          </span>
        </a>
      ) : null}
      {instagramHref && instagramLabel ? (
        <a
          href={instagramHref}
          target="_blank"
          rel="noopener noreferrer"
          className={contactLinkClass}
        >
          <span className={contactIconClass}>
            <Instagram className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold text-[#6e7a6f]">
              اینستاگرام
            </span>
            <span>{instagramLabel}</span>
          </span>
        </a>
      ) : null}
      {websiteHref ? (
        <a
          href={websiteHref}
          target="_blank"
          rel="noopener noreferrer"
          className={contactLinkClass}
        >
          <span className={contactIconClass}>
            <Globe2 className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold text-[#6e7a6f]">
              وب‌سایت
            </span>
            <span className="truncate" dir="ltr">
              {websiteUrl}
            </span>
          </span>
        </a>
      ) : null}
      {telegramHref && telegramLabel ? (
        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          className={contactLinkClass}
        >
          <span className={contactIconClass}>
            <Send className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold text-[#6e7a6f]">
              تلگرام
            </span>
            <span>{telegramLabel}</span>
          </span>
        </a>
      ) : null}
    </div>
  );

  const servicesLine = interestTags.length > 0 ? interestTags.join("، ") : null;

  const capabilityCards = (
    [
      {
        id: "products",
        icon: Package,
        value: faNumber(isEquipmentBusiness ? equipmentTotal : productsCount),
        label: isEquipmentBusiness
          ? "ماشین"
          : kind === "INPUTS"
            ? "نهاده"
            : "محصول",
        show: isEquipmentBusiness ? equipmentTotal > 0 : true,
      },
      {
        id: "experience",
        icon: CalendarDays,
        value: faNumber(mergedBusiness.yearsOfExperience ?? 0),
        label: "سال سابقه",
        show: Boolean(mergedBusiness.yearsOfExperience),
      },
      {
        id: "orders",
        icon: CheckCircle2,
        value: faNumber(stats?.completedOrders ?? 0),
        label: "سفارش",
        show: (stats?.completedOrders ?? 0) > 0,
      },
      {
        id: "location",
        icon: MapPin,
        value: String(mergedBusiness.provinceName ?? location ?? ""),
        label: "استان",
        show: Boolean(location),
        isText: true,
      },
      {
        id: "followers",
        icon: Users,
        value: faNumber(mergedBusiness.followersCount ?? 0),
        label: "دنبال‌کننده",
        show: (mergedBusiness.followersCount ?? 0) > 0,
      },
    ] as const
  ).filter((card) => card.show);

  const headlineStats = capabilityCards
    .filter((card) => !("isText" in card && card.isText))
    .slice(0, 3);

  const openTab = (id: TabId) => setActiveTab(id);

  const openInquiry = (product: BusinessProductCardItem) => {
    setInquiryProduct(product);
  };

  const openListingDetail = (product: BusinessProductCardItem) => {
    router.push(buildSupplierListingDetailHref(slug, product.id, kind));
  };

  const ownerUserId = mergedBusiness.ownerUserId ?? owner?.id ?? null;

  const openChat = () => {
    if (!ownerUserId) return;
    if (!profile?.id) {
      router.push(
        `/auth/signin?backlink=${encodeURIComponent(
          buildBusinessPublicHref(slug, kind),
        )}`,
      );
      return;
    }
    startDirect.mutate(
      { targetUserId: ownerUserId },
      {
        onSuccess: (detail) => {
          router.push(`/chats/${detail.publicId}`);
        },
      },
    );
  };

  const sectionTabs: Array<{
    id: TabId;
    label: string;
    count?: number | null;
  }> = [
    {
      id: "products",
      label: isEquipmentBusiness ? "ماشین‌ها" : catalogPlural,
      count: isEquipmentBusiness ? equipmentTotal : productsCount,
    },
    { id: "about", label: "درباره ما" },
    { id: "reviews", label: "نظرات" },
    { id: "contact", label: "ارتباط" },
  ];

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md pb-28 text-[#171d18]"
      style={{ backgroundColor: SURFACE }}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={isTitleHidden ? businessName : undefined}
        onBack={goBack}
        centerTitle
        borderClassName="border-emerald-950/5"
        className="bg-white/90"
      />

      <main className={MOBILE_FIXED_HEADER_PT}>
        <section className="bg-white px-4 pb-4 pt-4">
          <div className="flex items-start gap-3.5">
            <div className="relative size-[3.75rem] shrink-0 overflow-hidden rounded-2xl bg-[#eef3ec] ring-1 ring-emerald-950/8">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={businessName}
                  fill
                  unoptimized
                  aboveFold
                  sizes="60px"
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-xl font-black text-emerald-800/70">
                  {businessName.trim().charAt(0)}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h1
                  ref={setTitleNode}
                  className="truncate text-[1.12rem] font-extrabold leading-7 tracking-tight text-[#152219]"
                >
                  {businessName}
                </h1>
                {isBuyLinkBusiness ? (
                  <span className="inline-flex shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-800 ring-1 ring-sky-200/80">
                    فروشگاه آنلاین
                  </span>
                ) : null}
                {isVerified ? (
                  <BadgeCheck
                    className={cn(
                      "size-4 shrink-0",
                      isGold ? "text-amber-500" : "text-primary",
                    )}
                    aria-label={trustLabel ?? "تأیید شده"}
                  />
                ) : null}
                {mergedBusiness.status && mergedBusiness.status !== "ACTIVE" ? (
                  <BusinessStatusBadge
                    status={mergedBusiness.status}
                    size="sm"
                  />
                ) : null}
              </div>

              {roleLine ? (
                <p className="mt-1 line-clamp-1 text-[12px] text-[#66756b]">
                  {roleLine}
                </p>
              ) : null}

              <div className="mt-1.5 flex flex-wrap items-center text-[11px] text-[#7d8b81]">
                {location ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3 opacity-70" />
                    {location}
                  </span>
                ) : null}
                {location && averageScore != null && averageScore > 0 ? (
                  <MetaDot />
                ) : null}
                {averageScore != null && averageScore > 0 ? (
                  <button
                    type="button"
                    onClick={() => openTab("reviews")}
                    className="inline-flex items-center gap-1 transition hover:text-primary"
                  >
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    <span className="font-bold tabular-nums text-[#3f4d44]">
                      {formatScore(averageScore)}
                    </span>
                    {reviewsCount > 0 ? (
                      <span className="tabular-nums">
                        ({faNumber(reviewsCount)})
                      </span>
                    ) : null}
                  </button>
                ) : null}
                {(location || (averageScore != null && averageScore > 0)) &&
                memberSince ? (
                  <MetaDot />
                ) : null}
                {memberSince ? <span>عضو از {memberSince}</span> : null}
              </div>
            </div>

            {!isOwnBusiness ? (
              <button
                type="button"
                disabled={isFollowPending}
                onClick={toggleFollow}
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full transition active:scale-95",
                  isFollowing
                    ? "bg-rose-50 text-rose-600"
                    : "bg-[#f1f5f0] text-[#5c6b61] hover:bg-[#e8efe6]",
                )}
                aria-label={isFollowing ? "لغو دنبال" : "دنبال کردن"}
              >
                <Heart
                  className={cn("size-4", isFollowing && "fill-current")}
                />
              </button>
            ) : null}
          </div>

          {headlineStats.length > 1 ? (
            <div className="mt-3.5 flex items-stretch rounded-2xl bg-[#f5f9f4] py-2.5">
              {headlineStats.map((stat, index) => (
                <div
                  key={stat.id}
                  className={cn(
                    "flex min-w-0 flex-1 flex-col items-center gap-0.5 px-2",
                    index > 0 && "border-r border-emerald-950/7",
                  )}
                >
                  <span className="text-[15px] font-extrabold tabular-nums leading-6 text-[#1c3a27]">
                    {stat.value}
                  </span>
                  <span className="truncate text-[10px] text-[#7d8b81]">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        <nav
          aria-label="بخش‌های پروفایل"
          className="mx-4 mt-4 flex items-center justify-between rounded-xl bg-slate-200/70 p-1 text-xs font-medium text-slate-600"
        >
          {sectionTabs.map((tab) => {
            const selected = activeTab === tab.id;
            const showCount =
              tab.id === "products" &&
              tab.count != null &&
              tab.count > 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => openTab(tab.id)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 py-1.5 text-center transition-all",
                  selected
                    ? "rounded-lg bg-white font-bold text-emerald-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                <span>{tab.label}</span>
                {showCount ? (
                  <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-black text-emerald-700">
                    {faNumber(tab.count ?? 0)}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="px-4 pt-4 pb-6">
          {activeTab === "products" ? (
            <section className="space-y-4">
              <SectionHeading
                title={
                  isEquipmentBusiness
                    ? "ماشین‌های قابل ارائه"
                    : kind === "INPUTS"
                      ? "نهاده‌های قابل تأمین"
                      : "محصولات قابل تأمین"
                }
                subtitle={
                  isBuyLinkBusiness
                    ? "خرید آنلاین از فروشگاه، بدون استعلام"
                    : isEquipmentBusiness
                      ? "ماشین‌آلات و خدمات قابل رزرو"
                      : "موجودی، ظرفیت و شرایط تأمین این کسب‌وکار"
                }
                action={
                  (isEquipmentBusiness ? equipmentTotal : productsCount) > 0 ? (
                    <span className="rounded-md border border-emerald-200/70 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                      {faNumber(
                        isEquipmentBusiness ? equipmentTotal : productsCount,
                      )}{" "}
                      {isEquipmentBusiness
                        ? "ماشین موجود"
                        : kind === "INPUTS"
                          ? "نهاده موجود"
                          : "محصول موجود"}
                    </span>
                  ) : null
                }
              />

              {isEquipmentBusiness ? (
                equipmentQuery.isLoading ? (
                  <Skeleton className="h-36 w-full rounded-2xl" />
                ) : equipmentItems.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[#bdcabd] bg-white/70 py-10 text-center text-sm text-[#6e7a6f]">
                    پهپاد یا کمباینی ثبت نشده
                  </p>
                ) : (
                  <div className="space-y-3">
                    {equipmentItems.map((item) => {
                      const cover = resolveStorageUrl(item.coverImage);
                      return (
                        <Link
                          key={item.id}
                          href={`/equipment/${item.id}`}
                          className={cn(
                            CARD,
                            "group flex h-36 flex-row-reverse overflow-hidden transition active:scale-[0.99]",
                          )}
                        >
                          <div className="relative w-[38%] overflow-hidden bg-[#f0f5ed]">
                            {cover ? (
                              <Image
                                src={cover}
                                alt=""
                                fill
                                unoptimized
                                className="object-cover transition duration-500 group-hover:scale-[1.04]"
                              />
                            ) : (
                              <div className="flex size-full items-center justify-center text-[#bdcabd]">
                                <Truck className="size-6" />
                              </div>
                            )}
                          </div>
                          <div className="flex w-[62%] flex-col justify-between p-3.5">
                            <div>
                              <p className="text-[10px] font-bold text-primary">
                                {item.equipmentKind === "DRONE"
                                  ? "پهپاد"
                                  : "کمباین"}
                              </p>
                              <h4 className="mt-0.5 line-clamp-2 font-bold leading-6 text-[#171d18]">
                                {item.title}
                              </h4>
                            </div>
                            <p className="text-sm font-bold text-primary">
                              {formatPrice(item.priceRate)}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )
              ) : products.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-emerald-900/15 bg-white/70 px-5 py-10 text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Package className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-bold text-[#33423a]">
                    هنوز {catalogSingular} ثبت نشده
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#7a877e]">
                    {isBuyLinkBusiness
                      ? "هنوز کالایی با لینک خرید ثبت نشده است."
                      : "برای اطلاع از موجودی، مستقیماً با تأمین‌کننده گفتگو کنید."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {products.map((product, index) => (
                    <SupplyProductCard
                      key={product.id}
                      product={product}
                      kind={kind}
                      businessName={businessName}
                      aboveFold={index === 0}
                      onInquire={openInquiry}
                      onOpenDetail={openListingDetail}
                      canInquire={!isOwnBusiness && !isBuyLinkBusiness}
                      callPhone={ownerPhone || supportPhone || contactPhone}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {activeTab === "about" ? (
            <section className="space-y-4">
              {coverUrl || galleryUrls.length > 0 || introVideo ? (
                <BusinessMediaHero
                  coverUrl={coverUrl}
                  galleryUrls={galleryUrls}
                  video={introVideo}
                  className="h-52! rounded-3xl!"
                />
              ) : null}

              {activityCategories.length > 0 ||
              transactionLine ||
              cooperationLine ||
              paymentLine ? (
                <div className={cn(CARD, "divide-y divide-emerald-950/6 px-4")}>
                  {[
                    {
                      id: "activity",
                      icon: Sparkles,
                      label: "حوزه تأمین",
                      value:
                        activityCategories.length > 0
                          ? activityCategories.join("، ")
                          : null,
                    },
                    {
                      id: "transaction",
                      icon: Truck,
                      label: "نوع معامله",
                      value: transactionLine,
                    },
                    {
                      id: "cooperation",
                      icon: CheckCircle2,
                      label: "همکاری",
                      value: cooperationLine,
                    },
                    {
                      id: "payment",
                      icon: Clock3,
                      label: "پرداخت",
                      value: paymentLine,
                    },
                  ]
                    .filter((row) => Boolean(row.value))
                    .map((row) => (
                      <div
                        key={row.id}
                        className="flex items-start gap-2.5 py-3 text-[12px] leading-6"
                      >
                        <row.icon className="mt-1 size-3.5 shrink-0 text-primary" />
                        <span className="shrink-0 font-bold text-[#405047]">
                          {row.label}
                        </span>
                        <span className="min-w-0 text-[#68766d]">
                          {row.value}
                        </span>
                      </div>
                    ))}
                </div>
              ) : null}

              {servicesLine ? (
                <p className="rounded-2xl border border-emerald-100 bg-linear-to-l from-emerald-50 to-lime-50/50 px-4 py-3.5 text-[12px] leading-6 text-[#33423a]">
                  <span className="font-extrabold text-primary">
                    {kind === "PRODUCT"
                      ? "محصولات تخصصی قابل تامین: "
                      : kind === "INPUTS" || kind === "EQUIPMENT"
                        ? "برند تخصصی: "
                        : "خدمات ما: "}
                  </span>
                  {servicesLine}
                </p>
              ) : null}

              {mergedBusiness.status === "ACTIVE" && !isBuyLinkBusiness ? (
                <div className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(26,61,39,0.04)]">
                  <span className="relative flex size-2.5 shrink-0">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/40" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-primary">
                      وضعیت امروز: آماده پذیرش درخواست تأمین
                    </p>
                    {lastActiveLabel ? (
                      <p className="mt-0.5 text-[10px] text-primary/75">
                        {lastActiveLabel}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {averageScore != null && averageScore > 0 ? (
                <div className={cn(CARD, "px-4 py-5")}>
                  <div className="mb-4 flex items-end gap-2">
                    <span className="text-[2.5rem] font-bold leading-none tabular-nums tracking-tight text-[#171d18]">
                      {formatScore(averageScore)}
                    </span>
                    <span className="mb-1 text-base text-[#6e7a6f]">/۵</span>
                    {reviewsCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => openTab("reviews")}
                        className="mb-1.5 mr-2 text-[13px] text-[#6e7a6f] underline-offset-4 transition hover:text-primary hover:underline"
                      >
                        {faNumber(reviewsCount)} نظر
                      </button>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2.5 text-[#3e4a40]">
                    {(stats?.completedOrders ?? 0) > 0 ? (
                      <>
                        <CheckCircle2 className="size-4 shrink-0 text-primary" />
                        <span className="text-[13px]">
                          {faNumber(stats?.completedOrders ?? 0)} سفارش
                          تکمیل‌شده
                        </span>
                      </>
                    ) : (
                      <>
                        <Clock3 className="size-4 shrink-0 text-primary" />
                        <span className="text-[13px]">
                          آماده همکاری و پاسخگویی
                        </span>
                      </>
                    )}
                  </div>
                </div>
              ) : null}

              {capabilityCards.length > 0 ? (
                <div>
                  <SectionHeading
                    title="در یک نگاه"
                    subtitle="اطلاعات کلیدی برای تصمیم‌گیری سریع"
                  />
                  <div className="grid grid-cols-3 gap-2.5">
                    {capabilityCards.map((card) => (
                      <div
                        key={card.id}
                        className={cn(
                          CARD,
                          "flex flex-col items-center px-2.5 py-3.5",
                        )}
                      >
                        <card.icon className="mb-1.5 size-4 text-primary" />
                        <span
                          className={cn(
                            "font-bold text-primary",
                            "isText" in card && card.isText
                              ? "max-w-full truncate text-center text-[11px]"
                              : "text-lg tabular-nums",
                          )}
                        >
                          {card.value}
                        </span>
                        <span className="mt-0.5 text-[10px] font-medium text-[#6e7a6f]">
                          {card.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="space-y-3">
                {owner ? (
                  <ListingOwnerCard
                    owner={{
                      id: owner.id,
                      firstName: owner.firstName ?? null,
                      lastName: owner.lastName ?? null,
                      avatar: owner.avatar ?? null,
                      isVerified: owner.isVerified ?? false,
                      responseStatus: null,
                    }}
                    backlink={buildBusinessPublicHref(slug, kind)}
                    label="مدیر و رابط کسب‌وکار"
                    className="mx-0 mt-0 rounded-2xl border border-[#bdcabd]/35 bg-white px-1 shadow-[0_4px_20px_rgba(93,87,81,0.04)]"
                  />
                ) : null}

                <SectionHeading
                  title="درباره کسب‌وکار"
                  subtitle="معرفی، تجربه و توانایی‌های تأمین"
                />
                {mergedBusiness.description ? (
                  <p
                    className={cn(
                      CARD,
                      "whitespace-pre-line p-4 text-sm leading-7 text-[#3e4a40]",
                    )}
                  >
                    {mergedBusiness.description}
                  </p>
                ) : (
                  <p className="text-sm text-[#6e7a6f]">توضیحی ثبت نشده است.</p>
                )}

                {hasContactLinks ? (
                  <div className="space-y-3">
                    <SectionHeading
                      title="راه‌های ارتباطی"
                      subtitle="تلفن، شبکه‌های اجتماعی و وب‌سایت"
                    />
                    <div className={cn(CARD, "p-4")}>{contactLinks}</div>
                  </div>
                ) : null}
                {mergedBusiness.coverageNotes ? (
                  <div className={cn(CARD, "p-4")}>
                    <div className="flex items-center gap-2">
                      <Truck className="size-4 text-primary" />
                      <p className="text-xs font-bold text-primary">
                        پوشش جغرافیایی
                      </p>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#3e4a40]">
                      {mergedBusiness.coverageNotes}
                    </p>
                  </div>
                ) : null}

                {kind === "PRODUCT" && !isEquipmentBusiness ? (
                  <div className="space-y-3">
                    <SectionHeading
                      title="کشاورزان همکار"
                      subtitle="افراد و تولیدکنندگانی که با این مجموعه همکاری می‌کنند"
                      action={
                        coworkers.length > 0 ? (
                          <span className="rounded-full bg-[#eaf0e7] px-2.5 py-1 text-[10px] font-bold text-[#6e7a6f]">
                            {faNumber(coworkers.length)} نفر
                          </span>
                        ) : null
                      }
                    />
                    {coworkersQuery.isLoading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-20 w-full rounded-2xl" />
                        <Skeleton className="h-20 w-full rounded-2xl" />
                      </div>
                    ) : coworkers.length === 0 ? (
                      <div className={cn(CARD, "px-4 py-8 text-center")}>
                        <Users className="mx-auto size-8 text-[#bdcabd]" />
                        <p className="mt-3 text-sm font-medium text-[#171d18]">
                          هنوز کشاورز همکاری ثبت نشده
                        </p>
                        <p className="mt-1 text-[11px] leading-5 text-[#6e7a6f]">
                          {isOwnBusiness
                            ? "از بخش ویرایش پروفایل، کشاورزان همکار خود را اضافه کنید"
                            : "شبکه همکاران این تأمین‌کننده به‌زودی تکمیل می‌شود"}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {coworkers.map((coworker) => {
                          const avatarUrl = resolveStorageUrl(
                            coworker.avatarUrl ?? coworker.avatarPath,
                          );
                          const phone = coworker.phone?.trim() || null;
                          return (
                            <div
                              key={coworker.id}
                              className={cn(CARD, "overflow-hidden")}
                            >
                              <div className="flex items-start gap-3 p-4">
                                <div className="relative size-12 shrink-0 overflow-hidden rounded-2xl bg-[#eef4ec] ring-1 ring-emerald-950/6">
                                  {avatarUrl ? (
                                    <Image
                                      src={avatarUrl}
                                      alt=""
                                      fill
                                      unoptimized
                                      className="object-cover"
                                    />
                                  ) : (
                                    <div className="flex size-full items-center justify-center text-sm font-bold text-emerald-800/70">
                                      <CoworkerInitials name={coworker.name} />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-extrabold text-[#171d18]">
                                    {coworker.name}
                                  </p>
                                  {coworker.specialty ? (
                                    <p className="mt-0.5 text-[11px] font-semibold text-primary">
                                      {coworker.specialty}
                                    </p>
                                  ) : null}
                                  {coworker.description ? (
                                    <p className="mt-1 line-clamp-3 whitespace-pre-line text-[11px] leading-5 text-[#6e7a6f]">
                                      {coworker.description}
                                    </p>
                                  ) : null}
                                </div>
                                {phone ? (
                                  <a
                                    href={`tel:${phone}`}
                                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-primary transition hover:bg-emerald-100"
                                    aria-label={`تماس با ${coworker.name}`}
                                  >
                                    <Phone className="size-4" />
                                  </a>
                                ) : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {activeTab === "reviews" ? (
            <section className="space-y-3">
              <SectionHeading
                title="نظر مشتریان"
                subtitle="تجربه همکاری خریداران با این تأمین‌کننده"
              />

              {profile?.id && !isOwnBusiness ? (
                reviewSubmitted ? (
                  <div className="rounded-2xl bg-primary/10 px-4 py-5 text-center ring-1 ring-primary/15">
                    <p className="text-sm font-semibold text-primary">
                      نظر شما ثبت شد
                    </p>
                    <p className="mt-1 text-[11px] text-primary/70">
                      پس از بررسی نمایش داده می‌شود
                    </p>
                  </div>
                ) : (
                  <div className={cn(CARD, "p-4")}>
                    <p className="mb-3 text-sm font-bold">نظر خود را بنویسید</p>
                    <div className="mb-3 flex items-center gap-1" dir="ltr">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewScore(star)}
                          onMouseEnter={() => setReviewHover(star)}
                          onMouseLeave={() => setReviewHover(0)}
                          aria-label={`امتیاز ${star}`}
                          className="transition active:scale-90"
                        >
                          <Star
                            className={cn(
                              "size-7",
                              star <= (reviewHover || reviewScore)
                                ? "fill-amber-400 text-amber-400"
                                : "fill-muted text-muted-foreground/30",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                    <Textarea
                      placeholder="تجربه همکاری خود را بنویسید..."
                      className="min-h-20 resize-none rounded-xl border-0 bg-[#f0f5ed] text-sm ring-1 ring-[#bdcabd]/35 focus-visible:ring-2 focus-visible:ring-primary/25"
                      value={reviewBody}
                      onChange={(e) => setReviewBody(e.target.value)}
                      maxLength={2000}
                      dir="rtl"
                    />
                    <Button
                      className="mt-3 h-10 w-full rounded-xl bg-primary text-sm font-bold"
                      disabled={
                        createReviewMutation.isPending ||
                        (reviewScore === 0 && reviewBody.trim().length < 10)
                      }
                      onClick={async () => {
                        try {
                          await createReviewMutation.mutateAsync({
                            score: reviewScore > 0 ? reviewScore : undefined,
                            body: reviewBody.trim() || undefined,
                          });
                          setReviewSubmitted(true);
                        } catch (err) {
                          toast.error(
                            err instanceof Error
                              ? err.message
                              : "خطا در ثبت نظر",
                          );
                        }
                      }}
                    >
                      {createReviewMutation.isPending
                        ? "در حال ثبت..."
                        : "ثبت نظر"}
                    </Button>
                  </div>
                )
              ) : null}

              {reviewsQuery.isLoading ? (
                <Skeleton className="h-24 w-full rounded-2xl" />
              ) : recentReviews.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#6e7a6f]">
                  هنوز نظری ثبت نشده
                </p>
              ) : (
                <div className="space-y-2.5">
                  {recentReviews.map((review) => (
                    <article
                      key={review.id}
                      className={cn(CARD, "px-4 py-3.5")}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[13px] font-bold">
                          {formatReviewUserName(review.user)}
                        </p>
                        {review.score != null && review.score > 0 ? (
                          <StarRow score={review.score} size="size-3" />
                        ) : null}
                      </div>
                      {review.body ? (
                        <p className="mt-2 text-[12px] leading-6 text-[#3e4a40]">
                          {review.body}
                        </p>
                      ) : null}
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {activeTab === "contact" ? (
            <section>
              <SectionHeading
                title="راه‌های ارتباطی"
                subtitle={
                  isBuyLinkBusiness
                    ? "خرید از لینک هر کالا انجام می‌شود"
                    : "برای هماهنگی، استعلام موجودی یا همکاری مستقیم"
                }
              />
              <div className={cn(CARD, "space-y-4 p-4")}>
                {hasMap ? (
                  <ProductDetailMap
                    latitude={Number(mergedBusiness.latitude)}
                    longitude={Number(mergedBusiness.longitude)}
                    showTitle={false}
                    previewHeight="180px"
                  />
                ) : null}

                {contactLinks}

                {addressLine || location ? (
                  <div className="flex items-start gap-3 border-t border-[#bdcabd]/40 pt-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <MapPin className="size-4" />
                    </span>
                    <span className="pt-1.5 text-sm font-medium leading-6 text-[#171d18]">
                      {addressLine || location}
                    </span>
                  </div>
                ) : !hasMap && !hasContactLinks ? (
                  <p className="text-sm text-[#6e7a6f]">
                    اطلاعات تماسی ثبت نشده است.
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}
        </div>

        {!isOwnBusiness && business.id > 0 ? (
          <div className="px-4 pb-4">
            <ReportEntityLinks onReport={report.open} />
          </div>
        ) : null}
      </main>

      {isOwnBusiness ? (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-[#bdcabd]/30 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
          <Button asChild variant="outline" className="h-11 w-full rounded-xl">
            <Link href={buildBusinessManageHref(business.id, kind)}>
              مدیریت کسب‌وکار
            </Link>
          </Button>
        </footer>
      ) : isBuyLinkBusiness ? null : isEquipmentBusiness ? (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-[#bdcabd]/25 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
          <Button
            className="h-12 w-full rounded-xl bg-primary text-sm font-bold shadow-[0_8px_20px_rgba(0,106,55,0.22)] transition active:scale-[0.99]"
            onClick={() => setRequestOpen(true)}
          >
            درخواست تأمین
          </Button>
        </footer>
      ) : (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-emerald-950/7 bg-white/92 px-3 py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(18,53,31,0.06)] backdrop-blur-xl">
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <Button
              className="h-12 rounded-2xl bg-primary text-[13px] font-extrabold shadow-[0_8px_20px_rgba(0,106,55,0.2)] transition active:scale-[0.99]"
              onClick={() =>
                navigateToProtectedRoute(
                  buildDirectSupplyRequestHref(slug, undefined, kind),
                )
              }
            >
              {supplyRequestCopy(kind).bannerCta}
              <ChevronLeft className="mr-1 size-4" />
            </Button>
            <Button
              variant="outline"
              disabled={!ownerUserId || startDirect.isPending}
              onClick={openChat}
              className="size-12 rounded-2xl border-emerald-200 bg-emerald-50 px-0 text-primary"
              aria-label="گفتگو با تأمین‌کننده"
            >
              {startDirect.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <MessageCircle className="size-5" />
              )}
            </Button>
          </div>
        </footer>
      )}

      {!isOwnBusiness && isEquipmentBusiness ? (
        <EquipmentRequestSheet
          open={requestOpen}
          onOpenChange={setRequestOpen}
          equipmentKind={businessKind}
          targetBusinessId={business.id}
          visibility="DIRECT"
          defaultTitle={`درخواست از ${businessName}`}
        />
      ) : null}

      {!isOwnBusiness && !isEquipmentBusiness ? (
        <PriceInquirySheet
          open={Boolean(inquiryProduct)}
          onOpenChange={(open) => {
            if (!open) setInquiryProduct(null);
          }}
          product={inquiryProduct}
          businessSlug={slug}
          businessName={businessName}
          businessId={business.id}
          stack={kind}
        />
      ) : null}

      {!isOwnBusiness ? (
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
    </div>
  );
};

const SupplyProductCard = ({
  product,
  kind,
  businessName,
  aboveFold,
  onInquire,
  onOpenDetail,
  canInquire,
  callPhone,
}: {
  product: BusinessProductCardItem;
  kind: BusinessKind;
  businessName: string;
  aboveFold?: boolean;
  onInquire: (product: BusinessProductCardItem) => void;
  onOpenDetail: (product: BusinessProductCardItem) => void;
  canInquire: boolean;
  callPhone?: string | null;
}) => {
  const availability = resolveSupplierListingAvailability(
    product.availabilityStatus,
    {
      priceOnRequest: product.isNegotiable,
      hasBasePrice: Boolean(product.priceFromValue),
    },
  );
  const statusLabel = SUPPLIER_LISTING_AVAILABILITY_LABELS[availability];
  const needsInquiry = !product.hasBuyLink && availability === "INQUIRY";
  const isLimited = !product.hasBuyLink && availability === "LIMITED";
  const brand = product.brand?.trim() || null;
  const packSize = product.packSize?.trim() || null;
  const priceValue = product.priceFromValue?.replace(/\s*تومان\s*$/, "") ?? null;
  const specLine = product.specLine?.trim() || null;

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_2px_14px_-2px_rgba(0,0,0,0.05)] transition-all hover:border-slate-200",
        (needsInquiry || isLimited) && "opacity-90",
      )}
    >
      <button
        type="button"
        onClick={() => onOpenDetail(product)}
        className="flex w-full gap-3.5 p-3.5 text-right"
        aria-label={`جزئیات ${product.title}`}
      >
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center gap-1">
                <span
                  className={cn(
                    "inline-block size-1.5 rounded-full",
                    needsInquiry
                      ? "bg-amber-500"
                      : isLimited
                        ? "bg-orange-500"
                        : "bg-emerald-500",
                  )}
                  aria-hidden
                />
                <span
                  className={cn(
                    "text-[10px] font-semibold tracking-wide",
                    needsInquiry
                      ? "text-amber-700"
                      : isLimited
                        ? "text-orange-700"
                        : "text-emerald-700",
                  )}
                >
                  {statusLabel}
                </span>
              </div>
              {brand ? (
                <>
                  <span className="text-slate-300" aria-hidden>
                    •
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                    {brand}
                  </span>
                </>
              ) : null}
            </div>
            <h4 className="mt-0.5 line-clamp-2 text-[14px] font-bold leading-snug text-slate-900">
              {product.title}
            </h4>
            {specLine ? (
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-slate-500">
                {specLine}
              </p>
            ) : null}
          </div>

          <div className="mt-2 space-y-1 text-xs">
            {priceValue ? (
              <div className="flex items-baseline gap-1 text-slate-900">
                <span className="text-[11px] text-slate-500">قیمت از:</span>
                <span className="text-[13px] font-extrabold text-emerald-800">
                  {priceValue}
                </span>
                <span className="text-[10px] text-slate-500">تومان</span>
              </div>
            ) : product.hasBuyLink ? (
              <div className="flex items-baseline gap-1 text-slate-900">
                <span className="text-[12px] font-extrabold text-sky-800">
                  خرید آنلاین
                </span>
              </div>
            ) : needsInquiry ? (
              <div className="flex items-baseline gap-1 text-slate-800">
                <span className="text-[11px] text-slate-500">نرخ:</span>
                <span className="text-[12px] font-bold text-slate-700">
                  تماس با کارشناس
                </span>
              </div>
            ) : null}
            {!product.hasBuyLink && (product.minOrderValue || product.weightLabel) && (
              <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-500">
                {product.minOrderValue ? (
                  <>
                    <span>حداقل سفارش:</span>
                    <span className="font-medium text-slate-700">
                      {product.minOrderValue}
                    </span>
                  </>
                ) : null}
                {product.minOrderValue && product.weightLabel ? (
                  <span className="text-slate-300" aria-hidden>
                    •
                  </span>
                ) : null}
                {product.weightLabel ? (
                  <span>ظرفیت: {product.weightLabel}</span>
                ) : null}
              </div>
            )}
          </div>
        </div>

        <div
          className={cn(
            "relative size-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50",
            needsInquiry && "grayscale-[30%]",
          )}
        >
          {product.coverImageUrl ? (
            <Image
              src={product.coverImageUrl}
              alt={product.title}
              fill
              unoptimized
              aboveFold={aboveFold}
              sizes="96px"
              className="object-cover object-center"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-slate-300">
              <Package className="size-6" />
            </div>
          )}
          {packSize ? (
            <span className="absolute right-1 bottom-1 rounded bg-black/60 px-1 text-[9px] font-medium text-white backdrop-blur-[1px]">
              {packSize}
            </span>
          ) : null}
        </div>
      </button>

      {product.hasBuyLink ? (
        <div className="px-3.5 pb-3">
          <a
            href={supplierListingBuyHref(kind, product.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full min-w-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition-all hover:bg-emerald-100 active:scale-[0.99]"
          >
            <span className="truncate">
              خرید از {businessName.trim() || "فروشگاه"}
            </span>
          </a>
        </div>
      ) : canInquire ? (
        <div className="flex items-center gap-2 px-3.5 pb-3">
          <button
            type="button"
            onClick={() => onInquire(product)}
            className={cn(
              "flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs transition-all active:scale-[0.99]",
              needsInquiry
                ? "border-slate-200 bg-slate-50 font-medium text-slate-700 hover:bg-slate-100"
                : "border-emerald-200/80 bg-emerald-50 font-semibold text-emerald-800 hover:bg-emerald-100",
            )}
          >
            {needsInquiry ? (
              <Clock3 className="size-4 shrink-0 text-slate-500" />
            ) : (
              <MessageCircle className="size-4 shrink-0 text-emerald-600" />
            )}
            <span className="truncate">
              {needsInquiry
                ? "استعلام زمان و قیمت بار جدید"
                : "استعلام قیمت و موجودی"}
            </span>
          </button>
          <a
            href={callPhone ? `tel:${callPhone}` : undefined}
            className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-[0.99]"
          >
            <Phone className="size-3.5" />
            تماس
          </a>
        </div>
      ) : null}
    </article>
  );
};
