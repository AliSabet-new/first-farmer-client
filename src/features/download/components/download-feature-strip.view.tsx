"use client";

import { useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/free-mode";

import { DOWNLOAD_FEATURES } from "@/features/download/download.config";
import { cn } from "@/lib/utils";

const TONE_CLASS = {
  amber: "border-amber-200/70",
  emerald: "border-emerald-100",
} as const;

export const DownloadFeatureStrip = () => {
  const [active, setActive] = useState(0);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

  return (
    <section className="space-y-3" aria-label="مزایای برنامه اول‌کشاورز">
      <div className="flex items-center gap-2 px-5">
        <span className="block h-5 w-1.5 rounded-full bg-[#008c45]" />
        <h2 className="text-sm font-extrabold text-slate-800">مزایای برنامه اول‌کشاورز</h2>
      </div>

      <Swiper
        modules={[FreeMode]}
        dir="rtl"
        freeMode={{ enabled: true, sticky: true, momentumRatio: 0.55 }}
        slidesPerView={1.18}
        spaceBetween={12}
        speed={420}
        resistanceRatio={0.72}
        slidesOffsetBefore={16}
        slidesOffsetAfter={16}
        onSwiper={setSwiper}
        onSlideChange={(instance) => setActive(instance.activeIndex)}
        className="overflow-visible! [&_.swiper-slide]:h-auto! [&_.swiper-slide]:opacity-80 [&_.swiper-slide]:transition-opacity [&_.swiper-slide]:duration-300 [&_.swiper-slide-active]:opacity-100 [&_.swiper-wrapper]:items-stretch"
      >
        {DOWNLOAD_FEATURES.map((feature) => (
          <SwiperSlide key={feature.id}>
            <article
              className={cn(
                "flex h-full min-h-[108px] flex-col rounded-2xl border bg-white p-4 text-right shadow-[0_8px_24px_-4px_rgba(0,140,69,0.08),0_4px_12px_-2px_rgba(0,0,0,0.04)]",
                TONE_CLASS[feature.tone],
              )}
            >
              <h3 className="truncate text-xs font-bold text-emerald-700">{feature.title}</h3>
              <p className="mt-2 text-[11px] leading-relaxed font-normal text-slate-600">{feature.description}</p>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="flex items-center justify-center gap-1.5 pt-0.5">
        {DOWNLOAD_FEATURES.map((feature, index) => {
          const selected = index === active;
          return (
            <button
              key={feature.id}
              type="button"
              aria-label={feature.title}
              aria-current={selected ? "true" : undefined}
              onClick={() => swiper?.slideTo(index)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                selected ? "w-5 bg-[#008c45]" : "w-1.5 bg-slate-300",
              )}
            />
          );
        })}
      </div>
    </section>
  );
};
