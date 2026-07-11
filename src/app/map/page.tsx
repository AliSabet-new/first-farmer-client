import type { Metadata } from "next";
import { Suspense } from "react";

import { MapPageView } from "@/features/map/map-page.view";

export const metadata: Metadata = {
  title: "نقشه محصولات | اول‌کشاورز",
  description: "مشاهده آخرین محصولات کشاورزی روی نقشه با خوشه‌بندی و مسیریابی",
};

const MapPageFallback = () => (
  <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#020806]">
    <div className="rounded-[1.5rem] border border-white/15 bg-black/50 px-5 py-4 text-center shadow-2xl backdrop-blur-xl">
      <div className="mx-auto mb-2 size-8 animate-spin rounded-full border-2 border-lime-300/20 border-t-lime-300" />
      <p className="text-sm font-bold text-white">در حال آماده‌سازی نقشه…</p>
    </div>
  </div>
);

export default function MapPage() {
  return (
    <Suspense fallback={<MapPageFallback />}>
      <MapPageView />
    </Suspense>
  );
}
