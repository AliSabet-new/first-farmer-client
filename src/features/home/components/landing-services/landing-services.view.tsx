"use client";

import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { useLandingServices } from "@/features/home/components/landing-services/api/use-landing-services.api";

export const LandingServices = () => {
  const { data, isLoading } = useLandingServices();
  const items = data?.items ?? [];

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-md py-2">
      <div className="mb-3 flex items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="block h-5 w-1 rounded-full bg-newreezGreen"
          />
          <span className="font-bold">{data?.title ?? "خدمات"}</span>
        </div>
      </div>

      <div className="flex items-start justify-center gap-5 px-4">
        {items.map((item) => (
          <ShortcutItem
            key={item.id}
            item={item}
            showCount={item.count != null}
            isLoadingCount={isLoading && item.count != null}
          />
        ))}
      </div>
    </section>
  );
};
