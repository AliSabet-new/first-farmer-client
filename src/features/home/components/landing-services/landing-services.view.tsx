"use client";

import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { ShortcutSeeAllItem } from "@/features/home/components/landing-shortcut/components/shortcut-see-all-item/shortcut-see-all-item.view";
import { LANDING_SECOND_SECTION_ITEMS } from "@/features/home/components/landing-shortcut/types";

export const LandingServices = () => {
  return (
    <section aria-label="دسترسی سریع" className="mx-auto w-full max-w-md">
      <div className="grid grid-cols-4 justify-items-center gap-x-2 gap-y-3.5 px-4 py-3">
        {LANDING_SECOND_SECTION_ITEMS.map((item) => (
          <ShortcutItem key={item.id} item={item} variant="minimal" />
        ))}
        <ShortcutSeeAllItem />
      </div>
    </section>
  );
};
