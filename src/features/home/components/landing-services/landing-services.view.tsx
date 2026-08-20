"use client";

import { useState } from "react";

import {
  ApplyCategorySheet,
  APPLY_KIND_OPTIONS,
} from "@/features/businesses/components/apply-category-sheet.view";
import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { resolveLandingServiceItems } from "@/features/home/components/landing-shortcut/landing-services-items";

export const LandingServices = () => {
  const items = resolveLandingServiceItems();
  const [sheet, setSheet] = useState<"apply" | null>(null);

  return (
    <section aria-label="دسترسی سریع" className="mx-auto w-full max-w-md">
      <div className="grid grid-cols-4 gap-1.5 px-3 py-2">
        {items.map((item, index) => (
          <ShortcutItem
            key={item.id}
            item={item}
            variant="tile"
            priority={index === 0}
            disable={item.disable}
            onSelect={
              item.action === "apply-kind" ? () => setSheet("apply") : undefined
            }
          />
        ))}
      </div>
      <ApplyCategorySheet
        open={sheet === "apply"}
        onOpenChange={(open) => setSheet(open ? "apply" : null)}
        options={APPLY_KIND_OPTIONS}
        title="ثبت‌نام تأمین‌کننده"
      />
    </section>
  );
};
