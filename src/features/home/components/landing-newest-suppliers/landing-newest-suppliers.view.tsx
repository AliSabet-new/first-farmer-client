"use client";

import { BadgeCheck, ChevronLeft } from "lucide-react";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/free-mode";

import { Link } from "@/components/link";
import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { LandingNewestSuppliersShimmer } from "@/features/home/components/landing-shimmers";
import { cn } from "@/lib/utils";

import {
  useLandingNewestSuppliers,
  type LandingNewestSupplier,
  type LandingNewestSupplierKind,
} from "@/features/home/components/landing-newest-suppliers/api/use-landing-newest-suppliers.api";

const KIND_TONE: Record<
  LandingNewestSupplierKind,
  { avatar: string; catalog: string }
> = {
  PRODUCT: {
    avatar: "border-emerald-200 bg-emerald-50 text-emerald-800",
    catalog:
      "border-emerald-200/60 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  },
  INPUTS: {
    avatar: "border-emerald-200 bg-emerald-50 text-emerald-800",
    catalog:
      "border-emerald-200/60 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  },
  EQUIPMENT: {
    avatar: "border-blue-200 bg-blue-50 text-blue-800",
    catalog: "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100",
  },
};

const parseListingMeta = (raw?: string | null) => {
  const text = raw?.trim();
  if (!text) return null;
  const sep = text.indexOf(":");
  if (sep > 0) {
    const label = text.slice(0, sep).trim();
    const value = text.slice(sep + 1).trim();
    if (label && value) {
      const shortLabel = label.includes("ظرفیت")
        ? "ظرفیت تامین"
        : label.includes("سفارش")
          ? "حداقل سفارش"
          : label;
      return { label: shortLabel, value };
    }
  }
  return { label: "", value: text };
};

const ListingTile = ({
  href,
  title,
  src,
  priceLabel,
  qtyLabel,
  capacityLabel,
}: {
  href: string;
  title: string;
  src: string | null;
  priceLabel: string;
  qtyLabel?: string | null;
  capacityLabel?: string | null;
}) => {
  const price = priceLabel.trim();
  const meta =
    parseListingMeta(qtyLabel) ?? parseListingMeta(capacityLabel);

  return (
    <Link
      href={href}
      className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-100 bg-white active:opacity-90"
    >
      <span className="relative aspect-square w-full bg-gray-50">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            className="absolute inset-0 size-full object-cover object-center"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-sm font-bold text-gray-300">
            {title.slice(0, 1)}
          </span>
        )}
        {meta ? (
          <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/40 to-transparent px-1.5 pb-1.5 pt-6 text-right">
            {meta.label ? (
              <span className="block truncate text-[9px] leading-3 font-medium text-white/80">
                {meta.label}
              </span>
            ) : null}
            <span className="block truncate text-[10px] leading-3.5 font-bold tabular-nums text-white">
              {meta.value}
            </span>
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5 px-1.5 py-1 text-right">
        <span className="truncate text-[11px] leading-4 font-semibold text-gray-900">
          {title}
        </span>
        {price ? (
          <span className="truncate text-[10px] leading-3 font-bold tabular-nums text-primary">
            {price}
          </span>
        ) : null}
      </span>
    </Link>
  );
};

const listingDetailHref = (stallHref: string, listingId: number) =>
  `${stallHref}/items/${listingId}`;

const SupplierCard = ({ stall }: { stall: LandingNewestSupplier }) => {
  const tone = KIND_TONE[stall.kind] ?? KIND_TONE.PRODUCT;
  const catalogCount = stall.listingCount || stall.listings.length;
  const isOnlineStore = stall.listingMode === "BUY_LINK";
  const profileAboutHref = `${stall.href}?tab=about`;
  const catalogHref = stall.href;
  return (
    <article className="relative z-0 flex h-full w-full flex-col justify-between rounded-2xl border border-gray-200/90 bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="mb-2 flex items-start justify-between gap-2">
        <Link
          href={profileAboutHref}
          className="flex min-w-0 flex-1 items-center gap-2 text-right transition hover:opacity-90"
        >
          <span className="relative shrink-0">
            <span
              className={cn(
                "flex size-11 items-center justify-center overflow-hidden rounded-lg border text-base font-bold",
                tone.avatar,
              )}
            >
              {stall.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={stall.logoUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className="size-full object-cover"
                />
              ) : (
                stall.name.slice(0, 1)
              )}
            </span>
            <span className="absolute -right-1 -bottom-1 flex items-center justify-center rounded-full border border-white bg-emerald-600 p-0.5 text-white">
              <BadgeCheck className="size-2.5" />
            </span>
          </span>
          <div className="min-w-0 text-right">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[13px] font-bold text-gray-900">
                {stall.name}
              </span>
              <span className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                تأیید رسمی
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px] leading-4 text-gray-600">
              {stall.cityName ? (
                <>
                  <span className="truncate">{stall.cityName}</span>
                  <span>•</span>
                </>
              ) : null}
              {isOnlineStore ? (
                <>
                  <span className="shrink-0 font-extrabold text-sky-800">
                    فروشگاه آنلاین
                  </span>
                  <span>•</span>
                </>
              ) : null}
              <span className="truncate">تأمین‌کننده {stall.kindLabel}</span>
              {stall.averageScore != null ? (
                <>
                  <span>•</span>
                  <span className="font-bold text-amber-600">
                    ★ {stall.averageScore.toLocaleString("fa-IR")}
                  </span>
                </>
              ) : null}
              {(stall.reviewCount ?? 0) > 0 ? (
                <span className="text-gray-400">
                  ({stall.reviewCount.toLocaleString("fa-IR")} نظر)
                </span>
              ) : (
                <span className="text-gray-400">بدون نظر</span>
              )}
            </div>
          </div>
        </Link>
        <Link
          href={profileAboutHref}
          className="mt-0.5 flex shrink-0 items-center rounded-lg p-1 text-emerald-700 transition hover:bg-emerald-50 hover:text-emerald-800"
          aria-label={`پروفایل ${stall.name}`}
        >
          <ChevronLeft className="size-3.5" />
        </Link>
      </div>

      <div className="relative z-10 mb-2.5 grid grid-cols-3 gap-1.5">
        {stall.listings.map((item) => (
          <ListingTile
            key={item.id}
            href={listingDetailHref(stall.href, item.id)}
            title={item.title}
            src={item.imageUrl}
            priceLabel={item.priceLabel}
            qtyLabel={item.qtyLabel}
            capacityLabel={item.capacityLabel}
          />
        ))}
      </div>

      <div className="border-t border-gray-100 pt-2">
        {isOnlineStore ? (
          <Link
            href={catalogHref}
            className="flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[12px] font-bold text-sky-800 transition hover:bg-sky-100 active:scale-[0.99]"
          >
            <span className="truncate">مشاهده همه کالاها و خرید آنلاین</span>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href={catalogHref}
              className={cn(
                "flex min-h-9 flex-1 items-center justify-center rounded-xl border px-2 py-2 text-center text-[11px] leading-tight font-bold transition active:scale-95",
                tone.catalog,
              )}
            >
              مشاهده همه کالاها
            </Link>
            <Link
              href={`${stall.href}?inquiry=1`}
              className="flex min-h-9 flex-1 items-center justify-center rounded-xl bg-emerald-600 px-2 py-2 text-center text-xs leading-tight font-bold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
            >
              استعلام قیمت
            </Link>
          </div>
        )}
      </div>
    </article>
  );
};

export const LandingNewestSuppliers = ({
  initialData,
}: {
  initialData?: LandingNewestSupplier[];
}) => {
  const { data, isLoading } = useLandingNewestSuppliers(initialData);
  const items: LandingNewestSupplier[] = data ?? [];

  if (isLoading) return <LandingNewestSuppliersShimmer />;
  if (items.length === 0) return null;

  return (
    <section
      aria-label="جدیدترین تأمین‌کنندگان معتبر"
      className="mx-auto w-full max-w-md py-3"
    >
      <LandingSectionHeader title="جدیدترین تأمین‌کنندگان معتبر" />
      <div className="mt-3 overflow-x-clip px-3">
        <Swiper
          modules={[FreeMode]}
          dir="rtl"
          freeMode={{ enabled: true, momentumRatio: 0.65 }}
          spaceBetween={12}
          slidesPerView={1.12}
          threshold={6}
          touchAngle={45}
          preventClicks
          preventClicksPropagation
          className="overflow-visible! [&_.swiper-wrapper]:items-stretch"
        >
          {items.map((stall) => (
            <SwiperSlide
              key={`${stall.kind}:${stall.id}`}
              className="flex! h-auto!"
            >
              <div className="flex h-full w-full pb-1">
                <SupplierCard stall={stall} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};
