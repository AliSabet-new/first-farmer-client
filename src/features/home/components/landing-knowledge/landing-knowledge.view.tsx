"use client";

import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { resolveLandingServiceItems } from "@/features/home/components/landing-shortcut/landing-services-items";

const KNOWLEDGE_IDS = ["products-map", "analytics", "articles", "videos"];

export const LandingKnowledge = () => {
  const byId = new Map(resolveLandingServiceItems().map((item) => [item.id, item]));
  const items = KNOWLEDGE_IDS.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
  if (items.length === 0) return null;

  return (
    <section aria-label="دانش، نقشه و تحلیل بازار" className="mx-auto w-full max-w-md px-3 pt-2">
      <div className="rounded-2xl border border-emerald-100 bg-[#f2f9f6] p-3">
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-3.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
            <h2 className="truncate text-xs font-black tracking-tight text-emerald-950">دانش، نقشه و تحلیل بازار</h2>
          </div>
          <span className="shrink-0 text-[9px] font-medium text-gray-500">آموزش و آمار روز</span>
        </div>
        <div className="grid grid-cols-4 gap-2 [grid-auto-rows:1fr]">
          {items.map((item) => (
            <ShortcutItem key={item.id} item={item} variant="tile" tone="knowledge" />
          ))}
        </div>
      </div>
    </section>
  );
};
