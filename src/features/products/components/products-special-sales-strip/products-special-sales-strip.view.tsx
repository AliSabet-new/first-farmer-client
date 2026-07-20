"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { Link as AppLink } from "@/components/link";
import { AdsSpecialSalesStripShimmer } from "@/features/ads/components/ads-shimmer";
import { useProductSpecialSales } from "@/features/products/api/use-product-special-sales.api";

import "swiper/css";
import "swiper/css/free-mode";

export const ProductsSpecialSalesStrip = () => {
  const { data: items = [], isLoading } = useProductSpecialSales(6);

  if (isLoading) {
    return <AdsSpecialSalesStripShimmer />;
  }

  if (items.length === 0) return null;

  return (
    <section className="mx-auto mb-2 mt-1 w-full overflow-hidden rounded-xl border border-rose-100/60 bg-gradient-to-b from-slate-50 via-white to-rose-50/30 py-2.5">
      <div className="mb-2 flex items-center justify-between px-3">
        <div className="text-right">
          <h2 className="text-sm font-bold text-gray-900">پیشنهادات منتخب</h2>
          <p className="text-[11px] text-gray-500">فروش ویژه محصولات</p>
        </div>
        <AppLink href="/special-sales?tab=products" className="text-xs font-semibold text-newreezGreen">
          مشاهده همه
        </AppLink>
      </div>

      <Swiper
        modules={[Autoplay, FreeMode]}
        freeMode
        autoplay={{ delay: 4500, disableOnInteraction: false }}
        spaceBetween={8}
        slidesPerView="auto"
        className="!px-3"
      >
        {items.map((item) => (
          <SwiperSlide key={item.id} style={{ width: "220px" }}>
            <Link
              href={item.href}
              className="flex h-[96px] overflow-hidden rounded-xl border border-rose-100 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative h-full w-20 shrink-0">
                <Image src={item.coverImageUrl} alt={item.title} fill className="object-cover" />
                {item.discountPercent != null && (
                  <span className="absolute left-1 top-1 rounded bg-rose-500 px-1 py-0.5 text-[9px] font-bold text-white">
                    {item.discountPercent}%
                  </span>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between p-2 text-right">
                <h3 className="line-clamp-2 text-[11px] font-bold text-gray-900">{item.title}</h3>
                <div className="space-y-0.5">
                  {item.cityName && (
                    <div className="flex items-center justify-end gap-1 text-[10px] text-gray-500">
                      <span className="truncate">{item.cityName}</span>
                      <MapPin size={10} />
                    </div>
                  )}
                  {item.discountedPriceLabel ? (
                    <div className="text-[11px] font-bold text-emerald-700">{item.discountedPriceLabel} تومان</div>
                  ) : item.priceLabel ? (
                    <div className="text-[11px] font-bold text-gray-700">{item.priceLabel} تومان</div>
                  ) : null}
                </div>
              </div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};
