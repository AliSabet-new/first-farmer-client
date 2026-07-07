"use client";

import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { useLandingMedia } from "@/features/home/components/landing-media/api/use-landing-media.api";

export const LandingMedia = () => {
  const { data } = useLandingMedia();
  const items = data?.items ?? [];

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-md py-2">
      <div className="mb-3 flex w-full items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="block h-5 w-1 rounded-full bg-newreezGreen"
          />
          <span className="font-bold">{data?.title ?? "رسانه"}</span>
        </div>
      </div>

      <div className="flex w-full min-w-full items-start justify-evenly px-4">
        {items.map((item) => (
          <ShortcutItem key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
};
