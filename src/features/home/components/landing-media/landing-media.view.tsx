"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { useLandingMedia } from "@/features/home/components/landing-media/api/use-landing-media.api";

export const LandingMedia = () => {
  const { data } = useLandingMedia();
  const items = data?.items ?? [];

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="رسانه" className="mx-auto w-full max-w-md px-1 pt-2 pb-1">
      <LandingSectionHeader title={data?.title ?? "رسانه"} />
      <div
        className={
          items.length <= 4
            ? "grid grid-cols-4 gap-x-2 gap-y-3 px-2"
            : "grid grid-cols-4 gap-x-2 gap-y-3.5 px-2"
        }
      >
        {items.map((item) => (
          <ShortcutItem key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
};
