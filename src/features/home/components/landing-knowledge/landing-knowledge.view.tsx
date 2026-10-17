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
    <section aria-label="دانش، نقشه و تحلیل بازار" className="mx-auto w-full max-w-md px-3 py-2">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="h-px flex-1 bg-border/80" />
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-black text-emerald-800">
          <span className="size-1.5 rounded-full bg-teal-500" />
          دانش، نقشه و تحلیل بازار
        </span>
        <span className="h-px flex-1 bg-border/80" />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {items.map((item) => (
          <ShortcutItem key={item.id} item={item} variant="tile" tone="knowledge" />
        ))}
      </div>
    </section>
  );
};
