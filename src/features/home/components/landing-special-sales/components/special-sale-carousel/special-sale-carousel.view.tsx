"use client";

import { MapPin } from "lucide-react";
import { ListingImage } from "@/components/app-image";
import Link from "next/link";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import type { LandingSpecialSaleItem } from "@/features/home/components/landing-special-sales/api/landing-special-sales.types";

import "swiper/css";
import "swiper/css/free-mode";

type SpecialSaleCarouselProps = {
  items: LandingSpecialSaleItem[];
};

const SPECIAL_SALE_IMAGE_SIZES = "(max-width: 28rem) 82vw, 22rem";

export const SpecialSaleCarousel = ({ items }: SpecialSaleCarouselProps) => {
  return (
    <Swiper
      modules={[FreeMode]}
      dir="rtl"
      freeMode={{ enabled: true, momentumRatio: 0.65 }}
      spaceBetween={12}
      slidesPerView={1.22}
      className="overflow-visible!"
    >
      {items.map((item) => {
        const hasDiscount =
          item.discountPercent != null && item.discountedPriceLabel != null;

        return (
          <SwiperSlide key={`${item.href}-${item.id}`} className="h-auto!">
            <Link
              href={item.href}
              className="group flex h-full flex-col overflow-hidden rounded-xl bg-card ring-1 ring-border/60 transition duration-200 hover:-translate-y-0.5 hover:ring-primary/30 hover:shadow-[0_16px_32px_-20px_rgba(0,140,69,0.55)]"
            >
              <div className="relative aspect-[2.25/1] overflow-hidden bg-muted">
                  <ListingImage
                  kind={item.href.startsWith("/ads") ? "ad" : "product"}
                  src={item.coverImageUrl}
                  alt={item.title}
                  fill
                  sizes={SPECIAL_SALE_IMAGE_SIZES}
                  className="object-cover transition duration-500 group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-black/25 to-transparent" />

                {item.discountPercent != null ? (
                  <span className="absolute end-2 top-2 z-10 rounded-md bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm tabular-nums">
                    {item.discountPercent.toLocaleString("fa-IR")}٪
                  </span>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5 px-3 py-2.5 text-right">
                <h3 className="line-clamp-1 text-[13px] font-bold leading-tight text-foreground">
                  {item.title}
                </h3>

                {item.cityName ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                    <span className="inline-flex max-w-full items-center gap-1 truncate">
                      <MapPin size={12} className="shrink-0 text-primary/70" />
                      <span className="truncate">{item.cityName}</span>
                    </span>
                  </div>
                ) : null}

                <div className="flex items-end justify-between gap-2 border-t border-border/50 pt-2">
                  <div className="min-w-0">
                    {hasDiscount ? (
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-[14px] font-extrabold text-rose-600 tabular-nums">
                          {item.discountedPriceLabel}
                          <span className="ms-1 text-[10px] font-medium text-muted-foreground">
                            تومان
                          </span>
                        </span>
                        {item.priceLabel ? (
                          <span className="text-[11px] text-muted-foreground line-through tabular-nums">
                            {item.priceLabel}
                          </span>
                        ) : null}
                      </div>
                    ) : item.priceLabel ? (
                      <span className="text-[14px] font-extrabold text-primary tabular-nums">
                        {item.priceLabel}
                        <span className="ms-1 text-[10px] font-medium text-muted-foreground">
                          تومان
                        </span>
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            </Link>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
};
