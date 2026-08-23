"use client";

import { useState, useMemo, type ReactNode } from "react";
import { Image } from "@/components/app-image";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Heart,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Star,
  Truck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import {
  BUSINESS_KIND_LABELS,
  buildBusinessManageHref,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useStartConversation } from "@/features/chat/api/use-chat-actions.api";
import { useFollowBusiness } from "@/features/business-follows/api/use-follow-business.api";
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
import { ListingOwnerCard } from "@/features/follows/components/listing-owner-card.view";
import { resolveBusinessDisplayName } from "@/features/businesses/utils/business-display-name";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { EquipmentRequestSheet } from "@/features/equipment/components/equipment-request-sheet.view";
import { PriceInquirySheet } from "@/features/marketplace/price-inquiry-sheet.view";
import { supplyRequestCopy } from "@/features/marketplace/components/supply-request-form.shared";
import {
  buildDirectSupplyRequestHref,
  normalizeBusinessProductToCardItem,
  type BusinessProductCardItem,
} from "@/features/businesses/utils/business-product-card.utils";
import { formatCatalogSpecLine } from "@/features/supplier-products/utils/listing-display.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import {
  profileDisplayName,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import {
  INPUTS_SUPPLIER_ROLE_LABELS,
  PRODUCT_SUPPLIER_ROLE_LABELS,
  SUPPLIER_COOPERATION_TYPE_LABELS,
  SUPPLIER_PAYMENT_TERM_LABELS,
  ALL_SUPPLIER_TRANSACTION_TYPE_LABELS,
  parseActivityScopes,
  splitActivityScopes,
} from "@/features/suppliers/apply/supplier-apply.constants";
import { formatCatalogSlugLabels } from "@/features/businesses/utils/catalog-slug-label.utils";
import { TRUST_LEVEL_SHORT } from "@/features/trust/trust.types";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { cn } from "@/lib/utils";
import { asStringList } from "@/lib/as-string-list";
import { formatSupplierLastActiveLabel } from "@/lib/format-relative-time";
import { toast } from "sonner";

export type BusinessDetailViewProps = {
  slug: string;
  kind?: "PRODUCT" | "INPUTS";
};

type TabId = "products" | "farmers" | "about" | "reviews" | "contact";

const SURFACE = "#f5fbf2";
const CARD =
  "rounded-2xl border border-[#bdcabd]/35 bg-white shadow-[0_4px_20px_rgba(93,87,81,0.04)]";

const faNumber = (value: number) => value.toLocaleString("fa-IR");

