"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ChevronRight,
  Map as MapIcon,
  MapPin,
  Megaphone,
  Plus,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApplyCategorySheet,
  buildApplyHref,
} from "@/features/businesses/components/apply-category-sheet.view";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { useMySupplierApplicationsList } from "@/features/businesses/api/use-my-supplier-application.api";
import { categoriesOccupiedByBusiness } from "@/features/businesses/utils/marketplace-labels.utils";
import { useEquipmentFeed } from "@/features/equipment/api/use-equipment.api";
import {
  AvailabilityBadge,
  EquipmentKindIcon,
} from "@/features/equipment/components/equipment-badges";
import { EquipmentRequestSheet } from "@/features/equipment/components/equipment-request-sheet.view";
import {
  EQUIPMENT_LIST_SUBTITLES,
  equipmentMapPath,
} from "@/features/equipment/equipment-routes";
import {
  EQUIPMENT_KIND_LABELS,
  EQUIPMENT_MODE_LABELS,
  PRICING_BASIS_LABELS,
  type EquipmentKind,
  type EquipmentMode,
} from "@/features/equipment/types";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { PromotionListingBadge } from "@/features/profile/listings/promotion/components/promotion-listing-badge.view";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useComingSoonRouteGuard } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { cn } from "@/lib/utils";

type EquipmentListPageViewProps = {
  kind: EquipmentKind;
};

