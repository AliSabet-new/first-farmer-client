"use client";

import { Link } from "@/components/link";
import { EventGrid } from "@/features/home/components/landing-events/components/event-grid";
import { useLandingEvents } from "@/features/home/components/landing-events/api/use-landing-events.api";

export const LandingEvents = () => {
  const { data: items = [] } = useLandingEvents();

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto mb-3 mt-4 w-full max-w-md">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 px-3">
          <span
            aria-hidden
            className="block h-5 w-1 rounded-full bg-newreezGreen"
          />
          <span className="font-semibold">رویداد ها</span>
        </div>

        <Link
          href="/events"
          className="flex items-center pl-3 text-newreezGreen"
        >
          <span className="border-b border-newreezGreen text-sm">
            مشاهده همه
          </span>
        </Link>
      </div>

      <div className="mx-3">
        <EventGrid items={items} />
      </div>
    </section>
  );
};
