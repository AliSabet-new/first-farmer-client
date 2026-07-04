import { Suspense } from "react";

import { EventsFeedView } from "@/features/events/events-feed.view";
import { EventsFeedShimmer } from "@/features/events/components/events-feed-shimmer.view";

export default function EventsPage() {
  return (
    <Suspense fallback={<EventsFeedShimmer />}>
      <EventsFeedView />
    </Suspense>
  );
}
