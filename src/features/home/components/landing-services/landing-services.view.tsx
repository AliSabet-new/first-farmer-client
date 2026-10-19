"use client";

import { useState } from "react";

import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { resolveLandingServiceItems } from "@/features/home/components/landing-shortcut/landing-services-items";

type SheetKind = "apply" | "apply-service";

const sheetForAction = (
  action?: "apply-kind" | "apply-service-category" | "browse-service-category",
): SheetKind | null => {
  if (action === "apply-kind") return "apply";
  if (action === "apply-service-category") return "apply-service";
  return null;
};

const KNOWLEDGE_IDS = new Set(["products-map", "analytics", "articles", "videos"]);

export const LandingServices = () => {
  const items = resolveLandingServiceItems().filter((item) => !KNOWLEDGE_IDS.has(item.id));
  const [sheet, setSheet] = useState<SheetKind | null>(null);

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
              item.action
                ? () => {
                    const next = sheetForAction(item.action);
                    if (next) setSheet(next);
                  }
                : undefined
            }
          />
        ))}
      </div>
      <ApplyCategorySheet
        open={sheet === "apply"}
        onOpenChange={(open) => setSheet(open ? "apply" : null)}
        step="apply-kind"
      />
      <ApplyCategorySheet
        open={sheet === "apply-service"}
        onOpenChange={(open) => setSheet(open ? "apply-service" : null)}
        step="apply-service-category"
      />
    </section>
  );
};
