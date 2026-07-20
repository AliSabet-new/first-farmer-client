"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";

import type { EventFeedItem } from "@/features/events/api/event.types";

type EventMiniCardProps = {
  event: EventFeedItem;
};

export const EventMiniCard = ({ event }: EventMiniCardProps) => {
  const initial = event.title.charAt(0) || "ر";

  return (
    <Link
      href={`/events/${event.id}`}
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:border-emerald-200 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-gray-100">
        {event.coverImageUrl ? (
          <Image
            src={event.coverImageUrl}
            alt={event.title}
            fill
            sizes="160px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-gray-100 text-2xl font-bold text-emerald-700">
            {initial}
          </div>
        )}
      </div>
      <div className="p-2.5">
        <p className="line-clamp-2 min-h-[2.5rem] text-xs font-bold leading-5 text-gray-900">
          {event.title}
        </p>
      </div>
    </Link>
  );
};
