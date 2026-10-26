"use client";

import { useApplyDrawerQuery } from "@/features/businesses/hooks/use-apply-drawer-query";
import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { resolveLandingServiceItems } from "@/features/home/components/landing-shortcut/landing-services-items";

const KNOWLEDGE_IDS = new Set(["products-map", "analytics", "articles", "videos"]);

export const LandingServices = () => {
  const items = resolveLandingServiceItems().filter((item) => !KNOWLEDGE_IDS.has(item.id));
  const { openSupplier, openService } = useApplyDrawerQuery();

  return (
    <section aria-label="خدمات تجاری و میدانی کشاورزی" className="mx-auto w-full max-w-md py-2">
      <LandingSectionHeader
        title="خدمات تجاری و میدانی کشاورزی"
        caption="تأمین‌کنندگان و خدمات تخصصی"
      />
      <div className="mt-2.5 grid grid-cols-4 gap-2 px-3 [grid-auto-rows:1fr]">
        {items.map((item, index) => (
          <ShortcutItem
            key={item.id}
            item={item}
            variant="tile"
            priority={index === 0}
            disable={item.disable}
            onSelect={
              item.action === "apply-kind"
                ? () => openSupplier()
                : item.action === "apply-service-category"
                  ? () => openService()
                  : undefined
            }
          />
        ))}
      </div>
    </section>
  );
};
