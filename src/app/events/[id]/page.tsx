import { Suspense } from "react";

import { EventDetailView } from "@/features/events/event-detail.view";
import { EventDetailShimmer } from "@/features/events/components/event-detail-shimmer.view";

type EventDetailPageProps = {
  params: Promise<{ id: string }>;
};

function EventDetailPageContent({ eventId }: { eventId: number }) {
  return <EventDetailView eventId={eventId} />;
}

export default async function EventDetailPage({ params }: EventDetailPageProps) {
  const { id } = await params;
  const eventId = Number(id);

  if (!Number.isFinite(eventId) || eventId <= 0) {
    return null;
  }

  return (
    <Suspense fallback={<EventDetailShimmer />}>
      <EventDetailPageContent eventId={eventId} />
    </Suspense>
  );
}
