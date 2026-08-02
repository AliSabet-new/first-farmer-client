"use client";

import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { ShortcutSeeAllItem } from "@/features/home/components/landing-shortcut/components/shortcut-see-all-item/shortcut-see-all-item.view";
import { LANDING_SECOND_SECTION_ITEMS } from "@/features/home/components/landing-shortcut/types";

export const LandingServices = () => {
  return (
    <section aria-label="دسترسی سریع" className="mx-auto w-full max-w-md">
      <div className="grid grid-cols-3 gap-1.5 px-3 py-2">
        {LANDING_SECOND_SECTION_ITEMS.map((item, index) => (
          <ShortcutItem
            key={item.id}
            item={item}
            variant="tile"
            priority={index === 0}
            disable={item.disable}
          />
        ))}
        {/* <ShortcutSeeAllItem /> */}
      </div>
    </section>
  );
};
