"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { EventCarousel } from "@/features/home/components/landing-events/components/event-carousel";
import { useLandingEvents } from "@/features/home/components/landing-events/api/use-landing-events.api";
import type { LandingEventItem } from "@/features/home/components/landing-events/api/landing-events.types";
import { LandingCarouselShimmer } from "@/features/home/components/landing-shimmers";

export const LandingEvents = ({
  initialData,
}: {
  initialData?: LandingEventItem[];
}) => {
  const { data: items = [], isLoading } = useLandingEvents(initialData);

  if (isLoading) {
    return <LandingCarouselShimmer withPrice={false} />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="رویدادها" className="mx-auto w-full max-w-md py-3">
      <LandingSectionHeader title="رویدادها" href="/events" />

      <div className="mt-3 overflow-x-clip px-3">
        <EventCarousel items={items} />
      </div>
    </section>
  );
};
