"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { ChevronLeft, Clock, MapPin } from "lucide-react";

import type { EventFeedItem } from "@/features/events/api/event.types";

type EventTimelineItemProps = {
  event: EventFeedItem;
  isLast?: boolean;
};

export const EventTimelineItem = ({ event, isLast = false }: EventTimelineItemProps) => {
  const initial = event.title.charAt(0) || "ر";

  return (
    <div className="relative flex gap-4">
      {!isLast ? (
        <div
          aria-hidden
          className="absolute bottom-0 right-[23px] top-14 w-px bg-gradient-to-b from-emerald-200 via-gray-200 to-transparent"
        />
      ) : null}

      <div className="flex w-14 shrink-0 flex-col items-center">
        <div className="relative z-10 h-12 w-12 overflow-hidden rounded-full bg-white shadow-md ring-4 ring-[#f8f9fa]">
          {event.coverImageUrl ? (
            <Image
              src={event.coverImageUrl}
              alt={event.title}
              width={48}
              height={48}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-newreezGreen text-lg font-bold text-white">
              {initial}
            </div>
          )}
        </div>
      </div>

      <article className="mb-1 min-w-0 flex-1 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-emerald-100 hover:shadow-md">
        <div className="mb-3 space-y-1">
          <div className="text-sm font-semibold text-gray-800">{event.dateLabel}</div>
          {event.endTimeLabel ? (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Clock size={12} />
              <span>تا {event.endTimeLabel}</span>
            </div>
          ) : null}
        </div>

        {event.coverImageUrl ? (
          <div className="relative mb-3 aspect-[16/10] overflow-hidden rounded-xl bg-gray-100">
            <Image
              src={event.coverImageUrl}
              alt={event.title}
              fill
              sizes="(max-width: 28rem) 90vw"
              className="object-cover"
            />
          </div>
        ) : null}

        <div className="mb-2 flex flex-wrap items-center gap-2">
          {event.category ? (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              {event.category}
            </span>
          ) : null}
        </div>

        <h3 className="mb-2 text-base font-bold leading-7 text-gray-900">{event.title}</h3>

        <div className="mb-2 flex items-center gap-1.5 text-xs text-gray-500">
          <MapPin size={12} className="shrink-0 text-emerald-600" />
          <span className="truncate">{event.locationLabel}</span>
        </div>

        {event.description ? (
          <p className="mb-4 line-clamp-3 text-sm leading-7 text-gray-600">{event.description}</p>
        ) : null}

        <Link
          href={`/events/${event.id}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-newreezGreen transition hover:text-emerald-700"
        >
          <span>مشاهده جزئیات</span>
          <ChevronLeft size={16} />
        </Link>
      </article>
    </div>
  );
};