const SectionHeading = ({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) => (
  <div className="mb-4 flex items-center justify-between gap-3">
    <h3 className="text-[17px] font-bold tracking-tight text-[#171d18]">
      {title}
    </h3>
    {action}
  </div>
);

const MetaDot = () => (
  <span className="mx-0.5 text-[#c5cbc5]" aria-hidden>
    ·
  </span>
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

const resolveRoleLine = (roles: unknown, kind: "PRODUCT" | "INPUTS" = "PRODUCT") => {
  const labelsMap =
    kind === "INPUTS" ? INPUTS_SUPPLIER_ROLE_LABELS : PRODUCT_SUPPLIER_ROLE_LABELS;
  const labels = asStringList(roles)
    .map((role) => labelsMap[role as keyof typeof labelsMap] ?? role)
    .filter(Boolean)
    .slice(0, 3);
  if (labels.length === 0) return null;
  return labels.join("، ");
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

export const BusinessDetailView = ({ slug, kind = "PRODUCT" }: BusinessDetailViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack(kind === "INPUTS" ? "/inputs" : "/suppliers");
  const { data: profile } = useProfile();
  const { data: business, isLoading, isError } = useBusinessBySlug(slug, kind);
  const { data: myBusinesses = [] } = useMyBusinesses(Boolean(profile?.id));
  const [requestOpen, setRequestOpen] = useState(false);
  const [inquiryProduct, setInquiryProduct] = useState<BusinessProductCardItem | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("products");
  const [reviewScore, setReviewScore] = useState(0);
  const [reviewBody, setReviewBody] = useState("");
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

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
    businessKind === "DRONE" || businessKind === "COMBINE";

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
  const createReviewMutation = useCreateBusinessReview(business?.id ?? 0);
  const {
    isFollowing,
    isPending: isFollowPending,
    toggle: toggleFollow,
  } = useFollowBusiness(business?.id ?? 0, {
    backlink: kind === "INPUTS" ? `/inputs/${slug}` : `/businesses/${slug}`,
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
          {
            ...product,
            kind: "SUPPLIER_CATALOG",
            specLine: formatCatalogSpecLine(product),
          },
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
          onClick={() => router.push("/suppliers")}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  const owner = mergedBusiness.owner;
  const coworkers = (mergedBusiness.coworkers ?? []) as BusinessCoworker[];
  const businessName = resolveBusinessDisplayName(mergedBusiness);
  const location = [mergedBusiness.cityName, mergedBusiness.provinceName]
    .filter(Boolean)
    .join("، ");
  const coverUrl = resolveStorageUrl(
    mergedBusiness.media?.coverUrl || mergedBusiness.coverPath,
  );
  const galleryUrls =
    mergedBusiness.media?.galleryUrls ??
    mergedBusiness.media?.gallery?.map((item) => item.url) ??
    mergedBusiness.galleryPaths ??
    [];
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
  const roleLine = resolveRoleLine(mergedBusiness.supplierRoles, kind);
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
  const offeredServices = asStringList(mergedBusiness.offeredServices);
  const interestTags = formatCatalogSlugLabels(mergedBusiness.interestTags);
  const activityCategories = formatCatalogSlugLabels(mergedBusiness.activityCategories);
  const isOwnBusiness =
    Boolean(profile?.id) &&
    (mergedBusiness.ownerUserId === profile?.id || owner?.id === profile?.id);

  const contactPhone =
    mergedBusiness.contactPhone?.trim() ||
    mergedBusiness.whatsappPhone?.trim() ||
    null;
  const contactEmail = mergedBusiness.contactEmail?.trim() || null;
  const instagramUrl = mergedBusiness.instagramUrl?.trim() || null;
  const addressLine = mergedBusiness.addressLine?.trim() || null;
  const hasMap =
    mergedBusiness.latitude != null &&
    mergedBusiness.longitude != null &&
    Number.isFinite(Number(mergedBusiness.latitude)) &&
    Number.isFinite(Number(mergedBusiness.longitude));

  const servicesLine =
    offeredServices.length > 0
      ? offeredServices.join("، ")
      : interestTags.length > 0
        ? interestTags.join("، ")
        : activityCategories.length > 0
          ? activityCategories.join("، ")
          : roleLine;

  const capabilityCards = (
    [
      {
        id: "products",
        icon: Package,
        value: faNumber(isEquipmentBusiness ? equipmentTotal : productsCount),
        label: isEquipmentBusiness ? "ماشین" : kind === "INPUTS" ? "نهاده" : "محصول",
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

  const openTab = (id: TabId) => setActiveTab(id);

  const openInquiry = (product: BusinessProductCardItem) => {
    setInquiryProduct(product);
  };

  const ownerUserId = mergedBusiness.ownerUserId ?? owner?.id ?? null;

  const openChat = () => {
    if (!ownerUserId) return;
    if (!profile?.id) {
      router.push(
        `/auth/signin?backlink=${encodeURIComponent(`/businesses/${slug}`)}`,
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

  const sectionTabs: Array<{ id: TabId; label: string }> = isEquipmentBusiness
    ? [
        { id: "products", label: "ماشین‌ها" },
        { id: "about", label: "درباره ما" },
        { id: "reviews", label: "نظرات" },
        { id: "contact", label: "ارتباط" },
      ]
    : [
        { id: "products", label: kind === "INPUTS" ? "نهاده‌ها" : "محصولات" },
        { id: "farmers", label: "کشاورزان همکار" },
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
      <header className="sticky top-0 z-40 border-b border-[#bdcabd]/25 bg-white/95 backdrop-blur-xl">
        <div className="flex items-center gap-2 px-4 py-2.5">
          <button
            type="button"
            onClick={goBack}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#3e4a40] transition hover:bg-[#f0f5ed] active:scale-95"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <p className="min-w-0 flex-1 truncate text-sm font-bold text-[#171d18]">
            {businessName}
          </p>
        </div>
      </header>

      <main>
        <section className="space-y-3.5 px-4 pt-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1.5">
              {isVerified ? (
                <div
                  className={
                    isGold
                      ? "inline-flex w-max items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-1"
                      : "inline-flex w-max items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1"
                  }
                >
                  <BadgeCheck
                    className={
                      isGold ? "size-3.5 text-amber-600" : "size-3.5 text-primary"
                    }
                  />
                  <span
                    className={
                      isGold
                        ? "text-[10px] font-bold tracking-wide text-amber-800"
                        : "text-[10px] font-bold tracking-wide text-primary"
                    }
                  >
                    {trustLabel ?? (isGold ? "منتخب" : "تأمین‌کننده تأیید شده")}
                  </span>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[1.45rem] font-bold leading-8 tracking-tight text-[#171d18]">
                  {businessName}
                </h1>
                {mergedBusiness.status && mergedBusiness.status !== "ACTIVE" ? (
                  <BusinessStatusBadge
                    status={mergedBusiness.status}
                    size="sm"
                  />
                ) : null}
              </div>

              {roleLine ? (
                <p className="text-[13px] font-medium leading-6 text-[#3e4a40]">
                  {roleLine}
                </p>
              ) : null}
              {transactionLine ? (
                <p className="text-[12px] leading-6 text-[#5d6b5f]">
                  <span className="font-semibold text-[#3e4a40]">نوع معامله:</span>{" "}
                  {transactionLine}
                </p>
              ) : null}
              {cooperationLine ? (
                <p className="text-[12px] leading-6 text-[#5d6b5f]">
                  <span className="font-semibold text-[#3e4a40]">نوع همکاری:</span>{" "}
                  {cooperationLine}
                </p>
              ) : null}
              {paymentLine ? (
                <p className="text-[12px] leading-6 text-[#5d6b5f]">
                  <span className="font-semibold text-[#3e4a40]">شرایط پرداخت:</span>{" "}
                  {paymentLine}
                </p>
              ) : null}
              {activityCategories.length > 0 ? (
                <p className="text-[12px] leading-6 text-[#5d6b5f]">
                  <span className="font-semibold text-[#3e4a40]">حوزه فعالیت:</span>{" "}
                  {activityCategories.join("، ")}
                </p>
              ) : null}
            </div>

            {!isOwnBusiness ? (
              <div className="flex shrink-0 items-start gap-2 pt-0.5">
                <button
                  type="button"
                  disabled={isFollowPending}
                  onClick={toggleFollow}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full border transition active:scale-95",
                    isFollowing
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-[#bdcabd]/50 bg-white text-[#3e4a40] shadow-sm hover:bg-[#f0f5ed]",
                  )}
                  aria-label={isFollowing ? "لغو دنبال" : "دنبال کردن"}
                >
                  <Heart
                    className={cn(
                      "size-4 transition",
                      isFollowing && "fill-primary text-primary",
                    )}
                  />
                </button>
                <button
                  type="button"
                  disabled={!ownerUserId || startDirect.isPending}
                  onClick={openChat}
                  className="flex size-10 items-center justify-center rounded-full border border-primary/25 bg-primary text-white shadow-[0_6px_16px_rgba(0,106,55,0.22)] transition hover:bg-primary/90 active:scale-95 disabled:opacity-50"
                  aria-label="گفتگو"
                >
                  {startDirect.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <MessageCircle className="size-4" />
                  )}
                </button>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-y-1.5 text-[12px] leading-5 text-[#3e4a40]">
            {location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5 opacity-70" />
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
                <Star className="size-3.5 fill-amber-500 text-amber-500" />
                <span className="font-bold tabular-nums text-[#171d18]">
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
            {memberSince ? (
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3.5 opacity-70" />
                عضویت از {memberSince}
              </span>
            ) : null}
          </div>
        </section>

        <nav className="sticky top-[53px] z-30 mt-4 flex h-11 items-center gap-5 overflow-x-auto border-b border-[#bdcabd]/40 bg-white/90 px-4 backdrop-blur-xl scrollbar-none">
          {sectionTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => openTab(tab.id)}
              className={cn(
                "-mb-px flex h-full shrink-0 items-center whitespace-nowrap border-b-2 text-[13px] transition",
                activeTab === tab.id
                  ? "border-primary font-bold text-primary"
                  : "border-transparent font-medium text-[#6e7a6f] hover:text-[#171d18]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="px-4 pt-5 pb-6">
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
                action={
                  (isEquipmentBusiness ? equipmentTotal : productsCount) > 0 ? (
                    <span className="text-[12px] font-semibold text-primary">
                      {faNumber(
                        isEquipmentBusiness ? equipmentTotal : productsCount,
                      )}{" "}
                      {isEquipmentBusiness
                        ? "ماشین"
                        : kind === "INPUTS"
                          ? "نهاده"
                          : "محصول"}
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
                <p className="rounded-2xl border border-dashed border-[#bdcabd] bg-white/70 py-10 text-center text-sm text-[#6e7a6f]">
                  هنوز {kind === "INPUTS" ? "نهاده‌ای" : "محصولی"} ثبت نشده
                </p>
              ) : (
                <div className="space-y-3">
                  {products.map((product, index) => (
                    <SupplyProductCard
                      key={product.id}
                      product={product}
                      locationFallback={location}
                      aboveFold={index === 0}
                      onInquire={openInquiry}
                      canInquire={!isOwnBusiness}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {activeTab === "farmers" && !isEquipmentBusiness ? (
            <section>
              <SectionHeading
                title="کشاورزان همکار"
                action={
                  coworkers.length > 0 ? (
                    <span className="rounded-full bg-[#eaf0e7] px-2.5 py-1 text-[10px] font-bold text-[#6e7a6f]">
                      {faNumber(coworkers.length)} نفر
                    </span>
                  ) : null
                }
              />
              {coworkers.length === 0 ? (
                <div className={cn(CARD, "px-4 py-8 text-center")}>
                  <Users className="mx-auto size-8 text-[#bdcabd]" />
                  <p className="mt-3 text-sm font-medium text-[#171d18]">
                    هنوز کشاورز همکاری ثبت نشده
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#6e7a6f]">
                    شبکه همکاران این تأمین‌کننده به‌زودی تکمیل می‌شود
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {coworkers.map((coworker) => {
                    const avatarUrl = resolveStorageUrl(
                      coworker.avatarUrl ?? coworker.avatarPath,
                    );
                    return (
                      <div
                        key={coworker.id}
                        className={cn(CARD, "overflow-hidden")}
                      >
                        <div className="flex items-center gap-3 p-4">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-[#e7ded6]">
                            {avatarUrl ? (
                              <Image
                                src={avatarUrl}
                                alt=""
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex size-full items-center justify-center text-sm font-bold text-[#68625b]">
                                <CoworkerInitials name={coworker.name} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-[#171d18]">
                              {coworker.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#6e7a6f]">
                              {[coworker.specialty, coworker.phone]
                                .filter(Boolean)
                                .join(" · ") || "کشاورز همکار"}
                            </p>
                            {coworker.description ? (
                              <p className="mt-1 line-clamp-2 whitespace-pre-line text-[11px] leading-5 text-[#6e7a6f]">
                                {coworker.description}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : null}

          {activeTab === "about" ? (
            <section className="space-y-4">
              <BusinessMediaHero
                coverUrl={coverUrl}
                galleryUrls={galleryUrls}
                video={introVideo}
                className="h-56!"
              />

              {servicesLine ? (
                <p className="rounded-xl bg-[#eaf0e7]/80 px-3.5 py-3 text-[13px] leading-6 text-[#171d18]">
                  <span className="font-bold text-primary">
                    {interestTags.length > 0 || activityCategories.length > 0
                      ? "محصولات و حوزه‌ها: "
                      : "خدمات ما: "}
                  </span>
                  {servicesLine}
                </p>
              ) : null}

              {mergedBusiness.status === "ACTIVE" ? (
                <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-linear-to-l from-primary/5 to-primary/12 px-4 py-3">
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
                  <SectionHeading title="قابلیت‌های تأمین" />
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
                    backlink={`/businesses/${slug}`}
                    label="مدیر و رابط کسب‌وکار"
                    className="mx-0 mt-0 rounded-2xl border border-[#bdcabd]/35 bg-white px-1 shadow-[0_4px_20px_rgba(93,87,81,0.04)]"
                  />
                ) : null}

                <SectionHeading title="درباره ما" />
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
              </div>
            </section>
          ) : null}

          {activeTab === "reviews" ? (
            <section className="space-y-3">
              <SectionHeading title="نظرات" />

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
                          {profileDisplayName(review.user)}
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
              <SectionHeading title="ارتباط با ما" />
              <div className={cn(CARD, "space-y-4 p-4")}>
                {hasMap ? (
                  <ProductDetailMap
                    latitude={Number(mergedBusiness.latitude)}
                    longitude={Number(mergedBusiness.longitude)}
                    showTitle={false}
                    previewHeight="180px"
                  />
                ) : null}

                <div className="grid grid-cols-1 gap-2.5">
                  {contactPhone ? (
                    <a
                      href={`tel:${contactPhone}`}
                      className="flex items-center gap-3 rounded-xl bg-[#f5fbf2] px-3 py-3 text-sm font-medium transition hover:bg-[#eaf0e7]"
                    >
                      <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Phone className="size-4" />
                      </span>
                      <span dir="ltr">{contactPhone}</span>
                    </a>
                  ) : null}
                  {contactEmail ? (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="flex min-w-0 items-center gap-3 rounded-xl bg-[#f5fbf2] px-3 py-3 text-sm font-medium transition hover:bg-[#eaf0e7]"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Mail className="size-4" />
                      </span>
                      <span className="truncate">{contactEmail}</span>
                    </a>
                  ) : null}
                  {instagramUrl ? (
                    <a
                      href={
                        instagramUrl.startsWith("http")
                          ? instagramUrl
                          : `https://instagram.com/${instagramUrl.replace(/^@/, "")}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl bg-[#f5fbf2] px-3 py-3 text-sm font-medium transition hover:bg-[#eaf0e7]"
                    >
                      <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Instagram className="size-4" />
                      </span>
                      <span>
                        {instagramUrl.startsWith("http")
                          ? "صفحه اینستاگرام"
                          : instagramUrl.startsWith("@")
                            ? instagramUrl
                            : `@${instagramUrl}`}
                      </span>
                    </a>
                  ) : null}
                </div>

                {addressLine || location ? (
                  <div className="flex items-start gap-3 border-t border-[#bdcabd]/40 pt-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <MapPin className="size-4" />
                    </span>
                    <span className="pt-1.5 text-sm font-medium leading-6 text-[#171d18]">
                      {addressLine || location}
                    </span>
                  </div>
                ) : !hasMap &&
                  !contactPhone &&
                  !contactEmail &&
                  !instagramUrl ? (
                  <p className="text-sm text-[#6e7a6f]">
                    اطلاعات تماسی ثبت نشده است.
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}
        </div>
      </main>

      {isOwnBusiness ? (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-[#bdcabd]/30 bg-white/95 px-4 py-3 backdrop-blur-xl">
          <Button asChild variant="outline" className="h-11 w-full rounded-xl">
            <Link href={buildBusinessManageHref(business.id, kind)}>
              مدیریت {BUSINESS_KIND_LABELS[kind]}
            </Link>
          </Button>
        </footer>
      ) : isEquipmentBusiness ? (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-[#bdcabd]/25 bg-white/95 px-4 py-3 backdrop-blur-xl">
          <Button
            className="h-12 w-full rounded-xl bg-primary text-sm font-bold shadow-[0_8px_20px_rgba(0,106,55,0.22)] transition active:scale-[0.99]"
            onClick={() => setRequestOpen(true)}
          >
            درخواست تأمین
          </Button>
        </footer>
      ) : (
        <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-[#bdcabd]/25 bg-white/95 px-4 py-3 backdrop-blur-xl">
          <Button
            className="h-12 w-full rounded-xl bg-primary text-sm font-bold shadow-[0_8px_20px_rgba(0,106,55,0.22)] transition active:scale-[0.99]"
            onClick={() =>
              navigateToProtectedRoute(
                buildDirectSupplyRequestHref(slug, undefined, kind),
              )
            }
          >
            {supplyRequestCopy(kind).bannerCta}
          </Button>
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
    </div>
  );
};

const SupplyProductCard = ({
  product,
  locationFallback,
  aboveFold,
  onInquire,
  canInquire,
}: {
  product: BusinessProductCardItem;
  locationFallback: string;
  aboveFold?: boolean;
  onInquire: (product: BusinessProductCardItem) => void;
  canInquire: boolean;
}) => {
  const origin =
    product.originLabel ||
    [product.cityName, product.provinceName].filter(Boolean).join("، ") ||
    locationFallback;

  return (
    <div
      className={cn(
        CARD,
        "group flex h-[9.25rem] flex-row-reverse overflow-hidden transition active:scale-[0.995]",
      )}
    >
      <div className="relative w-[38%] overflow-hidden bg-[#f0f5ed]">
        {product.coverImageUrl ? (
          <Image
            src={product.coverImageUrl}
            alt=""
            fill
            unoptimized
            aboveFold={aboveFold}
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[#bdcabd]">
            <Package className="size-6" />
          </div>
        )}
      </div>

      <div className="flex w-[62%] flex-col justify-between p-3.5">
        <div>
          <h4 className="line-clamp-1 text-[14px] font-bold leading-6 text-[#171d18]">
            {product.title}
          </h4>
          <div className="mt-1.5 flex flex-col gap-1">
            {product.specLine ? (
              <p className="line-clamp-2 text-[10px] leading-4 text-[#6e7a6f]">
                {product.specLine}
              </p>
            ) : origin ? (
              <div className="flex items-center gap-1 text-[10px] text-[#6e7a6f]">
                <MapPin className="size-3 shrink-0 opacity-80" />
                <span className="truncate">مبدأ: {origin}</span>
              </div>
            ) : null}
            {product.weightLabel ? (
              <div className="flex items-center gap-1 text-[10px] text-[#6e7a6f]">
                <Package className="size-3 shrink-0 opacity-80" />
                <span className="truncate">{product.weightLabel}</span>
              </div>
            ) : null}
            {product.priceLabel ? (
              <p className="truncate text-[11px] font-bold text-[#171d18]">
                {product.priceLabel}
              </p>
            ) : null}
          </div>
        </div>
        {canInquire ? (
          <button
            type="button"
            onClick={() => onInquire(product)}
            className="w-full rounded-lg border border-primary/80 py-1.5 text-[11px] font-bold text-primary transition hover:bg-primary/5 active:scale-[0.98]"
          >
            استعلام قیمت
          </button>
        ) : null}
      </div>
    </div>
  );
};