export const EquipmentListPageView = ({ kind }: EquipmentListPageViewProps) => {
  const router = useRouter();
  const listPath = kind === "DRONE" ? "/equipment/drone" : "/equipment/combine";
  const blocked = useComingSoonRouteGuard(listPath);
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [mode, setMode] = useState<EquipmentMode | undefined>();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [applySheetOpen, setApplySheetOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);

  const { data: myBusinesses = [], isLoading: myBizLoading } = useMyBusinesses(isAuthenticated);
  const { data: myApplications = [], isLoading: myAppLoading } =
    useMySupplierApplicationsList(isAuthenticated);

  const ownsThisKind = useMemo(() => {
    for (const business of myBusinesses) {
      if (business.status !== "ACTIVE") continue;
      if (categoriesOccupiedByBusiness(business).includes(kind)) return true;
    }
    for (const application of myApplications) {
      if (application.status !== "PENDING" && application.status !== "APPROVED") continue;
      if (application.applicationCategory === kind) return true;
      if ((application.equipmentCapabilities ?? []).includes(kind)) return true;
    }
    return false;
  }, [kind, myApplications, myBusinesses]);

  const applyOptions = useMemo(
    () =>
      ownsThisKind
        ? []
        : [
            {
              category: kind,
              title: EQUIPMENT_KIND_LABELS[kind],
              subtitle:
                kind === "DRONE"
                  ? "سم‌پاشی، بذرپاشی و مانیتورینگ با اپراتور"
                  : "برداشت و اجاره کمباین با اپراتور",
              href: buildApplyHref(kind),
            },
          ],
    [kind, ownsThisKind],
  );

  const canShowApply =
    !isAuthenticated || (!myBizLoading && !myAppLoading && applyOptions.length > 0);

  const mapHref = equipmentMapPath(kind);

  const openApplySheet = () => {
    if (!isAuthenticated) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(listPath)}`;
      return;
    }
    setApplySheetOpen(true);
  };

  const feed = useEquipmentFeed({
    equipmentKind: kind,
    mode,
    search: debouncedSearch.trim() || undefined,
    limit: 30,
    availableOnly: false,
  });

  const items = feed.data?.data ?? [];
  const emptyHint = "ماشینی با این فیلترها پیدا نشد.";

  if (blocked) return null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-muted/20 pb-24" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold">{EQUIPMENT_KIND_LABELS[kind]}</h1>
            <p className="text-[11px] text-muted-foreground">{EQUIPMENT_LIST_SUBTITLES[kind]}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (profileLoading) return;
              if (!isAuthenticated) {
                window.location.href = `/auth/signin?backlink=${encodeURIComponent(listPath)}`;
                return;
              }
              setRequestOpen(true);
            }}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition active:scale-95"
            aria-label={`درخواست به همه ${EQUIPMENT_KIND_LABELS[kind]}`}
            title="درخواست به همه"
          >
            <Megaphone className="size-4" />
          </button>
          <Link
            href={mapHref}
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95"
            aria-label="نمایش روی نقشه"
            title="نمایش روی نقشه"
          >
            <MapIcon className="size-4" />
          </Link>
          {canShowApply ? (
            <button
              type="button"
              onClick={openApplySheet}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95"
              aria-label="ارائه‌دهنده شوید"
              title="ارائه‌دهنده شوید"
            >
              <Plus className="size-5" />
            </button>
          ) : null}
        </div>

        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو برند، مدل یا عنوان..."
              className="h-11 rounded-xl border-border/80 bg-muted/30 pr-9"
            />
          </div>
        </div>

        <div className="scrollbar-none flex gap-2 overflow-x-auto px-4 pb-3">
          <FilterChip
            active={mode === "SERVICE"}
            onClick={() => setMode(mode === "SERVICE" ? undefined : "SERVICE")}
            label="سرویس با اپراتور"
          />
          <FilterChip
            active={mode === "RENTAL"}
            onClick={() => setMode(mode === "RENTAL" ? undefined : "RENTAL")}
            label="اجاره"
          />
        </div>
      </header>

      <div className="flex-1 space-y-3 px-4 py-4">
        {feed.isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-2xl" />
          ))
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-10 text-center shadow-sm">
            <MapPin className="mx-auto size-8 text-muted-foreground/40" />
            <p className="mt-3 text-[13px] font-medium">نتیجه‌ای پیدا نشد</p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{emptyHint}</p>
            {canShowApply ? (
              <Button className="mt-5 rounded-xl" onClick={openApplySheet}>
                ارائه‌دهنده شوید
              </Button>
            ) : null}
          </div>
        ) : (
          items.map((item) => {
            const cover = resolveStorageUrl(
              item.coverImage ?? item.images?.[0]?.url ?? item.images?.[0]?.path,
            );
            return (
              <Link
                key={item.id}
                href={`/equipment/${item.id}`}
                className="flex gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-sm transition hover:border-primary/40 active:scale-[0.99]"
              >
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {cover ? (
                    <Image src={cover} alt={item.title} fill unoptimized className="object-cover" sizes="96px" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                      <EquipmentKindIcon kind={item.equipmentKind} className="size-8 opacity-30" />
                    </div>
                  )}
                  <span
                    className={cn(
                      "absolute right-1 top-1 flex size-6 items-center justify-center rounded-full text-white shadow",
                      item.equipmentKind === "DRONE" ? "bg-sky-600" : "bg-amber-600",
                    )}
                  >
                    <EquipmentKindIcon kind={item.equipmentKind} className="size-3.5" />
                  </span>
                  <PromotionListingBadge
                    promotionTier={item.promotionTier}
                    promotionBadgeLabel={item.promotionBadgeLabel}
                    promotionDiscountPercent={item.promotionDiscountPercent}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <AvailabilityBadge available={item.isAvailable} />
                      <h2 className="mt-0.5 line-clamp-1 text-[14px] font-bold">{item.title}</h2>
                    </div>
                    {item.distanceKm != null ? (
                      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary tabular-nums">
                        {item.distanceKm.toLocaleString("fa-IR")} کیلومتر
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                    {item.businessName}
                    {item.cityName ? ` · ${item.cityName}` : ""}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {(item.modes ?? []).map((m) => (
                      <span key={m} className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {EQUIPMENT_MODE_LABELS[m]}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[13px] font-bold text-primary">
                    {formatPrice(item.priceRate)}
                    <span className="mr-1 text-[10px] font-normal text-muted-foreground">
                      / {PRICING_BASIS_LABELS[item.pricingBasis]}
                    </span>
                  </p>
                </div>
              </Link>
            );
          })
        )}
      </div>

      {items.length > 0 ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
          <Link
            href={mapHref}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-semibold text-background shadow-lg shadow-black/20 transition active:scale-95"
          >
            <MapIcon className="size-4" />
            نمایش روی نقشه
          </Link>
        </div>
      ) : null}

      <ApplyCategorySheet
        open={applySheetOpen}
        onOpenChange={setApplySheetOpen}
        options={applyOptions}
        title="ارائه‌دهنده این خدمت شوید"
      />

      <EquipmentRequestSheet
        open={requestOpen}
        onOpenChange={setRequestOpen}
        equipmentKind={kind}
        visibility="OPEN_BID"
        defaultTitle={
          kind === "DRONE" ? "درخواست خدمات پهپاد" : "درخواست خدمات کمباین"
        }
      />
    </div>
  );
};

const FilterChip = ({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition",
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-background text-muted-foreground",
    )}
  >
    {label}
  </button>
);
