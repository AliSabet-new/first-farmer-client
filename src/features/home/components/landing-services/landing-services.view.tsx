"use client";

import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { resolveLandingServiceItems } from "@/features/home/components/landing-shortcut/landing-services-items";

export const LandingServices = () => {
  const items = resolveLandingServiceItems();

  return (
    <section aria-label="دسترسی سریع" className="mx-auto w-full max-w-md">
      <div className="grid grid-cols-3 gap-1.5 px-3 py-2">
        {items.map((item, index) => (
          <ShortcutItem
            key={item.id}
            item={item}
            variant="tile"
            priority={index === 0}
            disable={item.disable}
          />
        ))}
      </div>
    </section>
  );
};
