import { EventCard } from "@/features/home/components/landing-events/components/event-card";

import type { EventGridProps } from "@/features/home/components/landing-events/components/event-grid/types";

export const EventGrid = ({ items }: EventGridProps) => {
  return (
    <div className="grid grid-cols-2 gap-y-5 rounded-lg border p-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex flex-col items-center justify-center"
        >
          <EventCard item={item} />
        </div>
      ))}
    </div>
  );
};
